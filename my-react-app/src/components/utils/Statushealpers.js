const STATUS_VARIANTS = {
  Available: 'badge-green',
  Approved: 'badge-green',
  Delivered: 'badge-blue',
  Completed: 'badge-blue',
  Requested: 'badge-blue',
  Pending: 'badge-orange',
  Assigned: 'badge-blue',
  Collected: 'badge-emerald',
  'In Transit': 'badge-blue',
  Rejected: 'badge-red',
  Cancelled: 'badge-slate',
  Expired: 'badge-red',
  Active: 'badge-green',
  Inactive: 'badge-red',
};

export function getStatusBadgeClass(status) {
  return STATUS_VARIANTS[status] || 'badge-slate';
}

export function getExpiryStatus(deadline) {
  if (!deadline) {
    return { text: 'No deadline', tone: 'safe', expired: false };
  }
  const diffMs = new Date(deadline).getTime() - Date.now();
  if (diffMs <= 0) {
    return { text: 'Expired', tone: 'urgent', expired: true };
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const days = Math.floor(hours / 24);

  if (hours < 1) {
    return {
      text: `Expires in ${Math.max(1, totalMinutes)}m`,
      tone: 'urgent',
      expired: false,
    };
  }
  if (hours <= 2) {
    return {
      text: `Expires in ${hours}h`,
      tone: 'urgent',
      expired: false,
    };
  }
  if (hours <= 12) {
    return {
      text: `Expires in ${hours}h`,
      tone: 'warning',
      expired: false,
    };
  }
  if (days >= 1) {
    return {
      text: days === 1 ? 'Expires in 1d' : `Expires in ${days}d`,
      tone: 'safe',
      expired: false,
    };
  }
  return {
    text: `Expires in ${hours}h`,
    tone: 'safe',
    expired: false,
  };
}

export function formatCurrency(amount, isFree = false) {
  if (isFree || !amount || Number(amount) <= 0) {
    return 'Free';
  }
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function getFoodImageUrl(donation) {
  if (donation?.imageUrl) return donation.imageUrl;
  const cat = (donation?.category || '').toLowerCase();
  if (cat.includes('cooked') || cat.includes('meal')) {
    return '/images/food/veg-rice.jpg';
  }
  if (cat.includes('bakery') || cat.includes('bread')) {
    return '/images/food/bread.jpg';
  }
  if (cat.includes('dairy') || cat.includes('beverage')) {
    return '/images/food/milk.svg';
  }
  if (cat.includes('fruit')) {
    const name = (donation?.foodName || '').toLowerCase();
    if (name.includes('apple')) return '/images/food/apples.jpg';
    if (name.includes('banana')) return '/images/food/bananas.jpg';
    return '/images/food/mixed-veg.jpg';
  }
  return '/images/food/mixed-veg.jpg';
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
    Collected: ['In Transit'],
    'In Transit': ['Delivered'],
  };
  return transitions[currentStatus] || [];
}
