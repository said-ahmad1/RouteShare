import { model, Schema } from 'mongoose';

import { conversationTypes } from '../domain/types';
import { baseSchemaOptions, conversationParticipantSchema, stringIdField } from './shared';

const conversationSchema = new Schema(
  {
    _id: stringIdField,
    type: { type: String, enum: conversationTypes, default: 'DIRECT', index: true },
    threadKey: { type: String, required: true, unique: true },
    rideId: { type: String, ref: 'Ride', index: true },
    bookingId: { type: String, ref: 'Booking', index: true },
    participants: { type: [conversationParticipantSchema], default: [] },
    lastMessageAt: { type: Date, index: true },
  },
  baseSchemaOptions
);

conversationSchema.index({ updatedAt: -1 });
conversationSchema.index({ 'participants.userId': 1 });

export const ConversationModel = model('Conversation', conversationSchema);
