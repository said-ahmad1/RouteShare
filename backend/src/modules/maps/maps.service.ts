import { env } from '../../config/env';
import { AppError } from '../../utils/errors';
import { distanceMeters, etaSeconds } from '../../utils/routeMetrics';

type GeocodedLocation = {
  latitude: number;
  longitude: number;
  address: string;
  placeId?: string;
};

type LocationSuggestion = {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  placeId?: string;
  latitude?: number;
  longitude?: number;
};

const googleGeocode = async (address: string): Promise<GeocodedLocation> => {
  if (!env.GOOGLE_MAPS_API_KEY) {
    throw new AppError(503, 'Google Maps is not configured.', 'MAPS_NOT_CONFIGURED');
  }

  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('key', env.GOOGLE_MAPS_API_KEY);
  url.searchParams.set('components', 'country:pk');
  url.searchParams.set('language', 'en');

  const response = await fetch(url);
  const data = (await response.json()) as {
    status?: string;
    error_message?: string;
    results?: {
      formatted_address: string;
      geometry: {
        location: {
          lat: number;
          lng: number;
        };
      };
    }[];
  };

  const firstResult = data.results?.[0];
  if (!response.ok || data.status !== 'OK' || !firstResult) {
    throw new AppError(422, data.error_message ?? 'Address could not be geocoded.', 'GEOCODING_FAILED');
  }

  return {
    latitude: firstResult.geometry.location.lat,
    longitude: firstResult.geometry.location.lng,
    address: firstResult.formatted_address,
  };
};

const googleSuggestions = async (query: string, limit: number): Promise<LocationSuggestion[]> => {
  if (!env.GOOGLE_MAPS_API_KEY) {
    throw new AppError(503, 'Google Maps is not configured.', 'MAPS_NOT_CONFIGURED');
  }

  const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json');
  url.searchParams.set('input', query);
  url.searchParams.set('key', env.GOOGLE_MAPS_API_KEY);
  url.searchParams.set('components', 'country:pk');
  url.searchParams.set('language', 'en');

  const response = await fetch(url);
  const data = (await response.json()) as {
    status?: string;
    error_message?: string;
    predictions?: {
      description: string;
      place_id: string;
      structured_formatting?: {
        main_text?: string;
        secondary_text?: string;
      };
    }[];
  };

  if (!response.ok || (data.status && !['OK', 'ZERO_RESULTS'].includes(data.status))) {
    throw new AppError(422, data.error_message ?? 'Location suggestions are unavailable.', 'LOCATION_SUGGESTIONS_FAILED');
  }

  return (data.predictions ?? []).slice(0, limit).map((prediction) => ({
    id: prediction.place_id,
    title: prediction.structured_formatting?.main_text ?? prediction.description,
    subtitle: prediction.structured_formatting?.secondary_text,
    description: prediction.description,
    placeId: prediction.place_id,
  }));
};

const googleResolveLocation = async (query: string, placeId?: string): Promise<GeocodedLocation> => {
  if (!env.GOOGLE_MAPS_API_KEY) {
    throw new AppError(503, 'Google Maps is not configured.', 'MAPS_NOT_CONFIGURED');
  }

  if (placeId) {
    const detailsUrl = new URL('https://maps.googleapis.com/maps/api/place/details/json');
    detailsUrl.searchParams.set('place_id', placeId);
    detailsUrl.searchParams.set('fields', 'geometry,formatted_address,name,place_id');
    detailsUrl.searchParams.set('key', env.GOOGLE_MAPS_API_KEY);

    const response = await fetch(detailsUrl);
    const data = (await response.json()) as {
      status?: string;
      error_message?: string;
      result?: {
        formatted_address?: string;
        name?: string;
        place_id?: string;
        geometry?: {
          location?: {
            lat?: number;
            lng?: number;
          };
        };
      };
    };

    const result = data.result;
    const location = result?.geometry?.location;
    if (!response.ok || data.status !== 'OK' || !result || !location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
      throw new AppError(422, data.error_message ?? 'Location could not be resolved.', 'LOCATION_RESOLVE_FAILED');
    }

    return {
      latitude: location.lat,
      longitude: location.lng,
      address: result.formatted_address ?? result.name ?? query,
      placeId: result.place_id ?? placeId,
    };
  }

  return googleGeocode(query);
};

