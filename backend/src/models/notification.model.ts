import { model, Schema } from 'mongoose';

import { notificationTypes } from '../domain/types';
import { baseSchemaOptions, stringIdField } from './shared';

const notificationSchema = new Schema(
  {
    _id: stringIdField,
    userId: { type: String, ref: 'User', required: true, index: true },
    actorId: { type: String, ref: 'User', index: true },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    type: { type: String, enum: notificationTypes, default: 'SYSTEM', index: true },
    data: { type: Schema.Types.Mixed },
    isRead: { type: Boolean, default: false, index: true },
  },
  baseSchemaOptions
);

notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

export const NotificationModel = model('Notification', notificationSchema);
