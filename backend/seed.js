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
      phone: '+91 98765 43210',
      password: 'Password123!',
      role: 'donor',
      address: 'Green Park, Coimbatore',
    },
    {
      fullName: 'Sunrise Bakery & Hostel Mess',
      email: 'bakery@foodshare.org',
      phone: '+91 98765 43211',
      password: 'Password123!',
      role: 'donor',
      address: 'SRS Hostel, Coimbatore',
    },
    {
      fullName: 'Sakthivel K',
      email: 'ngo@foodshare.org',
      phone: '+91 98765 43212',
      password: 'Password123!',
      role: 'ngo',
      organizationName: 'Hope Community Relief Foundation',
      address: '215 Maple Lane, RS Puram, Coimbatore',
    },
    {
      fullName: 'Care & Nourish Shelter',
      email: 'shelter@foodshare.org',
      phone: '+91 98765 43213',
      password: 'Password123!',
      role: 'ngo',
      organizationName: 'Care & Nourish Network',
      address: '740 Riverfront Rd, Gandhipuram, Coimbatore',
    },
    {
      fullName: 'Alex Rivera',
      email: 'volunteer@foodshare.org',
      phone: '+91 98765 43214',
      password: 'Password123!',
      role: 'volunteer',
      address: '19 Cedar Court, Race Course, Coimbatore',
    },
    {
      fullName: 'Priya Nair',
      email: 'volunteer2@foodshare.org',
      phone: '+91 98765 43215',
      password: 'Password123!',
      role: 'volunteer',
      address: '54 Pine Street, Peelamedu, Coimbatore',
    },
    {
      fullName: 'Platform Administrator',
      email: 'admin@foodshare.org',
      phone: '+91 98765 43200',
      password: 'Password123!',
      role: 'admin',
      address: '100 Civic Center Plaza, Coimbatore',
    },
  ]);

  const [donor1, donor2, ngo1, ngo2, vol1] = users;
  const now = Date.now();
  const hours = (h) => new Date(now + h * 3600 * 1000);

  const donations = await Donation.create([
    {
      donor: donor1._id,
      foodName: 'Fresh Apples',
      category: 'Fruits & Vegetables',
      description:
        'Crisp, freshly sorted red apples surplus from morning kitchen stock, packed cleanly in ventilated crates.',
      quantity: 20,
      remainingQuantity: 18,
      unit: 'kg',
      isFree: true,
      pricePerUnit: 0,
      preparationTime: hours(-2),
      packingTime: hours(-1),
      collectionDeadline: hours(2),
      pickupAddress: 'Green Park, Coimbatore',
      imageUrl: '/images/food/apples.jpg',
      storageInstructions: 'Keep in a cool, dry ventilated space.',
      safetyConfirmed: true,
      status: 'Requested',
      statusHistory: [
        { status: 'Available', note: 'Created', updatedBy: donor1._id },
        { status: 'Requested', note: 'Requested by NGO', updatedBy: ngo1._id },
      ],
    },
    {
      donor: donor2._id,
      foodName: 'Vegetable Rice',
      category: 'Cooked Meals',
      description:
        'Freshly prepared aromatic South Indian vegetable rice packed in sealed food-grade catering containers.',
      quantity: 35,
      remainingQuantity: 30,
      unit: 'kg',
      isFree: false,
      pricePerUnit: 50,
      preparationTime: hours(-1.5),
      packingTime: hours(-0.5),
      collectionDeadline: hours(4),
      pickupAddress: 'SRS Hostel, Coimbatore',
      imageUrl: '/images/food/veg-rice.jpg',
      storageInstructions: 'Keep warm above 60°C or serve within 3 hours.',
      safetyConfirmed: true,
      status: 'Requested',
      statusHistory: [
        { status: 'Available', note: 'Created', updatedBy: donor2._id },
        { status: 'Requested', note: 'Requested by NGO', updatedBy: ngo1._id },
      ],
    },
    {
      donor: donor1._id,
      foodName: 'Bananas',
      category: 'Fruits & Vegetables',
      description:
        'Fresh golden Cavendish banana bunches ready for immediate community breakfast distribution.',
      quantity: 25,
      remainingQuantity: 22,
      unit: 'kg',
      isFree: true,
      pricePerUnit: 0,
      preparationTime: hours(-3),
      packingTime: hours(-2),
      collectionDeadline: hours(5),
      pickupAddress: 'KG Mills, Coimbatore',
      imageUrl: '/images/food/bananas.jpg',
      storageInstructions: 'Store at room temperature away from direct sunlight.',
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
      foodName: 'Bread Loaf',
      category: 'Bakery & Bread',
      description:
        'Same-day baked artisan sourdough and whole-wheat bread loaves packaged cleanly from bakery batch.',
      quantity: 30,
      remainingQuantity: 30,
      unit: 'packets',
      isFree: false,
      pricePerUnit: 30,
      preparationTime: hours(-3),
      packingTime: hours(-1),
      collectionDeadline: hours(24),
      pickupAddress: 'Race Course, Coimbatore',
      imageUrl: '/images/food/bread.jpg',
      storageInstructions: 'Store sealed in a cool, dry place.',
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
      foodName: 'Mixed Vegetables',
      category: 'Fruits & Vegetables',
      description:
        'Washed and crate-packed assortment of tomatoes, bell peppers, carrots, and leafy greens.',
      quantity: 40,
      remainingQuantity: 40,
      unit: 'kg',
      isFree: true,
      pricePerUnit: 0,
      preparationTime: hours(-4),
      packingTime: hours(-2),
      collectionDeadline: hours(26),
      pickupAddress: 'Peelamedu, Coimbatore',
      imageUrl: '/images/food/mixed-veg.jpg',
      storageInstructions: 'Keep refrigerated between 4°C and 8°C.',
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
      foodName: 'Milk Packets',
      category: 'Dairy & Beverages',
      description:
        'Sealed pasteurized fresh dairy milk pouches stored continuously under cold-chain refrigeration.',
      quantity: 50,
      remainingQuantity: 50,
      unit: 'packets',
      isFree: false,
      pricePerUnit: 20,
      preparationTime: hours(-5),
      packingTime: hours(-3),
      collectionDeadline: hours(28),
      pickupAddress: 'Town Hall, Coimbatore',
      imageUrl: '/images/food/milk.svg',
      storageInstructions: 'Keep chilled at 4°C in insulated transport boxes.',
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
      donor: donor2._id,
      foodName: 'Packaged Yogurt Cups & Juice Boxes',
      category: 'Dairy & Beverages',
      description:
        'Unopened retail packs with 5 days remaining before best-by date.',
      quantity: 40,
      remainingQuantity: 0,
      unit: 'boxes',
      isFree: true,
      pricePerUnit: 0,
      preparationTime: hours(-20),
      packingTime: hours(-18),
      collectionDeadline: hours(-2),
      pickupAddress: donor2.address,
      imageUrl: '/images/food/milk.svg',
      storageInstructions: 'Keep chilled at 4°C.',
      safetyConfirmed: true,
      status: 'Delivered',
      assignedVolunteer: vol1._id,
      statusHistory: [
        { status: 'Available', note: 'Created', updatedBy: donor2._id },
        { status: 'Requested', note: 'Requested by NGO', updatedBy: ngo2._id },
        { status: 'Approved', note: 'Approved by donor', updatedBy: donor2._id },
        {
          status: 'Assigned',
          note: 'Volunteer assigned',
          updatedBy: users[6]._id,
        },
        {
          status: 'Collected',
          note: 'Collected on time',
          updatedBy: vol1._id,
        },
        {
          status: 'Delivered',
          note: 'Handover confirmed at shelter',
          updatedBy: vol1._id,
        },
      ],
    },
  ]);

  const reqApples = await Request.create({
    donation: donations[0]._id,
    ngo: ngo1._id,
    donor: donor1._id,
    requestedQuantity: 2,
    unitPrice: 0,
    totalAmount: 0,
    message: 'For evening community fruit distribution.',
    expectedCollectionDetails: 'Volunteer van pickup before deadline.',
    deliveryAddress: ngo1.address,
    status: 'Approved',
    statusHistory: [
      { status: 'Pending', note: 'Submitted by NGO', updatedBy: ngo1._id },
      { status: 'Approved', note: 'Approved by donor', updatedBy: donor1._id },
    ],
  });
  donations[0].approvedRequest = reqApples._id;
  await donations[0].save();

  await Request.create({
    donation: donations[1]._id,
    ngo: ngo1._id,
    donor: donor2._id,
    requestedQuantity: 5,
    unitPrice: 50,
    totalAmount: 250,
    message: 'For community dinner service.',
    expectedCollectionDetails: 'Insulated catering carrier ready.',
    deliveryAddress: ngo1.address,
    status: 'Pending',
    statusHistory: [
      { status: 'Pending', note: 'Submitted by NGO', updatedBy: ngo1._id },
    ],
  });

  const reqAssigned = await Request.create({
    donation: donations[2]._id,
    ngo: ngo1._id,
    donor: donor1._id,
    volunteer: vol1._id,
    requestedQuantity: 3,
    unitPrice: 0,
    totalAmount: 0,
    message: 'Needed for morning shelter breakfast.',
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
    donation: donations[6]._id,
    ngo: ngo2._id,
    donor: donor2._id,
    volunteer: vol1._id,
    requestedQuantity: 40,
    unitPrice: 0,
    totalAmount: 0,
    message: 'For children breakfast program.',
    expectedCollectionDetails: 'Insulated cooler van available.',
    deliveryAddress: ngo2.address,
    status: 'Delivered',
    handoverConfirmed: true,
    collectedAt: hours(-6),
    deliveredAt: hours(-4),
    statusHistory: [
      { status: 'Pending', note: 'Submitted by NGO', updatedBy: ngo2._id },
      { status: 'Approved', note: 'Approved by donor', updatedBy: donor2._id },
      {
        status: 'Assigned',
        note: 'Assigned to Alex Rivera',
        updatedBy: users[6]._id,
      },
      {
        status: 'Collected',
        note: 'Collected from Sunrise Bakery',
        updatedBy: vol1._id,
      },
      {
        status: 'Delivered',
        note: 'Handover confirmed at Care & Nourish',
        updatedBy: vol1._id,
      },
    ],
  });

  donations[6].approvedRequest = reqDelivered._id;
  await donations[6].save();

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