const mapboxGeocode = async (address: string): Promise<GeocodedLocation> => {
  if (!env.MAPBOX_ACCESS_TOKEN) {
    throw new AppError(503, 'Mapbox is not configured.', 'MAPS_NOT_CONFIGURED');
  }

  const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json`);
  url.searchParams.set('access_token', env.MAPBOX_ACCESS_TOKEN);
  url.searchParams.set('limit', '1');
  url.searchParams.set('country', 'pk');
  url.searchParams.set('language', 'en');

  const response = await fetch(url);
  const data = (await response.json()) as {
    message?: string;
    features?: {
      place_name: string;
      center: [number, number];
    }[];
  };

  const firstResult = data.features?.[0];
  if (!response.ok || !firstResult) {
    throw new AppError(422, data.message ?? 'Address could not be geocoded.', 'GEOCODING_FAILED');
  }

  return {
    latitude: firstResult.center[1],
    longitude: firstResult.center[0],
    address: firstResult.place_name,
  };
};

const mapboxSuggestions = async (query: string, limit: number): Promise<LocationSuggestion[]> => {
  if (!env.MAPBOX_ACCESS_TOKEN) {
    throw new AppError(503, 'Mapbox is not configured.', 'MAPS_NOT_CONFIGURED');
  }

  const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`);
  url.searchParams.set('access_token', env.MAPBOX_ACCESS_TOKEN);
  url.searchParams.set('autocomplete', 'true');
  url.searchParams.set('country', 'pk');
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('language', 'en');

  const response = await fetch(url);
  const data = (await response.json()) as {
    message?: string;
    features?: {
      id: string;
      place_name: string;
      text?: string;
      center?: [number, number];
      context?: { text?: string }[];
    }[];
  };

  if (!response.ok) {
    throw new AppError(422, data.message ?? 'Location suggestions are unavailable.', 'LOCATION_SUGGESTIONS_FAILED');
  }

  return (data.features ?? []).map((feature) => ({
    id: feature.id,
    title: feature.text ?? feature.place_name,
    subtitle: feature.context?.map((item) => item.text).filter(Boolean).join(' | ') || undefined,
    description: feature.place_name,
    latitude: feature.center?.[1],
    longitude: feature.center?.[0],
  }));
};

const mapboxResolveLocation = async (query: string): Promise<GeocodedLocation> => {
  if (!env.MAPBOX_ACCESS_TOKEN) {
    throw new AppError(503, 'Mapbox is not configured.', 'MAPS_NOT_CONFIGURED');
  }

  const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`);
  url.searchParams.set('access_token', env.MAPBOX_ACCESS_TOKEN);
  url.searchParams.set('autocomplete', 'false');
  url.searchParams.set('country', 'pk');
  url.searchParams.set('limit', '1');
  url.searchParams.set('language', 'en');

  const response = await fetch(url);
  const data = (await response.json()) as {
    message?: string;
    features?: {
      id: string;
      place_name: string;
      center?: [number, number];
    }[];
  };

  const firstResult = data.features?.[0];
  if (!response.ok || !firstResult || !firstResult.center) {
    throw new AppError(422, data.message ?? 'Location could not be resolved.', 'LOCATION_RESOLVE_FAILED');
  }

  return {
    latitude: firstResult.center[1],
    longitude: firstResult.center[0],
    address: firstResult.place_name,
    placeId: firstResult.id,
  };
};

const geocode = (address: string) =>
  env.MAP_PROVIDER === 'mapbox' ? mapboxResolveLocation(address) : googleResolveLocation(address);

export const mapsService = {
  suggestLocations: async (query: string, limit = 6) =>
    env.MAP_PROVIDER === 'mapbox' ? mapboxSuggestions(query, limit) : googleSuggestions(query, limit),

  resolveLocation: async (query: string, placeId?: string) =>
    env.MAP_PROVIDER === 'mapbox' ? mapboxResolveLocation(query) : googleResolveLocation(query, placeId),

  routeHints: async (from: string, to: string) => {
    const [origin, destination] = await Promise.all([geocode(from), geocode(to)]);
    const meters = distanceMeters(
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
      distanceMeters: meters,
      etaSeconds: etaSeconds(meters),
      navigationUrl: `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}`,
    };
  },
};
