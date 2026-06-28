import { BookingModel } from '../../models/booking.model';
import { RideModel } from '../../models/ride.model';

const bookingPopulate = [
  {
    path: 'rideId',
    populate: {
      path: 'driverId',
      select: 'email fullName photoUri role status createdAt',
    },
  },
];

export const bookingsRepository = {
  findRideById: async (rideId: string) => RideModel.findById(rideId),

  reserveSeats: async (rideId: string, riderId: string, seatsRequested: number) =>
    RideModel.findOneAndUpdate(
      {
        _id: rideId,
        driverId: {
          $ne: riderId,
        },
        status: 'PUBLISHED',
        departureAt: {
          $gt: new Date(),
        },
        seatsAvailable: {
          $gte: seatsRequested,
        },
      },
      {
        $inc: {
          seatsAvailable: -seatsRequested,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ),

  releaseSeats: async (rideId: string, seatsRequested: number) =>
    RideModel.updateOne(
      {
        _id: rideId,
      },
      {
        $inc: {
          seatsAvailable: seatsRequested,
        },
      }
    ),

  listMine: async (userId: string) =>
    BookingModel.find({
      riderId: userId,
    })
      .populate(bookingPopulate as any)
      .sort({
        createdAt: -1,
      }),

  create: async (riderId: string, rideId: string, seatsRequested: number) =>
    BookingModel.create({
      riderId,
      rideId,
      seatsRequested,
    }).then((booking) => booking.populate(bookingPopulate as any)),

  findById: async (id: string) => BookingModel.findById(id).populate(bookingPopulate as any),
};
