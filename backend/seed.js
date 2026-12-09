const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Donation = require('./models/Donation');
const Request = require('./models/Request');

const localEnvPath = path.resolve(__dirname, '.env');
const rootEnvPath = path.resolve(__dirname, '../.env');
dotenv.config({
  path: fs.existsSync(localEnvPath) ? localEnvPath : rootEnvPath,
});

const seedDatabase = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Donation.deleteMany({}),
    Request.deleteMany({}),
  ]);

  const users = await User.create([
    {
      fullName: 'Green Harvest Kitchen',
      email: 'donor@foodshare.org',
      phone: '+1 555-0101',
      password: 'Password123!',
      role: 'donor',
      address: '412 Oakwood Avenue, Downtown District',
    },
    {
      fullName: 'Sunrise Bakery & Cafe',
      email: 'bakery@foodshare.org',
      phone: '+1 555-0102',
      password: 'Password123!',
      role: 'donor',
      address: '88 Market Street, Midtown',
    },
    {
      fullName: 'Hope Community Kitchen',
      email: 'ngo@foodshare.org',
      phone: '+1 555-0201',
      password: 'Password123!',
      role: 'ngo',
      organizationName: 'Hope Community Relief Foundation',
      address: '215 Maple Lane, Eastside',
    },
    {
      fullName: 'Care & Nourish Shelter',
      email: 'shelter@foodshare.org',
      phone: '+1 555-0202',
      password: 'Password123!',
      role: 'ngo',
      organizationName: 'Care & Nourish Network',
      address: '740 Riverfront Rd, Northside',
    },
    {
      fullName: 'Alex Rivera',
      email: 'volunteer@foodshare.org',
      phone: '+1 555-0301',
      password: 'Password123!',
      role: 'volunteer',
      address: '19 Cedar Court, Central',
    },
    {
      fullName: 'Priya Nair',
      email: 'volunteer2@foodshare.org',
      phone: '+1 555-0302',
      password: 'Password123!',
      role: 'volunteer',
      address: '54 Pine Street, West End',
    },
    {
      fullName: 'Platform Administrator',
      email: 'admin@foodshare.org',
      phone: '+1 555-0900',
      password: 'Password123!',
      role: 'admin',
      address: '100 Civic Center Plaza',
    },
  ]);

  const [donor1, donor2, ngo1, ngo2, vol1] = users;
  const now = Date.now();
  const hours = (h) => new Date(now + h * 3600 * 1000);

  const donations = await Donation.create([
    {
      donor: donor1._id,
      foodName: 'Vegetable Biryani & Dal Trays',
      category: 'Cooked Meals',
      description:
        'Freshly prepared catering trays of aromatic vegetable biryani and yellow lentil dal, sealed in food-grade aluminum pans.',
      quantity: 45,
      remainingQuantity: 45,
      unit: 'portions',
      preparationTime: hours(-1),
      packingTime: hours(-0.5),
      collectionDeadline: hours(8),
      pickupAddress: donor1.address,
      storageInstructions: 'Keep warm above 60°C or refrigerate within 2 hours.',
      safetyConfirmed: true,
      status: 'Available',
      statusHistory: [
        {
          status: 'Available',
          note: 'Donation created and verified safe',
          updatedBy: donor1._id,
        },
      ],
    },
    {
      donor: donor2._id,
      foodName: 'Artisan Sourdough & Whole Wheat Loaves',
      category: 'Bakery & Bread',
      description:
        'Unsold same-day baked sourdough loaves, multigrain rolls, and baguettes packed cleanly in paper bags.',
      quantity: 30,
      remainingQuantity: 30,
      unit: 'packets',
      preparationTime: hours(-4),
      packingTime: hours(-1),
      collectionDeadline: hours(14),
      pickupAddress: donor2.address,
      storageInstructions: 'Store in a cool, dry place.',
      safetyConfirmed: true,
      status: 'Available',
      statusHistory: [
        {
          status: 'Available',
          note: 'Donation listed for NGOs',
          updatedBy: donor2._id,
        },
      ],
    },
    {
      donor: donor1._id,
      foodName: 'Organic Apples, Bananas & Leafy Greens',
      category: 'Fruits & Vegetables',
      description:
        'Surplus fresh produce crates from morning kitchen prep, washed and sorted.',
      quantity: 25,
      remainingQuantity: 10,
      unit: 'kg',
      preparationTime: hours(-3),
      packingTime: hours(-2),
      collectionDeadline: hours(10),
      pickupAddress: donor1.address,
      storageInstructions: 'Keep refrigerated between 4°C and 8°C.',
      safetyConfirmed: true,
      status: 'Requested',
      assignedVolunteer: vol1._id,
      statusHistory: [
        { status: 'Available', note: 'Created', updatedBy: donor1._id },
        { status: 'Requested', note: 'Requested by NGO', updatedBy: ngo1._id },
        { status: 'Approved', note: 'Approved by donor', updatedBy: donor1._id },
        {
          status: 'Requested',
          note: 'Volunteer Alex Rivera assigned (awaiting volunteer acceptance)',
          updatedBy: users[6]._id,
        },
      ],
    },
    {
      donor: donor2._id,
      foodName: 'Packaged Yogurt Cups & Juice Boxes',
      category: 'Dairy & Beverages',
      description:
        'Unopened retail packs with 5 days remaining before best-by date.',
      quantity: 40,
      remainingQuantity: 0,
      unit: 'boxes',
      preparationTime: hours(-20),
      packingTime: hours(-18),
      collectionDeadline: hours(-2),
      pickupAddress: donor2.address,
      storageInstructions: 'Keep chilled at 4°C.',
      safetyConfirmed: true,
      status: 'Delivered',
      assignedVolunteer: vol1._id,
      statusHistory: [
        { status: 'Available', note: 'Created', updatedBy: donor2._id },
        { status: 'Requested', note: 'Requested by NGO', updatedBy: ngo2._id },
        { status: 'Approved', note: 'Approved', updatedBy: donor2._id },
        { status: 'Assigned', note: 'Volunteer assigned', updatedBy: users[6]._id },
        { status: 'Collected', note: 'Collected on time', updatedBy: vol1._id },
        {
          status: 'Delivered',
          note: 'Handover confirmed at shelter',
          updatedBy: vol1._id,
        },
      ],
    },
  ]);

  const reqAssigned = await Request.create({
    donation: donations[2]._id,
    ngo: ngo1._id,
    donor: donor1._id,
    volunteer: vol1._id,
    requestedQuantity: 15,
    message: 'Needed for tonight’s community dinner service.',
    expectedCollectionDetails: 'Rear kitchen loading bay open until 7 PM.',
    deliveryAddress: ngo1.address,
    status: 'Approved',
    statusHistory: [
      { status: 'Pending', note: 'Submitted by NGO', updatedBy: ngo1._id },
      { status: 'Approved', note: 'Approved by donor', updatedBy: donor1._id },
      {
        status: 'Approved',
        note: 'Volunteer Alex Rivera assigned by Admin (awaiting acceptance)',
        updatedBy: users[6]._id,
      },
    ],
  });

  donations[2].approvedRequest = reqAssigned._id;
  await donations[2].save();

  const reqDelivered = await Request.create({
    donation: donations[3]._id,
    ngo: ngo2._id,
    donor: donor2._id,
    volunteer: vol1._id,
    requestedQuantity: 40,
    message: 'For children’s breakfast program.',
    expectedCollectionDetails: 'Insulated cooler van available.',
    deliveryAddress: ngo2.address,
    status: 'Delivered',
    handoverConfirmed: true,
    collectedAt: hours(-6),
    deliveredAt: hours(-4),
    statusHistory: [
      { status: 'Pending', note: 'Submitted by NGO', updatedBy: ngo2._id },
      { status: 'Approved', note: 'Approved by donor', updatedBy: donor2._id },
      { status: 'Assigned', note: 'Assigned to Alex Rivera', updatedBy: users[6]._id },
      { status: 'Collected', note: 'Collected from Sunrise Bakery', updatedBy: vol1._id },
      { status: 'Delivered', note: 'Handover confirmed at Care & Nourish', updatedBy: vol1._id },
    ],
  });

  donations[3].approvedRequest = reqDelivered._id;
  await donations[3].save();

  console.log('Seed complete! Demo accounts (password: Password123!):');
  console.log('  Donor:     donor@foodshare.org');
  console.log('  NGO:       ngo@foodshare.org');
  console.log('  Volunteer: volunteer@foodshare.org');
  console.log('  Admin:     admin@foodshare.org');
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
