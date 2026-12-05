const Donation = require('../models/Donation');

/**
 * Automatically marks past-deadline Available/Requested donations as Expired
 * so NGOs never see or request stale food donations.
 */
const syncExpiredDonations = async () => {
  const now = new Date();
  await Donation.updateMany(
    {
      status: { $in: ['Available', 'Requested'] },
      collectionDeadline: { $lt: now },
    },
    {
      $set: { status: 'Expired' },
      $push: {
        statusHistory: {
          status: 'Expired',
          note: 'Collection deadline passed automatically',
          timestamp: now,
        },
      },
    }
  );
};

module.exports = { syncExpiredDonations };
