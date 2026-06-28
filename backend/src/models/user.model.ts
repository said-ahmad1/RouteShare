import { model, Schema } from 'mongoose';

import { accountStatuses, roles } from '../domain/types';
import { baseSchemaOptions, stringIdField } from './shared';

const userSchema = new Schema(
  {
    _id: stringIdField,
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    photoUri: { type: String, trim: true },
    pushTokens: {
      type: [
        {
          token: { type: String, required: true, trim: true },
          platform: { type: String, enum: ['ios', 'android', 'web', 'unknown'], default: 'unknown' },
          deviceId: { type: String, trim: true },
          updatedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
      select: false,
    },
    role: { type: String, enum: roles, default: 'USER', index: true },
    status: { type: String, enum: accountStatuses, default: 'ACTIVE', index: true },
  },
  baseSchemaOptions
);

export const UserModel = model('User', userSchema);
