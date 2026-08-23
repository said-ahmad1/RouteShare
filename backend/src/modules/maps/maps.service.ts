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

type NominatimPlace = {
  place_id: number | string;
  osm_type?: string;
  osm_id?: number | string;
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
  address?: Record<string, string | undefined>;
};

const mapsUserAgent = 'Routeshare/1.0 local-development';

const toPakistanQuery = (query: string) =>
  /\bpakistan\b/i.test(query) ? query : `${query}, Pakistan`;

const toSuggestionTitle = (place: NominatimPlace) =>
  place.name ||
  place.address?.road ||
  place.address?.suburb ||
  place.address?.town ||
  place.address?.city ||
  place.address?.village ||
  place.display_name.split(',')[0]?.trim() ||
  place.display_name;

const toSuggestionSubtitle = (place: NominatimPlace) => {
  const parts = [
    place.address?.suburb,
    place.address?.town,
    place.address?.city,
    place.address?.district,
    place.address?.state,
    place.address?.country,
  ].filter(Boolean);

  return parts.length ? [...new Set(parts)].join(' | ') : undefined;
};

const osmSearch = async (query: string, limit: number): Promise<NominatimPlace[]> => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return [];
  }

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('q', toPakistanQuery(trimmedQuery));
  url.searchParams.set('countrycodes', 'pk');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('dedupe', '1');
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('accept-language', 'en');

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': mapsUserAgent,
    },
  });
  const data = (await response.json()) as NominatimPlace[] | { error?: string };

  if (!response.ok || !Array.isArray(data)) {
    throw new AppError(
      422,
      Array.isArray(data) ? 'Location lookup is unavailable.' : data.error ?? 'Location lookup is unavailable.',
      'LOCATION_LOOKUP_FAILED'
    );
  }

  return data;
};

const osmResolveLocation = async (query: string): Promise<GeocodedLocation> => {
  const [firstResult] = await osmSearch(query, 1);

  if (!firstResult) {
    throw new AppError(422, 'Location could not be resolved. Try a nearby landmark or city name.', 'LOCATION_RESOLVE_FAILED');
  }

  const latitude = Number(firstResult.lat);
  const longitude = Number(firstResult.lon);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new AppError(422, 'Location coordinates are unavailable.', 'LOCATION_RESOLVE_FAILED');
  }

  return {
    latitude,
    longitude,
    address: firstResult.display_name,
    placeId: `osm:${firstResult.osm_type ?? 'place'}:${firstResult.osm_id ?? firstResult.place_id}`,
  };
};

const osmSuggestions = async (query: string, limit: number): Promise<LocationSuggestion[]> => {
  const places = await osmSearch(query, limit);

  return places.map((place) => {
    const latitude = Number(place.lat);
    const longitude = Number(place.lon);

    return {
      id: `osm:${place.osm_type ?? 'place'}:${place.osm_id ?? place.place_id}`,
      title: toSuggestionTitle(place),
      subtitle: toSuggestionSubtitle(place),
      description: place.display_name,
      placeId: `osm:${place.osm_type ?? 'place'}:${place.osm_id ?? place.place_id}`,
      latitude: Number.isFinite(latitude) ? latitude : undefined,
      longitude: Number.isFinite(longitude) ? longitude : undefined,
    };
  });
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

const hasGoogleMaps = Boolean(env.GOOGLE_MAPS_API_KEY);
const hasMapbox = Boolean(env.MAPBOX_ACCESS_TOKEN);

const geocode = (address: string) => {
  if (env.MAP_PROVIDER === 'mapbox' && hasMapbox) {
    return mapboxResolveLocation(address);
  }

  if (env.MAP_PROVIDER === 'google' && hasGoogleMaps) {
    return googleResolveLocation(address);
  }

  if (hasGoogleMaps) {
    return googleResolveLocation(address);
  }

  if (hasMapbox) {
    return mapboxResolveLocation(address);
  }

  return osmResolveLocation(address);
};

export const mapsService = {
  suggestLocations: async (query: string, limit = 6) => {
    if (env.MAP_PROVIDER === 'mapbox' && hasMapbox) {
      return mapboxSuggestions(query, limit);
    }

    if (env.MAP_PROVIDER === 'google' && hasGoogleMaps) {
      return googleSuggestions(query, limit);
    }

    return osmSuggestions(query, limit);
  },

  resolveLocation: async (query: string, placeId?: string) => {
    if (env.MAP_PROVIDER === 'mapbox' && hasMapbox) {
      return mapboxResolveLocation(query);
    }

    if (env.MAP_PROVIDER === 'google' && hasGoogleMaps) {
      return googleResolveLocation(query, placeId);
    }

    return osmResolveLocation(query);
  },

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
