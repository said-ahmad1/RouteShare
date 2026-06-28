import { RideModel } from '../../models/ride.model';

export const ridePopulate = {
  path: 'driverId',
  select: 'email fullName photoUri role status createdAt',
};

export const ridesRepository = {
  list: async (where: Record<string, unknown>, skip: number, take: number) =>
    RideModel.find(where)
      .populate(ridePopulate as any)
      .sort({
        departureAt: 1,
      })
      .skip(skip)
      .limit(take),

  count: (where: Record<string, unknown>) => RideModel.countDocuments(where),

  findById: async (id: string) => RideModel.findById(id).populate(ridePopulate as any),

  create: async (data: Record<string, unknown>) =>
    RideModel.create(data).then((ride) => ride.populate(ridePopulate as any)),

  cancelRide: async (id: string) =>
    RideModel.findOneAndUpdate(
      {
        _id: id,
        status: 'PUBLISHED',
      },
      {
        $set: {
          status: 'CANCELLED',
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(ridePopulate as any),
};
