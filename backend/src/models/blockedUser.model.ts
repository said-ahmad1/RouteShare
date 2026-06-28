import { model, Schema } from 'mongoose';

import { baseSchemaOptions, stringIdField } from './shared';

const blockedUserSchema = new Schema(
  {
    _id: stringIdField,
    blockerId: { type: String, ref: 'User', required: true, index: true },
    blockedId: { type: String, ref: 'User', required: true, index: true },
    reason: { type: String, trim: true, maxlength: 500 },
  },
  baseSchemaOptions
);

blockedUserSchema.index({ blockerId: 1, blockedId: 1 }, { unique: true });

export const BlockedUserModel = model('BlockedUser', blockedUserSchema);
