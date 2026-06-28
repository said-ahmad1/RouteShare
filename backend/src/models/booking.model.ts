import { model, Schema } from 'mongoose';

import { bookingStatuses } from '../domain/types';
import { baseSchemaOptions, stringIdField } from './shared';

const bookingSchema = new Schema(
  {
    _id: stringIdField,
    rideId: { type: String, ref: 'Ride', required: true, index: true },
    riderId: { type: String, ref: 'User', required: true, index: true },
    seatsRequested: { type: Number, required: true, default: 1, min: 1, max: 8 },
    status: { type: String, enum: bookingStatuses, default: 'REQUESTED', index: true },
  },
  baseSchemaOptions
);

bookingSchema.index({ rideId: 1, riderId: 1 }, { unique: true });

export const BookingModel = model('Booking', bookingSchema);
