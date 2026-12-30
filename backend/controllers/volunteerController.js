const Donation = require('../models/Donation');
const Request = require('../models/Request');
const User = require('../models/User');
const { estimateVolunteerPayout } = require('../utils/paymentCalculator');
const { syncExpiredDonations } = require('../utils/expireHelper');

const VALID_TRANSITIONS = {
  Approved: ['Assigned'],
  Assigned: ['Collected'],
  Collected: ['In Transit'],
  'In Transit': ['Delivered'],
};

exports.getOpportunities = async (req, res) => {
  try {
    await syncExpiredDonations();
    const requests = await Request.find({
      status: 'Approved',
      volunteer: null,
    })
      .populate({
        path: 'donation',
        select:
          'foodName category description quantity remainingQuantity unit imageUrl pickupAddress collectionDeadline status',
      })
      .populate('donor', 'fullName')
      .populate('ngo', 'fullName organizationName address')
      .sort({ createdAt: -1 });

    const now = new Date();
    const opportunities = requests.filter(
      (request) =>
        request.donation &&
        ['Available', 'Requested', 'Approved'].includes(
          request.donation.status
        ) &&
        request.donation.remainingQuantity >= 0 &&
        new Date(request.donation.collectionDeadline) > now
    );

    return res.json({ opportunities });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch delivery opportunities' });
  }
};

exports.acceptOpportunity = async (req, res) => {
  try {
    await syncExpiredDonations();

    const volunteer = await User.findById(req.user._id);
    if (!volunteer || volunteer.role !== 'volunteer' || !volunteer.isActive) {
      return res.status(403).json({ message: 'Active volunteer account required' });
    }
    if (!volunteer.isAvailable) {
      return res.status(409).json({
        message: 'Set your volunteer availability to online before accepting a delivery',
      });
    }
    if (!volunteer.preferredVehicle) {
      return res.status(400).json({
        message: 'Choose a preferred vehicle in your profile before accepting a delivery',
      });
    }

    const request = await Request.findById(req.params.id).populate('donation');
    if (!request) {
      return res.status(404).json({ message: 'Delivery opportunity not found' });
    }
    if (
      !request.donation ||
      !['Available', 'Requested', 'Approved'].includes(request.donation.status) ||
      new Date(request.donation.collectionDeadline) <= new Date()
    ) {
      return res.status(409).json({
        message: 'This delivery is no longer available or has passed its deadline',
      });
    }

    const now = new Date();
    const estimatedPayout = estimateVolunteerPayout({
      distanceKm: request.routeDistanceKm,
      vehicle: volunteer.preferredVehicle,
      deadline: request.donation.collectionDeadline,
      now,
    });
    const note = estimatedPayout === null
      ? `Accepted by ${volunteer.fullName}; route distance or payout rates are not configured`
      : `Accepted by ${volunteer.fullName}; payout is an estimate`;

    const accepted = await Request.findOneAndUpdate(
      {
        _id: request._id,
        status: 'Approved',
        volunteer: null,
      },
      {
        $set: {
          volunteer: volunteer._id,
          volunteerVehicle: volunteer.preferredVehicle,
          status: 'Assigned',
          estimatedPayout,
          payoutStatus: estimatedPayout === null ? 'Not configured' : 'Pending',
        },
        $push: {
          statusHistory: {
            status: 'Assigned',
            note,
            updatedBy: volunteer._id,
            timestamp: now,
          },
        },
      },
      { returnDocument: 'after', runValidators: true }
    );

    if (!accepted) {
      return res.status(409).json({
        message: 'Another volunteer has already accepted this delivery',
      });
    }

    return res.json({
      message: 'Delivery accepted and added to your tasks',
      task: accepted,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to accept delivery' });
  }
};

exports.getMyTasks = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { volunteer: req.user._id };

    if (status && status !== 'All') {
      if (status === 'Pending') {
        query.status = { $in: ['Approved', 'Assigned'] };
      } else {
        query.status = status;
      }
    }

    const tasks = await Request.find(query)
      .populate('donation')
      .populate('donor', 'fullName email phone address')
      .populate('ngo', 'fullName organizationName email phone address')
      .sort({ updatedAt: -1 });

    return res.json({ tasks });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch volunteer tasks' });
  }
};

