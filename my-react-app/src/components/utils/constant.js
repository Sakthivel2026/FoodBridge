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
