function readPositiveNumber(name) {
  const raw = process.env[name];
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function readVehicleMultipliers() {
  const raw = process.env.VOLUNTEER_VEHICLE_MULTIPLIERS;
  if (!raw) return null;
  const multipliers = JSON.parse(raw);
  if (!multipliers || typeof multipliers !== 'object' || Array.isArray(multipliers)) {
    return null;
  }
  return multipliers;
}

function estimateVolunteerPayout({ distanceKm, vehicle, deadline, now = new Date() }) {
  const distance = Number(distanceKm);
  if (!Number.isFinite(distance) || distance < 0) return null;

  const baseFare = readPositiveNumber('VOLUNTEER_BASE_FARE');
  const ratePerKm = readPositiveNumber('VOLUNTEER_RATE_PER_KM');
  const urgentMultiplier = readPositiveNumber('VOLUNTEER_URGENT_MULTIPLIER');
  const vehicleMultipliers = readVehicleMultipliers();
  const vehicleMultiplier = Number(vehicleMultipliers?.[vehicle]);
  if (
    baseFare === null ||
    ratePerKm === null ||
    urgentMultiplier === null ||
    urgentMultiplier < 1 ||
    !Number.isFinite(vehicleMultiplier) ||
    vehicleMultiplier <= 0 ||
    (baseFare === 0 && ratePerKm === 0)
  ) {
    return null;
  }

  const deadlineDate = new Date(deadline);
  const urgent =
    !Number.isNaN(deadlineDate.getTime()) &&
    deadlineDate.getTime() - now.getTime() <= 6 * 60 * 60 * 1000;
  const vehicleTotal = (baseFare + distance * ratePerKm) * vehicleMultiplier;
  return Number((vehicleTotal * (urgent ? urgentMultiplier : 1)).toFixed(2));
}

module.exports = { estimateVolunteerPayout };
