import { z } from 'zod';

const latitude = z.coerce.number().finite().min(-90).max(90);
const longitude = z.coerce.number().finite().min(-180).max(180);
const futureDateTime = z
  .string()
  .datetime()
  .refine((value) => new Date(value) > new Date(), {
    message: 'Departure time must be in the future.',
  });

export const listRidesSchema = z.object({
  query: z.object({
    from: z.string().trim().optional(),
    to: z.string().trim().optional(),
    date: z.string().datetime().optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  }),
});

export const rideIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const createRideSchema = z.object({
  body: z.object({
    originLatitude: latitude,
    originLongitude: longitude,
    destinationLatitude: latitude,
    destinationLongitude: longitude,
    originAddress: z.string().trim().min(2).max(240),
    destinationAddress: z.string().trim().min(2).max(240),
    departureAt: futureDateTime,
    seatsAvailable: z.coerce.number().int().min(1).max(8),
    hasBootSpace: z.boolean().default(false),
    priceCents: z.coerce.number().int().min(0).max(10_000_000).optional(),
    notes: z.string().trim().max(1000).optional(),
  }),
});
