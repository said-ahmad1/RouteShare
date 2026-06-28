import { z } from 'zod';

export const locationSuggestionsSchema = z.object({
  query: z.object({
    query: z.string().trim().min(2).max(240),
    limit: z.coerce.number().int().min(1).max(10).default(6),
  }),
});

export const resolveLocationSchema = z.object({
  body: z
    .object({
      query: z.string().trim().min(2).max(240).optional(),
      placeId: z.string().trim().min(1).max(240).optional(),
    })
    .refine((value) => Boolean(value.query || value.placeId), {
      message: 'Either a query or a placeId is required.',
    }),
});

export const routeHintsSchema = z.object({
  body: z.object({
    from: z.string().trim().min(2).max(240),
    to: z.string().trim().min(2).max(240),
  }),
});
