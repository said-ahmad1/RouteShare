const toRadians = (value: number) => (value * Math.PI) / 180;

export const distanceMeters = (
  originLatitude: number,
  originLongitude: number,
  destinationLatitude: number,
  destinationLongitude: number
) => {
  const earthRadiusMeters = 6371000;
  const deltaLat = toRadians(destinationLatitude - originLatitude);
  const deltaLng = toRadians(destinationLongitude - originLongitude);
  const firstLat = toRadians(originLatitude);
  const secondLat = toRadians(destinationLatitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(firstLat) * Math.cos(secondLat) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  return Math.round(earthRadiusMeters * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

export const etaSeconds = (meters: number) => {
  const averageHighwayMetersPerSecond = 22.2;
  return Math.round(meters / averageHighwayMetersPerSecond);
};