exports.getEarnings = async (req, res) => {
  try {
    const tasks = await Request.find({
      volunteer: req.user._id,
      status: 'Delivered',
    })
      .populate('donation', 'foodName')
      .sort({ deliveredAt: -1 });

    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

    const earnings = tasks.reduce(
      (summary, task) => {
        const amount = Number(task.confirmedPayout || 0);
        const deliveryDate = task.deliveredAt
          ? new Date(task.deliveredAt)
          : null;
        if (task.payoutStatus === 'Paid') {
          summary.totalPaid += amount;
          if (deliveryDate && deliveryDate >= weekStart) {
            summary.weekPaid += amount;
          }
        }
        if (task.payoutStatus === 'Pending' && task.confirmedPayout != null) {
          summary.pending += Number(task.confirmedPayout);
        }
        if (task.payoutStatus === 'Not configured') {
          summary.unconfigured += 1;
        }
        return summary;
      },
      { totalPaid: 0, weekPaid: 0, pending: 0, unconfigured: 0 }
    );

    return res.json({
      earnings,
      completedDeliveries: tasks.length,
      payments: tasks.map((task) => ({
        id: task._id,
        foodName: task.donation?.foodName || 'Food delivery',
        deliveredAt: task.deliveredAt,
        vehicle: task.volunteerVehicle || '',
        distanceKm: task.routeDistanceKm,
        estimatedPayout: task.estimatedPayout,
        confirmedPayout: task.confirmedPayout,
        status: task.payoutStatus,
      })),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to load volunteer earnings' });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Request.findById(req.params.id)
      .populate('donation')
      .populate('donor', 'fullName email phone address')
      .populate('ngo', 'fullName organizationName email phone address')
      .populate('volunteer', 'fullName email phone address')
      .populate('statusHistory.updatedBy', 'fullName role');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (
      req.user.role === 'volunteer' &&
      String(task.volunteer?._id) !== String(req.user._id)
    ) {
      return res
        .status(403)
        .json({ message: 'You are not assigned to this task' });
    }

    return res.json({ task });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to load task details' });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    await syncExpiredDonations();

    const { status, handoverConfirmed, note } = req.body;
    const task = await Request.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (String(task.volunteer) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'You are not assigned to this task' });
    }

    const allowedNext = VALID_TRANSITIONS[task.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        message: `Invalid status transition from "${task.status}" to "${status}"`,
      });
    }
    if (status === 'Assigned') {
      if (!req.user.preferredVehicle) {
        return res.status(400).json({
          message: 'Choose a preferred vehicle in your profile before accepting this task',
        });
      }
      if (!req.user.isAvailable) {
        return res.status(409).json({
          message: 'Set your volunteer availability to online before accepting this task',
        });
      }
    }

    const donation = await Donation.findById(task.donation);
    if (!donation) {
      return res.status(404).json({ message: 'Associated donation not found' });
    }

    if (donation.status === 'Cancelled') {
      return res.status(400).json({
        message: 'Cannot update task: the associated donation was cancelled',
      });
    }

    if (
      ['Assigned', 'Collected'].includes(status) &&
      (donation.status === 'Expired' ||
        new Date() > new Date(donation.collectionDeadline))
    ) {
      return res.status(400).json({
        message:
          'Collection blocked: the collection deadline for this donation has passed',
      });
    }

    if (status === 'Delivered' && !handoverConfirmed) {
      return res.status(400).json({
        message: 'Handover confirmation is required to mark as Delivered',
      });
    }

    const now = new Date();
    task.status = status;
    if (status === 'Assigned') {
      task.volunteerVehicle = req.user.preferredVehicle;
      task.estimatedPayout = estimateVolunteerPayout({
        distanceKm: task.routeDistanceKm,
        vehicle: req.user.preferredVehicle,
        deadline: donation.collectionDeadline,
        now,
      });
      task.payoutStatus =
        task.estimatedPayout === null ? 'Not configured' : 'Pending';
    }
    if (status === 'Collected') {
      task.collectedAt = now;
    }
    if (status === 'Delivered') {
      task.deliveredAt = now;
      task.handoverConfirmed = true;
    }

    task.statusHistory.push({
      status,
      note:
        note ||
        (status === 'Assigned'
          ? 'Volunteer accepted the pickup task'
          : status === 'Collected'
            ? 'Food collected from donor'
            : status === 'In Transit'
              ? 'Volunteer started delivery to the NGO'
              : 'Food delivered and handover confirmed with NGO'),
      updatedBy: req.user._id,
      timestamp: now,
    });
    await task.save();

    const activeOtherRequests = await Request.countDocuments({
      _id: { $ne: task._id },
      donation: donation._id,
      status: {
        $in: ['Pending', 'Approved', 'Assigned', 'Collected', 'In Transit'],
      },
    });

    if (donation.remainingQuantity === 0 && activeOtherRequests === 0) {
      donation.status = status;
    }

    donation.statusHistory.push({
      status,
      note:
        note ||
        (status === 'Assigned'
          ? `Volunteer ${req.user.fullName} accepted collection`
          : status === 'Collected'
            ? `Collected by volunteer ${req.user.fullName}`
            : status === 'In Transit'
              ? `In transit to the NGO with volunteer ${req.user.fullName}`
              : `Delivered to NGO and confirmed by ${req.user.fullName}`),
      updatedBy: req.user._id,
      timestamp: now,
    });
    await donation.save();

    return res.json({
      message: `Task status updated to ${status}`,
      task,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to update task status' });
  }
};
