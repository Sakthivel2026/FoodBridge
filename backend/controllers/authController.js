const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/authMiddleware');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const validatePasswordStrength = (password) => {
  if (typeof password !== 'string' || password.trim().length === 0) {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  return null;
};

const DUPLICATE_EMAIL_MESSAGE =
  'An account with this email already exists. Please log in.';

const generateToken = (user) => {
  const secret = getJwtSecret();
  const expiresIn = process.env.JWT_EXPIRES_IN?.trim() || '7d';
  return jwt.sign({ id: user._id, role: user.role }, secret, {
    expiresIn,
  });
};

const formatUser = (user) => {
  const roles =
    Array.isArray(user.roles) && user.roles.length > 0
      ? user.roles
      : [user.role];
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    roles,
    address: user.address,
    organizationName: user.organizationName,
    preferredVehicle: user.preferredVehicle || '',
    vehicleRegistration: user.vehicleRegistration || '',
    profilePhotoUrl: user.profilePhotoUrl || '',
    isAvailable: user.isAvailable !== false,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
};

exports.register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      role,
      address,
      organizationName,
    } = req.body;

    if (
      !fullName ||
      !String(fullName).trim() ||
      !email ||
      !String(email).trim() ||
      !phone ||
      !password ||
      !role ||
      !address ||
      !String(address).trim()
    ) {
      return res
        .status(400)
        .json({ message: 'All required fields must be provided' });
    }

    const normalizedEmail = normalizeEmail(email);
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res
        .status(400)
        .json({ message: 'Please provide a valid email address' });
    }

    const rawDigits = String(phone).replace(/\D/g, '');
    const normalizedDigits =
      rawDigits.length === 12 && rawDigits.startsWith('91')
        ? rawDigits.slice(2)
        : rawDigits;
    if (!/^[6-9]\d{9}$/.test(normalizedDigits)) {
      return res.status(400).json({
        message: 'Please provide a valid 10-digit Indian mobile number (+91)',
      });
    }
    const formattedPhone = `+91 ${normalizedDigits}`;

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    if (role === 'admin') {
      return res.status(403).json({
        message:
          'Public registration as Admin is prohibited. Contact an authorized administrator.',
      });
    }

    if (!['donor', 'ngo', 'volunteer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role selected' });
    }

    if (role === 'ngo' && (!organizationName || !organizationName.trim())) {
      return res.status(400).json({
        message: 'Organization name is required when registering as an NGO',
      });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: DUPLICATE_EMAIL_MESSAGE });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: formattedPhone,
      password,
      role,
      address: address.trim(),
      organizationName: role === 'ngo' ? organizationName.trim() : '',
    });

    const token = generateToken(user);
    return res.status(201).json({
      message: 'Account registered successfully',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: DUPLICATE_EMAIL_MESSAGE });
    }
    if (error?.name === 'ValidationError') {
      const firstError = Object.values(error.errors || {})[0]?.message;
      return res
        .status(400)
        .json({ message: firstError || 'Invalid registration data' });
    }
    return res
      .status(500)
      .json({ message: error.message || 'Registration failed' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required' });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res
        .status(400)
        .json({ message: 'Please provide a valid email address' });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Contact an administrator.',
      });
    }

    const token = generateToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Login failed' });
  }
};

exports.getMe = async (req, res) => {
  return res.json({ user: formatUser(req.user) });
};

exports.updateProfile = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      address,
      organizationName,
      preferredVehicle,
      vehicleRegistration,
      profilePhotoUrl,
      isAvailable,
    } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (fullName !== undefined && fullName.trim().length >= 2) {
      user.fullName = fullName.trim();
    }
    if (phone !== undefined && phone.trim()) {
      user.phone = phone.trim();
    }
    if (address !== undefined && address.trim()) {
      user.address = address.trim();
    }
    if (user.role === 'ngo' && organizationName !== undefined) {
      if (!organizationName.trim()) {
        return res.status(400).json({
          message: 'Organization name cannot be empty for NGO accounts',
        });
      }
      user.organizationName = organizationName.trim();
    }
    if (user.role === 'volunteer') {
      const supportedVehicles = ['Bicycle', 'Bike', 'Car', 'Van', 'Other'];
      if (
        preferredVehicle !== undefined &&
        preferredVehicle !== '' &&
        !supportedVehicles.includes(preferredVehicle)
      ) {
        return res.status(400).json({ message: 'Invalid preferred vehicle' });
      }
      if (preferredVehicle !== undefined) {
        user.preferredVehicle = preferredVehicle;
      }
      if (vehicleRegistration !== undefined) {
        user.vehicleRegistration = String(vehicleRegistration).trim();
      }
      if (profilePhotoUrl !== undefined) {
        const value = String(profilePhotoUrl).trim();
        if (value && !/^https?:\/\/\S+$/i.test(value)) {
          return res.status(400).json({
            message: 'Profile photo URL must be a valid HTTP or HTTPS URL',
          });
        }
        user.profilePhotoUrl = value;
      }
      if (isAvailable !== undefined) {
        if (typeof isAvailable !== 'boolean') {
          return res.status(400).json({
            message: 'Availability must be a boolean value',
          });
        }
        user.isAvailable = isAvailable;
      }
    }

    await user.save();
    return res.json({
      message: 'Profile updated successfully',
      user: formatUser(user),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to update profile' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Current password and new password are required',
      });
    }
    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    return res.json({ message: 'Password updated successfully' });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to update password' });
  }
};

exports.switchRole = async (req, res) => {
  try {
    const { targetRole, organizationName } = req.body;

    if (!['donor', 'ngo', 'volunteer'].includes(targetRole)) {
      return res.status(403).json({
        message: 'Self-service switching is only allowed for Donor, NGO, or Volunteer roles',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        message: 'Administrator accounts cannot switch into non-admin portals',
      });
    }

    if (targetRole === 'ngo') {
      const org = (organizationName || user.organizationName || '').trim();
      if (!org) {
        return res.status(400).json({
          message: 'Please enter an organization or community group name to request food',
        });
      }
      user.organizationName = org;
    }

    const existingRoles =
      Array.isArray(user.roles) && user.roles.length > 0
        ? user.roles
        : [user.role];
    if (!existingRoles.includes(targetRole)) {
      existingRoles.push(targetRole);
    }

    user.roles = existingRoles;
    user.role = targetRole;
    await user.save();

    const token = generateToken(user);
    return res.json({
      message: `Switched active portal to ${targetRole}`,
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || 'Failed to switch role' });
  }
};
