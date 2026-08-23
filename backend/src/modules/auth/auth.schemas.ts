import { z } from 'zod';

export const registerSchema = z.object({
  body: z
    .object({
      fullName: z.string().trim().min(2).max(120),
      email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
      password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
      confirmPassword: z.string().min(8, 'Confirm password must be at least 8 characters.').max(128),
      photoUri: z.string().trim().url().optional(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match.',
      path: ['confirmPassword'],
    }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      token: z.string().trim().min(32).max(256),
      password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
      confirmPassword: z.string().min(8, 'Confirm password must be at least 8 characters.').max(128),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match.',
      path: ['confirmPassword'],
    }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>['body'];
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>['body'];
