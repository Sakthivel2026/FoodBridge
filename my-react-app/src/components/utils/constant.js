export const USER_ROLES = {
  DONOR: 'donor',
  NGO: 'ngo',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin',
};

export const ROLE_LABELS = {
  donor: 'Food Donor',
  ngo: 'NGO',
  volunteer: 'Volunteer',
  admin: 'Admin',
};

export const ROLE_DASHBOARD_PATHS = {
  donor: '/donor/dashboard',
  ngo: '/ngo/dashboard',
  volunteer: '/volunteer/dashboard',
  admin: '/admin/dashboard',
};

export const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Packaged Food',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Dairy & Beverages',
  'Dry Grains & Staples',
  'Other',
];

export const QUANTITY_UNITS = [
  'portions',
  'kg',
  'boxes',
  'packets',
  'liters',
  'trays',
];

export const DONATION_STATUSES = [
  'Available',
  'Requested',
  'Approved',
  'Assigned',
  'Collected',
  'In Transit',
  'Delivered',
  'Cancelled',
  'Expired',
];

export const REQUEST_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Cancelled',
  'Assigned',
  'Collected',
  'In Transit',
  'Delivered',
];

export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export const PASSWORD_REQUIREMENTS = [
  {
    id: 'notEmpty',
    label: 'Password must not be empty',
    test: (pw) => typeof pw === 'string' && pw.trim().length > 0,
  },
  {
    id: 'minLength',
    label: 'Minimum 8 characters',
    test: (pw) => typeof pw === 'string' && pw.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'At least one uppercase letter (A-Z)',
    test: (pw) => typeof pw === 'string' && /[A-Z]/.test(pw),
  },
  {
    id: 'special',
    label: 'At least one special character (@, #, $, !, %, etc.)',
    test: (pw) => typeof pw === 'string' && /[^A-Za-z0-9\s]/.test(pw),
  },
];

export function evaluatePasswordRequirements(password) {
  return PASSWORD_REQUIREMENTS.map((req) => ({
    ...req,
    met: req.test(password),
  }));
}

export function validatePasswordStrength(password) {
  const failed = evaluatePasswordRequirements(password).find((r) => !r.met);
  return failed ? failed.label : '';
}
