import { model, Schema } from 'mongoose';

import { rideStatuses } from '../domain/types';
import { baseSchemaOptions, stringIdField } from './shared';

const rideSchema = new Schema(
  {
    _id: stringIdField,
    driverId: { type: String, ref: 'User', required: true, index: true },
    fromLocation: { type: String, trim: true },
    toLocation: { type: String, trim: true },
    originLatitude: { type: Number, required: true },
    originLongitude: { type: Number, required: true },
    destinationLatitude: { type: Number, required: true },
    destinationLongitude: { type: Number, required: true },
    originAddress: { type: String, required: true, trim: true },
    destinationAddress: { type: String, required: true, trim: true },
    departureAt: { type: Date, required: true, index: true },
    seatsAvailable: { type: Number, required: true, min: 1, max: 8 },
    hasBootSpace: { type: Boolean, default: false },
    priceCents: { type: Number, min: 0 },
    notes: { type: String, trim: true, maxlength: 1000 },
    status: { type: String, enum: rideStatuses, default: 'PUBLISHED', index: true },
    distanceMeters: { type: Number },
    etaSeconds: { type: Number },
  },
  baseSchemaOptions
);

rideSchema.index({ originLatitude: 1, originLongitude: 1 });
rideSchema.index({ destinationLatitude: 1, destinationLongitude: 1 });

export const RideModel = model('Ride', rideSchema);
