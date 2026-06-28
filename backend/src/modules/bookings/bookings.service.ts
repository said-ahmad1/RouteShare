import { AppError, forbidden, notFound } from '../../utils/errors';
import { bookingsRepository } from './bookings.repository';

const bookingAlreadyExists = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  (error as { code?: number }).code === 11000;

const assertBookableRide = (ride: any, riderId: string, seatsRequested: number) => {
  if (!ride) {
    throw notFound('Ride not found.');
  }

  if (String(ride.driverId?._id ?? ride.driverId) === riderId) {
    throw forbidden('You cannot book your own ride.');
  }

  if (ride.status !== 'PUBLISHED') {
    throw new AppError(409, 'This ride is no longer accepting bookings.', 'RIDE_NOT_BOOKABLE');
  }

  if (ride.departureAt <= new Date()) {
    throw new AppError(409, 'This ride has already departed.', 'RIDE_ALREADY_DEPARTED');
  }

  if (ride.seatsAvailable < seatsRequested) {
    throw new AppError(409, 'Not enough seats are available for this ride.', 'NOT_ENOUGH_SEATS');
  }
};

export const bookingsService = {
  create: async (riderId: string, rideId: string, seatsRequested: number) => {
    const ride = await bookingsRepository.findRideById(rideId);
    assertBookableRide(ride, riderId, seatsRequested);

    const reservedRide = await bookingsRepository.reserveSeats(rideId, riderId, seatsRequested);
    if (!reservedRide) {
      const latestRide = await bookingsRepository.findRideById(rideId);
      assertBookableRide(latestRide, riderId, seatsRequested);
      throw new AppError(409, 'Unable to reserve seats for this ride.', 'SEAT_RESERVATION_FAILED');
    }

    try {
      return await bookingsRepository.create(riderId, rideId, seatsRequested);
    } catch (error) {
      await bookingsRepository.releaseSeats(rideId, seatsRequested);

      if (bookingAlreadyExists(error)) {
        throw new AppError(409, 'You have already requested this ride.', 'BOOKING_ALREADY_EXISTS');
      }

      throw error;
    }
  },
};
