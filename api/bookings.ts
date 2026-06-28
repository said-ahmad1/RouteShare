import { apiClient } from './client';
import type { Booking, ConversationSummary } from '../types';

type BookingEnvelope = {
  booking: Booking;
  conversation: ConversationSummary;
};

export const bookingsApi = {
  createBooking: async (payload: { rideId: string; seatsRequested?: number }): Promise<BookingEnvelope> => {
    const { data } = await apiClient.post<BookingEnvelope>('/bookings', {
      rideId: payload.rideId,
      seatsRequested: payload.seatsRequested ?? 1,
    });

    return data;
  },
};
