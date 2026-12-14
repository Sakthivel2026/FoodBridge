const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    foodName: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Food category is required'],
      enum: [
        'Cooked Meals',
        'Packaged Food',
        'Bakery & Bread',
        'Fruits & Vegetables',
        'Dairy & Beverages',
        'Dry Grains & Staples',
        'Other',
      ],
    },
    description: {
      type: String,
      required: [true, 'Food description is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    remainingQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: [true, 'Quantity unit is required'],
      enum: ['kg', 'portions', 'boxes', 'packets', 'liters', 'trays'],
    },
    isFree: {
      type: Boolean,
      default: true,
    },
    pricePerUnit: {
      type: Number,
      default: 0,
      min: [0, 'Price per unit cannot be negative'],
    },
    preparationTime: {
      type: Date,
      required: [true, 'Preparation time is required'],
    },
    packingTime: {
      type: Date,
    },
    collectionDeadline: {
      type: Date,
      required: [true, 'Collection deadline is required'],
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    storageInstructions: {
      type: String,
      trim: true,
      default: '',
    },
    safetyConfirmed: {
      type: Boolean,
      required: [true, 'Food safety confirmation is required'],
      validate: {
        validator: (v) => v === true,
        message: 'You must confirm that the food is safe to donate',
      },
    },
    status: {
      type: String,
      enum: [
        'Available',
        'Requested',
        'Approved',
        'Assigned',
        'Collected',
        'In Transit',
        'Delivered',
        'Cancelled',
        'Expired',
      ],
      default: 'Available',
    },
    assignedVolunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    approvedRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      default: null,
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Donation', donationSchema);
