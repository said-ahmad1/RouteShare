import { model, Schema } from 'mongoose';

import { messageStatuses } from '../domain/types';
import { attachmentSchema, baseSchemaOptions, receiptSchema, stringIdField } from './shared';

const messageSchema = new Schema(
  {
    _id: stringIdField,
    conversationId: { type: String, ref: 'Conversation', required: true, index: true },
    senderId: { type: String, ref: 'User', required: true },
    receiverId: { type: String, ref: 'User', index: true },
    text: { type: String, trim: true, maxlength: 4000 },
    attachments: { type: [attachmentSchema], default: [] },
    status: { type: String, enum: messageStatuses, default: 'SENT', index: true },
    readAt: { type: Date },
    receipts: { type: [receiptSchema], default: [] },
  },
  baseSchemaOptions
);

messageSchema.index({ conversationId: 1, createdAt: -1 });

export const MessageModel = model('Message', messageSchema);
