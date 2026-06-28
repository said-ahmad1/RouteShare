import { model, Schema } from 'mongoose';

import { reportStatuses } from '../domain/types';
import { baseSchemaOptions, stringIdField } from './shared';

const reportSchema = new Schema(
  {
    _id: stringIdField,
    reporterId: { type: String, ref: 'User', required: true },
    reportedUserId: { type: String, ref: 'User', required: true },
    rideId: { type: String, ref: 'Ride', index: true },
    messageId: { type: String, ref: 'Message', index: true },
    reason: { type: String, required: true, trim: true, maxlength: 120 },
    details: { type: String, trim: true, maxlength: 1500 },
    status: { type: String, enum: reportStatuses, default: 'OPEN', index: true },
  },
  baseSchemaOptions
);

export const ReportModel = model('Report', reportSchema);
