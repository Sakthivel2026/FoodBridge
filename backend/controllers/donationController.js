const Donation = require('../models/Donation');
const Request = require('../models/Request');
const User = require('../models/User');
const { syncExpiredDonations } = require('../utils/expireHelper');

const isValidDate = (val) => {
  const d = new Date(val);
  return !Number.isNaN(d.getTime()) ? d : null;
};

exports.createDonation = async (req, res) => {
  try {
    const {
      foodName,
      category,
      description,
      quantity,
      unit,
      isFree,
      pricePerUnit,
      preparationTime,
      packingTime,
      collectionDeadline,
      pickupAddress,
      imageUrl,
      storageInstructions,
      safetyConfirmed,
    } = req.body;

    if (
      !foodName ||
      !category ||
      !description ||
      !quantity ||
      !unit ||
      !preparationTime ||
      !collectionDeadline ||
      !pickupAddress
    ) {
      return res
        .status(400)
        .json({ message: 'Please complete all required donation fields' });
    }

    if (!safetyConfirmed) {
      return res.status(400).json({
        message: 'You must confirm that the food is safe to donate',
      });
    }

    const prepDate = isValidDate(preparationTime);
    const deadlineDate = isValidDate(collectionDeadline);
    const packDate = packingTime ? isValidDate(packingTime) : undefined;

    if (!prepDate || !deadlineDate || (packingTime && !packDate)) {
      return res.status(400).json({
        message: 'Please provide valid preparation, packing, and deadline dates',
      });
    }

    if (deadlineDate <= new Date()) {
      return res.status(400).json({
        message: 'Collection deadline must be in the future',
      });
    }

    if (deadlineDate <= prepDate) {
      return res.status(400).json({
        message: 'Collection deadline must be after the preparation time',
      });
    }

    const numericQty = Number(quantity);
    if (!Number.isFinite(numericQty) || numericQty < 1) {
      return res
        .status(400)
        .json({ message: 'Quantity must be at least 1' });
    }

    const freeFlag =
      isFree === undefined ? true : !(isFree === false || isFree === 'false');
    const numericPrice = freeFlag ? 0 : Number(pricePerUnit);
    if (!freeFlag && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      return res.status(400).json({
        message: 'Price per unit must be greater than 0 for paid food',
      });
    }

    const donation = await Donation.create({
      donor: req.user._id,
      foodName: foodName.trim(),
      category,
      description: description.trim(),
      quantity: numericQty,
      remainingQuantity: numericQty,
      unit,
      isFree: freeFlag,
      pricePerUnit: numericPrice,
      preparationTime: prepDate,
      packingTime: packDate,
      collectionDeadline: deadlineDate,
      pickupAddress: pickupAddress.trim(),
      imageUrl: imageUrl ? imageUrl.trim() : '',
      storageInstructions: storageInstructions
        ? storageInstructions.trim()
        : '',
      safetyConfirmed: Boolean(safetyConfirmed),
      status: 'Available',
      statusHistory: [
        {
          status: 'Available',
          note: 'Donation created and marked safe for pickup',
          updatedBy: req.user._id,
        },
      ],
    });

    return res.status(201).json({
      message: 'Food donation created successfully',
      donation,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to create donation' });
  }
};

exports.getAvailableDonations = async (req, res) => {
  try {
    await syncExpiredDonations();

    const { search, category, location, minQuantity, sort, pricing } = req.query;
    const now = new Date();

    const query = {
      donor: { $ne: req.user._id },
      status: { $in: ['Available', 'Requested'] },
      remainingQuantity: { $gt: 0 },
      collectionDeadline: { $gt: now },
    };

    if (search) {
      query.$or = [
        { foodName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (pricing === 'free') {
      query.isFree = { $ne: false };
    } else if (pricing === 'paid') {
      query.isFree = false;
    }

    if (location) {
      query.pickupAddress = { $regex: location, $options: 'i' };
    }

    if (minQuantity !== undefined && minQuantity !== '') {
      const parsedMin = Number(minQuantity);
      if (!Number.isFinite(parsedMin) || parsedMin < 0) {
        return res
          .status(400)
          .json({ message: 'Minimum quantity must be a valid positive number' });
      }
      if (parsedMin > 0) {
        query.remainingQuantity = { $gt: 0, $gte: parsedMin };
      }
    }

    const sortOption =
      sort === 'newest'
        ? { createdAt: -1 }
        : sort === 'deadline_desc'
          ? { collectionDeadline: -1 }
          : sort === 'quantity_desc'
            ? { remainingQuantity: -1 }
            : { collectionDeadline: 1 };

    const donations = await Donation.find(query)
      .populate('donor', 'fullName email phone address')
      .sort(sortOption);

    return res.json({ donations });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to load available food' });
  }
};

exports.getPublicDonations = async (req, res) => {
  try {
    await syncExpiredDonations();

    const { search, category, location } = req.query;
    const now = new Date();

    const query = {
      status: { $in: ['Available', 'Requested'] },
      remainingQuantity: { $gt: 0 },
      collectionDeadline: { $gt: now },
    };

    if (search) {
      query.$or = [
        { foodName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (location) {
      query.pickupAddress = { $regex: location, $options: 'i' };
    }

    const donations = await Donation.find(query)
      .populate('donor', 'fullName')
      .sort({ collectionDeadline: 1 });

    return res.json({ donations });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to load public donations' });
  }
};

exports.getPublicStats = async (req, res) => {
  try {
    await syncExpiredDonations();

    const [
      activeNgos,
      foodDonors,
      completedDonations,
      deliveredDonationAgg,
      deliveredRequestAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'ngo', isActive: true }),
      User.countDocuments({ role: 'donor', isActive: true }),
      Donation.countDocuments({ status: 'Delivered' }),
      Donation.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: { _id: null, total: { $sum: '$quantity' } } },
      ]),
      Request.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: { _id: null, total: { $sum: '$requestedQuantity' } } },
      ]),
    ]);

    const deliveredDonationQty = deliveredDonationAgg[0]?.total || 0;
    const deliveredRequestQty = deliveredRequestAgg[0]?.total || 0;
    const mealsRescued = Math.max(deliveredDonationQty, deliveredRequestQty);

    return res.json({
      stats: {
        mealsRescued,
        activeNgos,
        foodDonors,
        completedDonations,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to load public impact statistics',
    });
  }
};

