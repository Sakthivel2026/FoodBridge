const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getJwtSecret = () => {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (
    !secret ||
    secret.startsWith('mongodb') ||
    secret === 'replace_with_a_strong_random_secret' ||
    secret.length < 32
  ) {
    throw new Error(
      'JWT_SECRET is missing or invalid. Set a strong random secret (at least 32 characters) in backend/.env.'
    );
  }
  return secret;
};

const protect = async (req, res, next) => {
  let secret;
  try {
    secret = getJwtSecret();
  } catch (configError) {
    return res.status(500).json({ message: configError.message });
  }

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, token missing' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User account not found' });
    }

    if (!user.isActive) {
      return res
        .status(403)
        .json({ message: 'Account is deactivated. Contact an administrator.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res
        .status(401)
        .json({ message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied: insufficient permissions for this resource',
      });
    }
    next();
  };
};

const createLoginRateLimiter = ({
  windowMs = Number(process.env.LOGIN_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  maxAttempts = Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
} = {}) => {
  const attempts = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const ip =
      req.ip ||
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';
    const email = String(req.body?.email || '').trim().toLowerCase();
    const key = `${ip}:${email}`;

    // Prune stale entries lazily to keep memory bounded
    if (attempts.size > 500) {
      for (const [entryKey, entry] of attempts.entries()) {
        if (entry.resetAt <= now) {
          attempts.delete(entryKey);
        }
      }
    }

    const record = attempts.get(key);
    if (record && record.resetAt > now && record.count >= maxAttempts) {
      const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        message: 'Too many login attempts. Please try again later.',
      });
    }

    res.on('finish', () => {
      if (res.statusCode === 401) {
        const current = attempts.get(key);
        if (!current || current.resetAt <= now) {
          attempts.set(key, { count: 1, resetAt: now + windowMs });
        } else {
          current.count += 1;
        }
      } else if (res.statusCode >= 200 && res.statusCode < 300) {
        attempts.delete(key);
      }
    });

    next();
  };
};

const loginRateLimiter = createLoginRateLimiter();

module.exports = {
  getJwtSecret,
  protect,
  authorize,
  loginRateLimiter,
  createLoginRateLimiter,
};
