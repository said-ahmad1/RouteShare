import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().email().toLowerCase().optional(),
    photoUri: z.string().trim().url().nullable().optional(),
  }),
});

export const pushTokenSchema = z.object({
  body: z.object({
    token: z.string().trim().min(10).max(512),
    platform: z.enum(['ios', 'android', 'web', 'unknown']).default('unknown'),
    deviceId: z.string().trim().max(160).optional(),
  }),
});