exports.getMyDonations = async (req, res) => {
  try {
    await syncExpiredDonations();

    const { search, status } = req.query;
    const query = { donor: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.foodName = { $regex: search, $options: 'i' };
    }

    const donations = await Donation.find(query)
      .populate('assignedVolunteer', 'fullName phone email')
      .sort({ createdAt: -1 });

    const donationIds = donations.map((d) => d._id);
    const requests = await Request.find({ donation: { $in: donationIds } })
      .populate('ngo', 'fullName organizationName phone email address')
      .populate(
        'volunteer',
        'fullName phone profilePhotoUrl preferredVehicle'
      )
      .sort({ createdAt: -1 });
    requests.forEach((request) => {
      if (!['Assigned', 'Collected', 'In Transit', 'Delivered'].includes(request.status)) {
        request.volunteer = null;
      }
    });

    return res.json({ donations, requests });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch your donations' });
  }
};

exports.getDonationById = async (req, res) => {
  try {
    await syncExpiredDonations();

    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'fullName email phone address')
      .populate('assignedVolunteer', 'fullName email phone address')
      .populate('statusHistory.updatedBy', 'fullName role');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    const isOwnerDonor = String(donation.donor?._id) === String(req.user._id);
    const isAssignedVolunteer =
      donation.assignedVolunteer &&
      String(donation.assignedVolunteer._id) === String(req.user._id);

    const allRequests = await Request.find({ donation: donation._id })
      .populate('ngo', 'fullName organizationName email phone address')
      .populate(
        'volunteer',
        'fullName phone profilePhotoUrl preferredVehicle'
      )
      .sort({ createdAt: -1 });
    allRequests.forEach((request) => {
      if (!['Assigned', 'Collected', 'In Transit', 'Delivered'].includes(request.status)) {
        request.volunteer = null;
      }
    });

    const ngoHasRequest =
      req.user.role === 'ngo' &&
      allRequests.some((r) => String(r.ngo?._id) === String(req.user._id));

    const isEligibleListing =
      ['Available', 'Requested'].includes(donation.status) &&
      donation.remainingQuantity > 0 &&
      new Date(donation.collectionDeadline) > new Date();

    if (req.user.role === 'donor' && !isOwnerDonor) {
      return res.status(403).json({
        message: 'Access denied: you can only view your own donations',
      });
    }

    if (req.user.role === 'volunteer' && !isAssignedVolunteer) {
      return res.status(403).json({
        message: 'Access denied: you are not assigned to this donation',
      });
    }

    if (req.user.role === 'ngo' && !isEligibleListing && !ngoHasRequest) {
      return res.status(403).json({
        message: 'Access denied: this donation is no longer available',
      });
    }

    const requests =
      req.user.role === 'ngo'
        ? allRequests.filter((r) => String(r.ngo?._id) === String(req.user._id))
        : allRequests;

    return res.json({ donation, requests });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch donation details' });
  }
};

