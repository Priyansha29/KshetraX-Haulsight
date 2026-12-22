const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function getDistanceMeters(first, second) {
  const latitudeDelta = toRadians(second.latitude - first.latitude);
  const longitudeDelta = toRadians(second.longitude - first.longitude);
  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(firstLatitude) * Math.cos(secondLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  const boundedHaversine = Math.min(1, Math.max(0, haversine));

  return 2 * EARTH_RADIUS_METERS * Math.atan2(
    Math.sqrt(boundedHaversine),
    Math.sqrt(1 - boundedHaversine),
  );
}

function getBearingDegrees(first, second) {
  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);
  const longitudeDelta = toRadians(second.longitude - first.longitude);
  const y = Math.sin(longitudeDelta) * Math.cos(secondLatitude);
  const x =
    Math.cos(firstLatitude) * Math.sin(secondLatitude) -
    Math.sin(firstLatitude) * Math.cos(secondLatitude) * Math.cos(longitudeDelta);

  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function getRelativeDirection(bearing, heading) {
  const difference = ((bearing - heading + 540) % 360) - 180;
  const absoluteDifference = Math.abs(difference);

  if (absoluteDifference <= 45) return 'AHEAD';
  if (absoluteDifference >= 135) return 'BEHIND';
  return difference > 0 ? 'RIGHT' : 'LEFT';
}

function hasValidPosition(vehicle) {
  return (vehicle.latitude !== 0 || vehicle.longitude !== 0) &&
    Number.isFinite(vehicle.latitude) &&
    Number.isFinite(vehicle.longitude) &&
    Math.abs(vehicle.latitude) <= 90 &&
    Math.abs(vehicle.longitude) <= 180;
}

function isCurrentVehicle(vehicle) {
  const state = vehicle.state?.toUpperCase();
  return state === 'LIVE' || state === 'DEGRADED';
}

export function driverStatus(available, distanceMeters) {
  if (!available) return 'UNAVAILABLE';
  if (!Number.isFinite(distanceMeters) || distanceMeters > 20) return 'SAFE';
  return distanceMeters <= 10 ? 'CRITICAL' : 'WARNING';
}

export function assessProximity(selectedVehicle, vehicles, activeAlerts, connected) {
  if (!connected || !selectedVehicle || !hasValidPosition(selectedVehicle) || !isCurrentVehicle(selectedVehicle)) {
    return { status: driverStatus(false), driverFocusSegmentIds: [] };
  }

  // Prefer an active alert pair. Otherwise show the nearest current vehicle within 20 m.
  let closest = null;
  for (const vehicle of vehicles) {
    if (vehicle.vehicle_id === selectedVehicle.vehicle_id || !isCurrentVehicle(vehicle) || !hasValidPosition(vehicle)) continue;
    const alert = activeAlerts.find(a => a.vehicle_ids?.includes(selectedVehicle.vehicle_id) &&
      a.vehicle_ids.includes(vehicle.vehicle_id));
    const distance = getDistanceMeters(selectedVehicle, vehicle);
    if (!alert && distance > 20) continue;
    if (closest?.alert && !alert) continue;
    if (closest && Boolean(closest.alert) === Boolean(alert) && distance >= closest.distance) continue;
    closest = { vehicle, distance, alert };
  }

  const { vehicle, distance, alert } = closest || {};
  const heading = selectedVehicle.heading;
  const hasHeading = Number.isFinite(heading) && heading >= 0 && heading < 360;
  return {
    status: driverStatus(true, distance),
    activeAlert: alert,
    otherVehicleId: vehicle?.vehicle_id,
    distanceMeters: distance,
    direction: hasHeading && distance > 0
      ? getRelativeDirection(getBearingDegrees(selectedVehicle, vehicle), heading)
      : null,
    driverFocusSegmentIds: vehicle
      ? [selectedVehicle.current_segment, vehicle.current_segment].filter(Boolean)
      : [],
  };
}
