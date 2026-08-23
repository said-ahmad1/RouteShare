import { describe, expect, it } from 'vitest';

import { forgotPasswordSchema, resetPasswordSchema } from './auth.schemas';

describe('password reset schemas', () => {
  it('accepts a valid reset request email', () => {
    const result = forgotPasswordSchema.safeParse({
      body: {
        email: 'sana@routeshare.app',
      },
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid reset request emails', () => {
    const result = forgotPasswordSchema.safeParse({
      body: {
        email: 'not-an-email',
      },
    });

    expect(result.success).toBe(false);
  });

  it('accepts a valid reset token and matching password', () => {
    const result = resetPasswordSchema.safeParse({
      body: {
        token: 'a'.repeat(43),
        password: 'newpassword123',
        confirmPassword: 'newpassword123',
      },
    });

    expect(result.success).toBe(true);
  });

  it('rejects password mismatches', () => {
    const result = resetPasswordSchema.safeParse({
      body: {
        token: 'a'.repeat(43),
        password: 'newpassword123',
        confirmPassword: 'different123',
      },
    });

    expect(result.success).toBe(false);
  });
});
