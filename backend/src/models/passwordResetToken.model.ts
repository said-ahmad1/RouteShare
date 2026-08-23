import { model, Schema } from 'mongoose';

import { baseSchemaOptions, stringIdField } from './shared';

const passwordResetTokenSchema = new Schema(
  {
    _id: stringIdField,
    userId: { type: String, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    userAgent: { type: String },
    ipAddress: { type: String },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    usedAt: { type: Date },
  },
  baseSchemaOptions
);

export const PasswordResetTokenModel = model('PasswordResetToken', passwordResetTokenSchema);
