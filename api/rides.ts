import type { CreateRideInput, PaginatedRides, SearchFilters } from '../types';
import { insertRide, listRides } from './mockData';

const wait = (duration = 550) => new Promise((resolve) => setTimeout(resolve, duration));

const matchesQuery = (source: string, query: string) =>
  source.toLowerCase().includes(query.trim().toLowerCase());

export const ridesApi = {
  getFeed: async (page = 1, pageSize = 4): Promise<PaginatedRides> => {
    await wait();

    const allRides = listRides();
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return {
      items: allRides.slice(start, end),
      hasMore: end < allRides.length,
    };
  },

  search: async (filters: SearchFilters) => {
    await wait(500);

    const allRides = listRides();
    return allRides.filter((ride) => {
      const matchesFrom = filters.fromLocation ? matchesQuery(ride.fromLocation, filters.fromLocation) : true;
      const matchesTo = filters.toLocation ? matchesQuery(ride.toLocation, filters.toLocation) : true;
      const matchesDate = filters.date
        ? new Date(ride.departureAt).toDateString() === filters.date.toDateString()
        : true;

      return matchesFrom && matchesTo && matchesDate;
    });
  },

  createRide: async (userId: string, payload: CreateRideInput) => {
    await wait(650);
    return insertRide(userId, payload);
  },

  getMyRides: async (userId: string) => {
    await wait(400);
    return listRides().filter((ride) => ride.author.id === userId);
  },
};
