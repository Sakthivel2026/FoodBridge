const mongoose = require('mongoose');
const Donation = require('../models/Donation');
const Request = require('../models/Request');
const { syncExpiredDonations } = require('../utils/expireHelper');

const hideUnacceptedVolunteer = (request) => {
  if (!['Assigned', 'Collected', 'In Transit', 'Delivered'].includes(request.status)) {
    request.volunteer = null;
  }
  return request;
};

exports.createRequest = async (req, res) => {
  try {
    await syncExpiredDonations();

    const {
      donationId,
      requestedQuantity,
      message,
      expectedCollectionDetails,
      deliveryAddress,
    } = req.body;

    if (!donationId || !requestedQuantity || !expectedCollectionDetails) {
      return res.status(400).json({
        message:
          'Donation ID, requested quantity, and expected collection details are required',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(donationId)) {
      return res.status(400).json({ message: 'Invalid donation ID format' });
    }

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: 'Food donation not found' });
    }

    if (String(donation.donor) === String(req.user._id)) {
      return res.status(400).json({
        message: 'You cannot request your own food donation',
      });
    }

    if (
      !['Available', 'Requested'].includes(donation.status) ||
      donation.remainingQuantity <= 0
    ) {
      return res.status(400).json({
        message: 'This food donation is no longer available for requests',
      });
    }

    if (new Date(donation.collectionDeadline) <= new Date()) {
      return res.status(400).json({
        message: 'This food donation has passed its collection deadline',
      });
    }

    const qty = Number(requestedQuantity);
    if (!Number.isFinite(qty) || qty < 1 || qty > donation.remainingQuantity) {
      return res.status(400).json({
        message: `Requested quantity must be between 1 and ${donation.remainingQuantity} ${donation.unit}`,
      });
    }

    const existingActive = await Request.findOne({
      donation: donation._id,
      ngo: req.user._id,
      status: { $in: ['Pending', 'Approved', 'Assigned', 'Collected', 'In Transit'] },
    });

    if (existingActive) {
      return res.status(409).json({
        message: 'You already have an active request for this donation',
      });
    }

    const reservedDonation = await Donation.findOneAndUpdate(
      {
        _id: donation._id,
        donor: { $ne: req.user._id },
        status: { $in: ['Available', 'Requested'] },
        remainingQuantity: { $gte: qty },
        collectionDeadline: { $gt: new Date() },
      },
      {
        $inc: { remainingQuantity: -qty },
        $set: { status: 'Requested' },
        $push: {
          statusHistory: {
            status: 'Requested',
            note: `Requested ${qty} ${donation.unit} by ${req.user.organizationName || req.user.fullName}`,
            updatedBy: req.user._id,
          },
        },
      },
      { returnDocument: 'after' }
    );

    if (!reservedDonation) {
      return res.status(409).json({
        message:
          'Unable to reserve requested quantity. Another NGO may have claimed it.',
      });
    }

    const unitPrice =
      reservedDonation.isFree === false
        ? Number(reservedDonation.pricePerUnit || 0)
        : 0;
    const totalAmount = Number((unitPrice * qty).toFixed(2));

    let newRequest;
    try {
      newRequest = await Request.create({
        donation: reservedDonation._id,
        ngo: req.user._id,
        donor: reservedDonation.donor,
        requestedQuantity: qty,
        unitPrice,
        totalAmount,
        message: message ? message.trim() : '',
        expectedCollectionDetails: expectedCollectionDetails.trim(),
        deliveryAddress: deliveryAddress?.trim() || req.user.address,
        status: 'Pending',
        statusHistory: [
          {
            status: 'Pending',
            note: 'Request submitted by NGO',
            updatedBy: req.user._id,
          },
        ],
      });
    } catch (createErr) {
      await Donation.updateOne(
        { _id: reservedDonation._id },
        { $inc: { remainingQuantity: qty } }
      );
      throw createErr;
    }

    return res.status(201).json({
      message: 'Your food request has been submitted successfully!',
      request: newRequest,
      donation: reservedDonation,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to submit request' });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = { ngo: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }

    let requests = await Request.find(query)
      .populate({
        path: 'donation',
        populate: { path: 'donor', select: 'fullName email phone address' },
      })
      .populate('donor', 'fullName email phone address')
      .populate(
        'volunteer',
        'fullName phone profilePhotoUrl preferredVehicle'
      )
      .sort({ createdAt: -1 });
    requests = requests.map(hideUnacceptedVolunteer);

    if (search) {
      const term = search.toLowerCase();
      requests = requests.filter((r) =>
        r.donation?.foodName?.toLowerCase().includes(term)
      );
    }

    return res.json({ requests });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch NGO requests' });
  }
};

exports.getDonorRequests = async (req, res) => {
  try {
    const requests = await Request.find({ donor: req.user._id })
      .populate('donation')
      .populate('ngo', 'fullName organizationName email phone address')
      .populate(
        'volunteer',
        'fullName phone profilePhotoUrl preferredVehicle'
      )
      .sort({ createdAt: -1 });

    return res.json({ requests: requests.map(hideUnacceptedVolunteer) });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch donor requests' });
  }
};

exports.getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation')
      .populate('donor', 'fullName email phone address')
      .populate('ngo', 'fullName organizationName email phone address')
      .populate(
        'volunteer',
        'fullName phone address profilePhotoUrl preferredVehicle'
      )
      .populate('statusHistory.updatedBy', 'fullName role');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    hideUnacceptedVolunteer(request);

    const userId = String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    const isNgo = String(request.ngo?._id) === userId;
    const isDonor = String(request.donor?._id) === userId;
    const isVolunteer =
      request.volunteer && String(request.volunteer._id) === userId;

    if (!isAdmin && !isNgo && !isDonor && !isVolunteer) {
      return res.status(403).json({
        message: 'Access denied: you are not authorized to view this request',
      });
    }

    return res.json({ request });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to load request details' });
  }
};

