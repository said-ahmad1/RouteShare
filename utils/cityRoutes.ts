type CityPoint = {
  latitude: number;
  longitude: number;
  address: string;
};

const cityPoints: Record<string, CityPoint> = {
  Lahore: { latitude: 31.5204, longitude: 74.3587, address: 'Lahore, Punjab' },
  Islamabad: { latitude: 33.6844, longitude: 73.0479, address: 'Islamabad Capital Territory' },
  Karachi: { latitude: 24.8607, longitude: 67.0011, address: 'Karachi, Sindh' },
  Hyderabad: { latitude: 25.396, longitude: 68.3578, address: 'Hyderabad, Sindh' },
  Rawalpindi: { latitude: 33.5651, longitude: 73.0169, address: 'Rawalpindi, Punjab' },
  Murree: { latitude: 33.9062, longitude: 73.3903, address: 'Murree, Punjab' },
  Faisalabad: { latitude: 31.4504, longitude: 73.135, address: 'Faisalabad, Punjab' },
  Multan: { latitude: 30.1575, longitude: 71.5249, address: 'Multan, Punjab' },
  Bahawalpur: { latitude: 29.3956, longitude: 71.6836, address: 'Bahawalpur, Punjab' },
  Peshawar: { latitude: 34.0151, longitude: 71.5249, address: 'Peshawar, Khyber Pakhtunkhwa' },
  Sialkot: { latitude: 32.4945, longitude: 74.5229, address: 'Sialkot, Punjab' },
  Quetta: { latitude: 30.1798, longitude: 66.975, address: 'Quetta, Balochistan' },
  Sukkur: { latitude: 27.7244, longitude: 68.8228, address: 'Sukkur, Sindh' },
};

export const supportedRouteCities = Object.keys(cityPoints);

const toRadians = (value: number) => (value * Math.PI) / 180;

export const estimateDistanceMeters = (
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

export const getCityRouteHints = (fromLocation: string, toLocation: string) => {
  const originKey = supportedRouteCities.find(
    (city) => city.toLowerCase() === fromLocation.trim().toLowerCase()
  );
  const destinationKey = supportedRouteCities.find(
    (city) => city.toLowerCase() === toLocation.trim().toLowerCase()
  );

  if (!originKey || !destinationKey) {
    return null;
  }

  const origin = cityPoints[originKey];
  const destination = cityPoints[destinationKey];
  const distanceMeters = estimateDistanceMeters(
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude
  );

  return {
    originLatitude: origin.latitude,
    originLongitude: origin.longitude,
    destinationLatitude: destination.latitude,
    destinationLongitude: destination.longitude,
    originAddress: origin.address,
    destinationAddress: destination.address,
    distanceMeters,
    etaSeconds: Math.round(distanceMeters / 22.2),
    navigationUrl: `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}`,
  };
};
