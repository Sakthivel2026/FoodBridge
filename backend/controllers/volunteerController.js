const Donation = require('../models/Donation');
const Request = require('../models/Request');
const { syncExpiredDonations } = require('../utils/expireHelper');

const VALID_TRANSITIONS = {
  Approved: ['Assigned'],
  Assigned: ['Collected'],
  Collected: ['Delivered'],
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
            : 'Food delivered and handover confirmed with NGO'),
      updatedBy: req.user._id,
      timestamp: now,
    });
    await task.save();

    const activeOtherRequests = await Request.countDocuments({
      _id: { $ne: task._id },
      donation: donation._id,
      status: { $in: ['Pending', 'Approved', 'Assigned', 'Collected'] },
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
