import nodemailer from 'nodemailer';

import { env, isProduction } from '../config/env';
import { logger } from '../lib/logger';

const smtpConfigured = Boolean(env.SMTP_HOST && env.EMAIL_FROM);

const transporter = () =>
  nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? {
            user: env.SMTP_USER,
            pass: env.SMTP_PASS,
          }
        : undefined,
  });

export const passwordResetDelivery = {
  send: async (payload: { to: string; fullName: string; resetUrl: string; expiresInMinutes: number }) => {
    if (!smtpConfigured) {
      const message = 'Password reset email delivery is not configured.';
      if (isProduction) {
        logger.error({ to: payload.to }, message);
      } else {
        logger.info({ to: payload.to, resetUrl: payload.resetUrl }, 'Development password reset link');
      }
      return;
    }

    await transporter().sendMail({
      from: env.EMAIL_FROM,
      to: payload.to,
      subject: 'Reset your Routeshare password',
      text: [
        `Hi ${payload.fullName},`,
        '',
        `Use this link to reset your Routeshare password: ${payload.resetUrl}`,
        '',
        `This link expires in ${payload.expiresInMinutes} minutes.`,
        'If you did not request a password reset, you can ignore this message.',
      ].join('\n'),
    });
  },
};
