import { Schema, type SchemaOptions } from 'mongoose';

import { createId } from '../utils/ids';

export const stringIdField = {
  type: String,
  default: createId,
};

const transformDocument = (_doc: unknown, ret: Record<string, unknown>) => {
  ret.id = ret._id;
  delete ret._id;
  delete ret.__v;
  return ret;
};

export const baseSchemaOptions: SchemaOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: transformDocument,
  },
  toObject: {
    virtuals: true,
    transform: transformDocument,
  },
};

export const attachmentSchema = new Schema(
  {
    id: { type: String, default: createId },
    url: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    mimeType: { type: String, required: true, trim: true, maxlength: 120 },
    size: { type: Number, min: 0, max: 25 * 1024 * 1024 },
  },
  { _id: false }
);

export const receiptSchema = new Schema(
  {
    userId: { type: String, ref: 'User', required: true },
    deliveredAt: { type: Date },
    readAt: { type: Date },
  },
  { _id: false }
);

export const conversationParticipantSchema = new Schema(
  {
    userId: { type: String, ref: 'User', required: true },
    lastReadAt: { type: Date },
    lastReadMessageId: { type: String, ref: 'Message' },
    isArchived: { type: Boolean, default: false },
  },
  { _id: false }
);