exports.decideRequest = async (req, res) => {
  try {
    await syncExpiredDonations();

    const { decision, reason } = req.body;
    if (!['Approved', 'Rejected'].includes(decision)) {
      return res
        .status(400)
        .json({ message: 'Decision must be Approved or Rejected' });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const isOwnerDonor = String(request.donor) === String(req.user._id);
    if (req.user.role !== 'admin' && !isOwnerDonor) {
      return res
        .status(403)
        .json({ message: 'Only the donor or an admin can decide this request' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({
        message: `Request has already been ${request.status}`,
      });
    }

    const donation = await Donation.findById(request.donation);
    if (!donation) {
      return res.status(404).json({ message: 'Associated donation not found' });
    }

    if (decision === 'Approved') {
      if (
        ['Cancelled', 'Expired', 'Collected', 'In Transit', 'Delivered'].includes(
          donation.status
        )
      ) {
        return res.status(400).json({
          message: `Cannot approve request: donation is ${donation.status}`,
        });
      }

      if (new Date(donation.collectionDeadline) <= new Date()) {
        return res.status(400).json({
          message: 'Cannot approve request: collection deadline has passed',
        });
      }

      donation.approvedRequest = request._id;

      const otherPending = await Request.countDocuments({
        _id: { $ne: request._id },
        donation: donation._id,
        status: 'Pending',
      });

      const nextDonationStatus =
        donation.remainingQuantity === 0
          ? 'Approved'
          : otherPending > 0
            ? 'Requested'
            : 'Available';

      donation.status = nextDonationStatus;
      donation.statusHistory.push({
        status: 'Approved',
        note: `Request for ${request.requestedQuantity} ${donation.unit} approved by ${req.user.role}`,
        updatedBy: req.user._id,
      });
      await donation.save();

      request.status = 'Approved';
      request.statusHistory.push({
        status: 'Approved',
        note: `Approved by ${req.user.fullName} (${req.user.role})`,
        updatedBy: req.user._id,
      });
      await request.save();
    } else {
      request.status = 'Rejected';
      request.rejectionReason = reason || 'Declined';
      request.statusHistory.push({
        status: 'Rejected',
        note: reason || `Rejected by ${req.user.fullName}`,
        updatedBy: req.user._id,
      });
      await request.save();

      const otherPending = await Request.countDocuments({
        donation: donation._id,
        status: 'Pending',
      });
      const restoredDonation = await Donation.findByIdAndUpdate(
        donation._id,
        { $inc: { remainingQuantity: request.requestedQuantity } },
        { returnDocument: 'after' }
      );
      if (
        restoredDonation &&
        otherPending === 0 &&
        restoredDonation.status === 'Requested' &&
        restoredDonation.remainingQuantity > 0
      ) {
        restoredDonation.status = 'Available';
        restoredDonation.statusHistory.push({
          status: 'Available',
          note: 'Returned to Available after request rejection',
          updatedBy: req.user._id,
        });
        await restoredDonation.save();
      }
    }

    return res.json({
      message: `Request ${decision.toLowerCase()} successfully`,
      request,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to process request decision' });
  }
};

exports.cancelRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (String(request.ngo) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'You can only cancel your own requests' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({
        message: `Only pending requests can be cancelled (current status: ${request.status})`,
      });
    }

    request.status = 'Cancelled';
    request.statusHistory.push({
      status: 'Cancelled',
      note: 'Cancelled by NGO',
      updatedBy: req.user._id,
    });
    await request.save();

    const restoredDonation = await Donation.findByIdAndUpdate(
      request.donation,
      { $inc: { remainingQuantity: request.requestedQuantity } },
      { returnDocument: 'after' }
    );

    const otherPending = await Request.countDocuments({
      donation: request.donation,
      status: 'Pending',
    });
    if (
      restoredDonation &&
      otherPending === 0 &&
      restoredDonation.status === 'Requested' &&
      restoredDonation.remainingQuantity > 0
    ) {
      await Donation.updateOne(
        { _id: request.donation },
        {
          $set: { status: 'Available' },
          $push: {
            statusHistory: {
              status: 'Available',
              note: 'Returned to Available after NGO cancelled request',
              updatedBy: req.user._id,
            },
          },
        }
      );
    }

    return res.json({ message: 'Request cancelled successfully', request });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to cancel request' });
  }
};
