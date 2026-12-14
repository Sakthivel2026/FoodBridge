const mongoose = require('mongoose');

const requestStatusHistorySchema = new mongoose.Schema(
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

const requestSchema = new mongoose.Schema(
  {
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: true,
    },
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    volunteerVehicle: {
      type: String,
      enum: ['', 'Bicycle', 'Bike', 'Car', 'Van', 'Other'],
      default: '',
    },
    routeDistanceKm: {
      type: Number,
      min: 0,
      default: null,
    },
    estimatedPayout: {
      type: Number,
      min: 0,
      default: null,
    },
    confirmedPayout: {
      type: Number,
      min: 0,
      default: null,
    },
    payoutStatus: {
      type: String,
      enum: ['Not configured', 'Pending', 'Paid'],
      default: 'Not configured',
    },
    requestedQuantity: {
      type: Number,
      required: [true, 'Requested quantity is required'],
      min: [1, 'Requested quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      default: 0,
      min: [0, 'Unit price cannot be negative'],
    },
    totalAmount: {
      type: Number,
      default: 0,
      min: [0, 'Total amount cannot be negative'],
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
    expectedCollectionDetails: {
      type: String,
      required: [true, 'Expected collection details are required'],
      trim: true,
    },
    deliveryAddress: {
      type: String,
      required: [true, 'Delivery address is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: [
        'Pending',
        'Approved',
        'Rejected',
        'Cancelled',
        'Assigned',
        'In Transit',
        'Collected',
        'Delivered',
      ],
      default: 'Pending',
    },
    handoverConfirmed: {
      type: Boolean,
      default: false,
    },
    collectedAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    statusHistory: [requestStatusHistorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Request', requestSchema);
