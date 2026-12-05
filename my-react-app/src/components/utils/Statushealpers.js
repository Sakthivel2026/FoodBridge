const STATUS_VARIANTS = {
  Available: 'badge-green',
  Approved: 'badge-emerald',
  Delivered: 'badge-green',
  Requested: 'badge-blue',
  Pending: 'badge-amber',
  Assigned: 'badge-blue',
  Collected: 'badge-emerald',
  Rejected: 'badge-red',
  Cancelled: 'badge-slate',
  Expired: 'badge-red',
  Active: 'badge-green',
  Inactive: 'badge-red',
};

export function getStatusBadgeClass(status) {
  return STATUS_VARIANTS[status] || 'badge-slate';
}

export function isDeadlinePassed(deadline) {
  if (!deadline) return false;
  return new Date(deadline).getTime() <= Date.now();
}

export function canEditDonation(donation) {
  if (!donation) return false;
  return (
    ['Available', 'Requested'].includes(donation.status) &&
    !isDeadlinePassed(donation.collectionDeadline)
  );
}

export function canCancelDonation(donation) {
  if (!donation) return false;
  return !['Collected', 'Delivered', 'Cancelled', 'Expired'].includes(
    donation.status
  );
}

export function isDonationEligibleForRequest(donation) {
  if (!donation) return false;
  return (
    ['Available', 'Requested'].includes(donation.status) &&
    Number(donation.remainingQuantity) > 0 &&
    !isDeadlinePassed(donation.collectionDeadline)
  );
}

export function getValidNextVolunteerStatuses(currentStatus) {
  const transitions = {
    Approved: ['Assigned'],
    Assigned: ['Collected'],
    Collected: ['Delivered'],
  };
  return transitions[currentStatus] || [];
}
