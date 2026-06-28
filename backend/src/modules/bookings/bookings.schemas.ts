import { z } from 'zod';

export const createBookingSchema = z.object({
  body: z.object({
    rideId: z.string().uuid(),
    seatsRequested: z.coerce.number().int().min(1).max(8).default(1),
  }),
});
