import { apiClient } from './client';
import type { LocationSuggestion, ResolvedLocation, RouteHints } from '../types';

type RouteHintsEnvelope = {
  route: RouteHints;
};

type LocationSuggestionsEnvelope = {
  suggestions: LocationSuggestion[];
};

type ResolvedLocationEnvelope = {
  location: ResolvedLocation;
};

export const mapsApi = {
  suggestLocations: async (query: string, limit = 6): Promise<LocationSuggestion[]> => {
    const { data } = await apiClient.get<LocationSuggestionsEnvelope>('/maps/suggestions', {
      params: { query, limit },
    });

    return data.suggestions;
  },

  resolveLocation: async (payload: { query?: string; placeId?: string }): Promise<ResolvedLocation> => {
    const { data } = await apiClient.post<ResolvedLocationEnvelope>('/maps/resolve', payload);
    return data.location;
  },

  routeHints: async (from: string, to: string): Promise<RouteHints> => {
    const { data } = await apiClient.post<RouteHintsEnvelope>('/maps/route-hints', {
      from,
      to,
    });

    return data.route;
  },
};
