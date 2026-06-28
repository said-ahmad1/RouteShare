import { apiClient } from './client';
import type { CreateRideInput, PaginatedRides, RidePost, SearchFilters } from '../types';

type RideEnvelope = {
  ride: RidePost;
};

type RideListEnvelope = {
  items: RidePost[];
  hasMore: boolean;
};

const toRideList = (data: RideListEnvelope): PaginatedRides => ({
  items: data.items,
  hasMore: data.hasMore,
});

const toRideSearchParams = (filters: SearchFilters) => ({
  from: filters.fromLocation.trim() || undefined,
  to: filters.toLocation.trim() || undefined,
  date: filters.date ? filters.date.toISOString() : undefined,
});

const toCreateRideBody = (payload: CreateRideInput) => ({
  originLatitude: payload.originLatitude,
  originLongitude: payload.originLongitude,
  destinationLatitude: payload.destinationLatitude,
  destinationLongitude: payload.destinationLongitude,
  originAddress: payload.originAddress,
  destinationAddress: payload.destinationAddress,
  departureAt: payload.departureAt.toISOString(),
  seatsAvailable: payload.seatsAvailable,
  hasBootSpace: payload.hasBootSpace,
  priceCents: typeof payload.price === 'number' ? Math.round(payload.price) : undefined,
  notes: payload.notes,
});

export const ridesApi = {
  getFeed: async (page = 1, pageSize = 20): Promise<PaginatedRides> => {
    const { data } = await apiClient.get<RideListEnvelope>('/rides', {
      params: { page, pageSize },
    });
    return toRideList(data);
  },

  search: async (filters: SearchFilters): Promise<RidePost[]> => {
    const { data } = await apiClient.get<RideListEnvelope>('/rides/search', {
      params: toRideSearchParams(filters),
    });
    return data.items;
  },

  createRide: async (_userId: string, payload: CreateRideInput) => {
    const { data } = await apiClient.post<RideEnvelope>('/rides', toCreateRideBody(payload));
    return data.ride;
  },

  getById: async (rideId: string) => {
    const { data } = await apiClient.get<RideEnvelope>(`/rides/${rideId}`);
    return data.ride;
  },

  getMyRides: async (_userId: string) => {
    const { data } = await apiClient.get<RideListEnvelope>('/rides/mine');
    return data.items;
  },

  deleteRide: async (rideId: string) => {
    await apiClient.delete(`/rides/${rideId}`);
  },
};