exports.updateDonation = async (req, res) => {
  try {
    await syncExpiredDonations();

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (String(donation.donor) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'You can only edit your own donations' });
    }

    if (
      !['Available', 'Requested'].includes(donation.status) ||
      new Date(donation.collectionDeadline) <= new Date()
    ) {
      return res.status(400).json({
        message: `Cannot edit a donation with status "${donation.status}"`,
      });
    }

    const nextPrepTime =
      req.body.preparationTime !== undefined
        ? isValidDate(req.body.preparationTime)
        : donation.preparationTime;
    const nextDeadline =
      req.body.collectionDeadline !== undefined
        ? isValidDate(req.body.collectionDeadline)
        : donation.collectionDeadline;
    const nextPackTime =
      req.body.packingTime !== undefined
        ? req.body.packingTime
          ? isValidDate(req.body.packingTime)
          : undefined
        : donation.packingTime;

    if (
      !nextPrepTime ||
      !nextDeadline ||
      (req.body.packingTime && !nextPackTime)
    ) {
      return res.status(400).json({
        message: 'Please provide valid preparation, packing, and deadline dates',
      });
    }

    if (nextDeadline <= new Date()) {
      return res.status(400).json({
        message: 'Collection deadline must be in the future',
      });
    }

    if (nextDeadline <= nextPrepTime) {
      return res.status(400).json({
        message: 'Collection deadline must be after the preparation time',
      });
    }

    if (req.body.quantity !== undefined) {
      const nextQty = Number(req.body.quantity);
      if (!Number.isFinite(nextQty) || nextQty < 1) {
        return res
          .status(400)
          .json({ message: 'Quantity must be at least 1' });
      }
      const allocatedQty = Math.max(
        0,
        donation.quantity - donation.remainingQuantity
      );
      if (nextQty < allocatedQty) {
        return res.status(400).json({
          message: `Quantity cannot be less than already allocated quantity (${allocatedQty} ${donation.unit})`,
        });
      }
      donation.quantity = nextQty;
      donation.remainingQuantity = nextQty - allocatedQty;
    }

    const stringFields = [
      'foodName',
      'category',
      'description',
      'unit',
      'pickupAddress',
      'imageUrl',
      'storageInstructions',
    ];
    stringFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        donation[field] =
          typeof req.body[field] === 'string'
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    if (req.body.isFree !== undefined) {
      const nextIsFree = !(
        req.body.isFree === false || req.body.isFree === 'false'
      );
      const nextPrice = nextIsFree
        ? 0
        : Number(
            req.body.pricePerUnit !== undefined
              ? req.body.pricePerUnit
              : donation.pricePerUnit
          );
      if (!nextIsFree && (!Number.isFinite(nextPrice) || nextPrice <= 0)) {
        return res.status(400).json({
          message: 'Price per unit must be greater than 0 for paid food',
        });
      }
      donation.isFree = nextIsFree;
      donation.pricePerUnit = nextPrice;
    } else if (req.body.pricePerUnit !== undefined && donation.isFree === false) {
      const nextPrice = Number(req.body.pricePerUnit);
      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        return res.status(400).json({
          message: 'Price per unit must be greater than 0 for paid food',
        });
      }
      donation.pricePerUnit = nextPrice;
    }

    donation.preparationTime = nextPrepTime;
    donation.packingTime = nextPackTime;
    donation.collectionDeadline = nextDeadline;

    donation.statusHistory.push({
      status: donation.status,
      note: 'Donation details updated by donor',
      updatedBy: req.user._id,
    });

    await donation.save();
    return res.json({ message: 'Donation updated successfully', donation });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to update donation' });
  }
};

exports.cancelDonation = async (req, res) => {
  try {
    await syncExpiredDonations();

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (String(donation.donor) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'You can only cancel your own donations' });
    }

    if (
      ['Collected', 'Delivered', 'Cancelled', 'Expired'].includes(
        donation.status
      )
    ) {
      return res.status(400).json({
        message: `Cannot cancel a donation that is already ${donation.status}`,
      });
    }

    donation.status = 'Cancelled';
    donation.statusHistory.push({
      status: 'Cancelled',
      note: req.body?.reason || 'Donation cancelled by donor',
      updatedBy: req.user._id,
    });
    await donation.save();

    await Request.updateMany(
      {
        donation: donation._id,
        status: { $in: ['Pending', 'Approved', 'Assigned'] },
      },
      {
        $set: { status: 'Cancelled' },
        $push: {
          statusHistory: {
            status: 'Cancelled',
            note: 'Parent donation was cancelled by donor',
            updatedBy: req.user._id,
          },
        },
      }
    );

    return res.json({ message: 'Donation cancelled successfully', donation });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to cancel donation' });
  }
};
