const mongoose = require('mongoose');
const User = require('../models/User');
const Donation = require('../models/Donation');
const Request = require('../models/Request');
const { syncExpiredDonations } = require('../utils/expireHelper');

exports.getDashboardStats = async (req, res) => {
  try {
    await syncExpiredDonations();

    const [
      totalUsers,
      totalDonors,
      totalNGOs,
      totalVolunteers,
      totalAdmins,
      totalDonations,
      availableDonations,
      completedDonations,
      pendingRequests,
      donationsByStatusRaw,
      allDonations,
      recentDonations,
      recentRequests,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'ngo' }),
      User.countDocuments({ role: 'volunteer' }),
      User.countDocuments({ role: 'admin' }),
      Donation.countDocuments(),
      Donation.countDocuments({ status: 'Available' }),
      Donation.countDocuments({ status: 'Delivered' }),
      Request.countDocuments({ status: 'Pending' }),
      Donation.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Donation.find({}, 'createdAt status').sort({ createdAt: 1 }),
      Donation.find()
        .populate('donor', 'fullName')
        .sort({ createdAt: -1 })
        .limit(5),
      Request.find()
        .populate('donation', 'foodName')
        .populate('ngo', 'fullName organizationName')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const donationsByStatus = donationsByStatusRaw.map((item) => ({
      status: item._id,
      count: item.count,
    }));

    const usersByRole = [
      { role: 'Donor', count: totalDonors },
      { role: 'NGO', count: totalNGOs },
      { role: 'Volunteer', count: totalVolunteers },
      { role: 'Admin', count: totalAdmins },
    ];

    const monthMap = new Map();
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    allDonations.forEach((d) => {
      const dt = new Date(d.createdAt);
      const key = `${monthNames[dt.getMonth()]} ${dt.getFullYear()}`;
      if (!monthMap.has(key)) {
        monthMap.set(key, { month: key, total: 0, delivered: 0 });
      }
      const entry = monthMap.get(key);
      entry.total += 1;
      if (d.status === 'Delivered') entry.delivered += 1;
    });

    const monthlyActivity = Array.from(monthMap.values()).slice(-6);

    const recentActivities = [
      ...recentDonations.map((d) => ({
        id: d._id,
        type: 'donation',
        title: `${d.donor?.fullName || 'Donor'} listed ${d.foodName}`,
        status: d.status,
        timestamp: d.createdAt,
      })),
      ...recentRequests.map((r) => ({
        id: r._id,
        type: 'request',
        title: `${r.ngo?.organizationName || r.ngo?.fullName || 'NGO'} requested ${r.donation?.foodName || 'food'}`,
        status: r.status,
        timestamp: r.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 8);

    return res.json({
      stats: {
        totalUsers,
        totalDonors,
        totalNGOs,
        totalVolunteers,
        totalDonations,
        availableDonations,
        completedDonations,
        pendingRequests,
      },
      charts: {
        donationsByStatus,
        usersByRole,
        monthlyActivity,
      },
      recentActivities,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to load admin dashboard' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;
    const query = {};
    if (role && role !== 'All') {
      query.role = role.toLowerCase();
    }
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { organizationName: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch users' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let history = [];
    if (user.role === 'donor') {
      history = await Donation.find({ donor: user._id }).sort({ createdAt: -1 });
    } else if (user.role === 'ngo') {
      history = await Request.find({ ngo: user._id })
        .populate('donation', 'foodName category quantity unit status')
        .sort({ createdAt: -1 });
    } else if (user.role === 'volunteer') {
      history = await Request.find({ volunteer: user._id })
        .populate('donation', 'foodName pickupAddress collectionDeadline')
        .populate('ngo', 'organizationName fullName')
        .sort({ createdAt: -1 });
    }

    return res.json({ user, history });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to load user details' });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (String(user._id) === String(req.user._id)) {
      return res
        .status(400)
        .json({ message: 'You cannot deactivate your own admin account' });
    }

    user.isActive =
      req.body.isActive !== undefined
        ? Boolean(req.body.isActive)
        : !user.isActive;
    await user.save();

    return res.json({
      message: `User account ${user.isActive ? 'activated' : 'deactivated'}`,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to update user status' });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['donor', 'ngo', 'volunteer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role provided' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (String(user._id) === String(req.user._id) && role !== 'admin') {
      return res
        .status(400)
        .json({ message: 'You cannot demote your own active admin session' });
    }

    user.role = role;
    if (role === 'ngo' && !user.organizationName) {
      user.organizationName = user.fullName;
    }
    await user.save();

    return res.json({
      message: `User role updated to ${role}`,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to update user role' });
  }
};

exports.createAdmin = async (req, res) => {
  try {
    const { fullName, email, phone, password, address } = req.body;
    if (!fullName || !email || !phone || !password || !address) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const admin = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password,
      address: address.trim(),
      role: 'admin',
    });

    return res.status(201).json({
      message: 'Administrator account created successfully',
      user: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to create admin' });
  }
};

exports.getAllDonations = async (req, res) => {
  try {
    await syncExpiredDonations();
    const { search, status } = req.query;
    const query = {};
    if (status && status !== 'All') {
      query.status = status;
    }
    if (search) {
      query.$or = [
        { foodName: { $regex: search, $options: 'i' } },
        { pickupAddress: { $regex: search, $options: 'i' } },
      ];
    }

    const donations = await Donation.find(query)
      .populate('donor', 'fullName email phone')
      .populate('assignedVolunteer', 'fullName email phone')
      .sort({ createdAt: -1 });

    return res.json({ donations });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch donations' });
  }
};

exports.deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    await Request.deleteMany({ donation: donation._id });
    await Donation.deleteOne({ _id: donation._id });

    return res.json({ message: 'Donation post removed successfully' });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to remove donation' });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = {};
    if (status && status !== 'All') {
      query.status = status;
    }

    let requests = await Request.find(query)
      .populate('donation')
      .populate('donor', 'fullName email phone address')
      .populate('ngo', 'fullName organizationName email phone address')
      .populate('volunteer', 'fullName email phone')
      .sort({ createdAt: -1 });

    if (search) {
      const term = search.toLowerCase();
      requests = requests.filter(
        (r) =>
          r.donation?.foodName?.toLowerCase().includes(term) ||
          r.ngo?.organizationName?.toLowerCase().includes(term) ||
          r.ngo?.fullName?.toLowerCase().includes(term)
      );
    }

    return res.json({ requests });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch requests' });
  }
};

exports.getVolunteers = async (req, res) => {
  try {
    const volunteers = await User.find({
      role: 'volunteer',
      isActive: true,
    }).select('fullName email phone address');
    return res.json({ volunteers });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to fetch volunteers' });
  }
};

exports.assignVolunteer = async (req, res) => {
  try {
    await syncExpiredDonations();

    const { volunteerId } = req.body;
    if (!volunteerId) {
      return res.status(400).json({ message: 'Volunteer ID is required' });
    }
    if (!mongoose.Types.ObjectId.isValid(volunteerId)) {
      return res.status(400).json({ message: 'Invalid volunteer ID format' });
    }

    const [request, volunteer] = await Promise.all([
      Request.findById(req.params.id),
      User.findById(volunteerId),
    ]);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (!volunteer || volunteer.role !== 'volunteer' || !volunteer.isActive) {
      return res
        .status(400)
        .json({ message: 'Selected user is not an active volunteer' });
    }

    if (!['Pending', 'Approved', 'Assigned'].includes(request.status)) {
      return res.status(400).json({
        message: `Cannot assign a volunteer when request status is "${request.status}"`,
      });
    }
    if (request.status === 'Assigned') {
      return res.status(409).json({
        message: 'This delivery has already been accepted by a volunteer',
      });
    }

    const donation = await Donation.findById(request.donation);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (
      ['Cancelled', 'Expired', 'Collected', 'In Transit', 'Delivered'].includes(
        donation.status
      ) ||
      new Date(donation.collectionDeadline) <= new Date()
    ) {
      return res.status(400).json({
        message: `Cannot assign volunteer: donation is ${donation.status} or past its collection deadline`,
      });
    }

    const requestStatus = request.status;
    if (requestStatus === 'Pending') {
      donation.approvedRequest = request._id;
    }

    const assignedRequest = await Request.findOneAndUpdate(
      {
        _id: request._id,
        status: requestStatus,
        volunteer: request.volunteer || null,
      },
      {
        $set: { volunteer: volunteer._id, status: 'Approved' },
        $push: {
          statusHistory: {
            status: 'Approved',
            note: `Volunteer ${volunteer.fullName} assigned by Admin (awaiting volunteer acceptance)`,
            updatedBy: req.user._id,
          },
        },
      },
      { returnDocument: 'after', runValidators: true }
    );
    if (!assignedRequest) {
      return res.status(409).json({
        message: 'This request changed while the volunteer was being assigned. Refresh and retry.',
      });
    }

    donation.assignedVolunteer = volunteer._id;
    if (donation.remainingQuantity === 0) {
      donation.status = 'Approved';
    }
    donation.statusHistory.push({
      status: donation.status,
      note: `Volunteer ${volunteer.fullName} assigned for collection`,
      updatedBy: req.user._id,
    });
    await donation.save();

    return res.json({
      message: `Volunteer ${volunteer.fullName} assigned successfully`,
      request: assignedRequest,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to assign volunteer' });
  }
};
