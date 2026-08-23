import type { Role } from '../../domain/types';
import { forbidden, notFound } from '../../utils/errors';
import { distanceMeters, etaSeconds } from '../../utils/routeMetrics';
import { serializeDocument } from '../../utils/serialize';
import { toPublicUser } from '../../utils/users';
import { ridesRepository } from './rides.repository';

type ListFilters = {
  from?: string;
  to?: string;
  date?: string;
  page: number;
  pageSize: number;
};

type CreateRideInput = {
  originLatitude: number;
  originLongitude: number;
  destinationLatitude: number;
  destinationLongitude: number;
  originAddress: string;
  destinationAddress: string;
  departureAt: string;
  seatsAvailable: number;
  hasBootSpace: boolean;
  priceCents?: number;
  notes?: string;
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const shortLocationLabel = (address: string) => address.split(',')[0]?.trim() || address;

const mapNavigationUrl = (ride: {
  originLatitude: number;
  originLongitude: number;
  destinationLatitude: number;
  destinationLongitude: number;
}) =>
  `https://www.google.com/maps/dir/?api=1&origin=${ride.originLatitude},${ride.originLongitude}&destination=${ride.destinationLatitude},${ride.destinationLongitude}`;

const toRideResponse = (ride: any) => {
  const plain = serializeDocument<any>(ride);
  const author = toPublicUser(plain.driverId) ?? null;
  if (!author) {
    return null;
  }

  const fromLocation = plain.fromLocation ?? shortLocationLabel(plain.originAddress);
  const toLocation = plain.toLocation ?? shortLocationLabel(plain.destinationAddress);

  return {
    id: plain.id,
    author,
    fromLocation,
    toLocation,
    originLatitude: plain.originLatitude,
    originLongitude: plain.originLongitude,
    destinationLatitude: plain.destinationLatitude,
    destinationLongitude: plain.destinationLongitude,
    originAddress: plain.originAddress,
    destinationAddress: plain.destinationAddress,
    distanceMeters: plain.distanceMeters ?? null,
    etaSeconds: plain.etaSeconds ?? null,
    navigationUrl: plain.navigationUrl ?? mapNavigationUrl(plain),
    departureAt: plain.departureAt instanceof Date ? plain.departureAt.toISOString() : plain.departureAt,
    seatsAvailable: plain.seatsAvailable,
    hasBootSpace: plain.hasBootSpace,
    price: plain.priceCents ?? null,
    priceCents: plain.priceCents ?? null,
    notes: plain.notes ?? undefined,
    postedAt: plain.createdAt instanceof Date ? plain.createdAt.toISOString() : plain.createdAt,
    createdAt: plain.createdAt instanceof Date ? plain.createdAt.toISOString() : plain.createdAt,
    updatedAt: plain.updatedAt instanceof Date ? plain.updatedAt.toISOString() : plain.updatedAt,
  };
};

export const ridesService = {
  list: async (filters: ListFilters) => {
    const where: Record<string, unknown> = {
      status: 'PUBLISHED',
    };

    if (filters.from) {
      where.originAddress = {
        $regex: escapeRegExp(filters.from),
        $options: 'i',
      };
    }

    if (filters.to) {
      where.destinationAddress = {
        $regex: escapeRegExp(filters.to),
        $options: 'i',
      };
    }

    if (filters.date) {
      const day = new Date(filters.date);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);
      where.departureAt = {
        $gte: day,
        $lt: nextDay,
      };
    }

    const skip = (filters.page - 1) * filters.pageSize;
    const [items, total] = await Promise.all([
      ridesRepository.list(where, skip, filters.pageSize),
      ridesRepository.count(where),
    ]);

    const mappedItems = items.map(toRideResponse).filter((ride) => ride !== null);

    return {
      items: mappedItems,
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      hasMore: skip + items.length < total,
    };
  },

  listMine: async (userId: string) => {
    const where: Record<string, unknown> = {
      status: 'PUBLISHED',
      driverId: userId,
    };

    const items = await ridesRepository.list(where, 0, 100);
    return items.map(toRideResponse).filter((ride) => ride !== null);
  },

  getById: async (id: string) => {
    const ride = await ridesRepository.findById(id);
    const rideStatus = String((ride as any)?.status);
    if (!ride || rideStatus !== 'PUBLISHED') {
      throw notFound('Ride not found.');
    }

    const response = toRideResponse(ride);
    if (!response) {
      throw notFound('Ride not found.');
    }

    return response;
  },

  create: async (_driverId: string, payload: CreateRideInput) => {
    const meters = distanceMeters(
      payload.originLatitude,
      payload.originLongitude,
      payload.destinationLatitude,
      payload.destinationLongitude
    );

    const ride = await ridesRepository.create({
      driverId: _driverId,
      fromLocation: shortLocationLabel(payload.originAddress),
      toLocation: shortLocationLabel(payload.destinationAddress),
      originLatitude: payload.originLatitude,
      originLongitude: payload.originLongitude,
      destinationLatitude: payload.destinationLatitude,
      destinationLongitude: payload.destinationLongitude,
      originAddress: payload.originAddress,
      destinationAddress: payload.destinationAddress,
      departureAt: new Date(payload.departureAt),
      seatsAvailable: payload.seatsAvailable,
      hasBootSpace: payload.hasBootSpace,
      priceCents: payload.priceCents,
      notes: payload.notes,
      distanceMeters: meters,
      etaSeconds: etaSeconds(meters),
      status: 'PUBLISHED',
    });

    const response = toRideResponse(ride);
    if (!response) {
      throw notFound('Ride not found.');
    }

    return response;
  },

  delete: async (rideId: string, userId: string, userRole: Role) => {
    const ride = await ridesRepository.findById(rideId);
    const rideStatus = String((ride as any)?.status);
    if (!ride || rideStatus !== 'PUBLISHED') {
      throw notFound('Ride not found.');
    }

    const driverId = String((ride as any).driverId?._id ?? (ride as any).driverId);
    if (driverId !== userId && userRole !== 'ADMIN') {
      throw forbidden('You are not allowed to delete this ride.');
    }

    const cancelledRide = await ridesRepository.cancelRide(rideId);
    if (!cancelledRide) {
      throw notFound('Ride not found.');
    }

    return toRideResponse(cancelledRide);
  },
};
