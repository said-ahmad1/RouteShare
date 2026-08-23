import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const localMongoUri = 'mongodb://127.0.0.1:27017/routeshare';
const localClientOrigins = 'http://localhost:8082,http://localhost:8081';

const booleanFromEnv = (defaultValue: boolean) =>
  z.preprocess((value) => {
    if (value === undefined || value === '') {
      return defaultValue;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (['true', '1', 'yes', 'on'].includes(normalized)) {
        return true;
      }

      if (['false', '0', 'no', 'off'].includes(normalized)) {
        return false;
      }
    }

    return value;
  }, z.boolean());

const envInput = {
  ...process.env,
  ...(isProduction
    ? {}
    : {
        JWT_ACCESS_SECRET:
          process.env.JWT_ACCESS_SECRET ??
          'routeshare-dev-access-secret-routeshare-dev-access-secret',
        JWT_REFRESH_SECRET:
          process.env.JWT_REFRESH_SECRET ??
          'routeshare-dev-refresh-secret-routeshare-dev-refresh-secret',
      }),
};

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z.string().min(1).default(localMongoUri),
  AUTO_START_LOCAL_MONGO: booleanFromEnv(!isProduction),
  MONGOD_PATH: z.string().optional(),
  LOCAL_MONGO_DB_PATH: z.string().default('../.mongo/data'),
  LOCAL_MONGO_LOG_PATH: z.string().default('../.mongo/logs/mongod.log'),
  CLIENT_ORIGIN: z.string().default(localClientOrigins),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_DAYS: z.coerce.number().default(30),
  COOKIE_DOMAIN: z.string().optional(),
  COOKIE_SECURE: booleanFromEnv(false),
  EXPOSE_API_DOCS: booleanFromEnv(!isProduction),
  LOG_LEVEL: z.string().default('info'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().default(200),
  MAP_PROVIDER: z.enum(['google', 'mapbox']).default('google'),
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  MAPBOX_ACCESS_TOKEN: z.string().optional(),
  UPLOAD_STORAGE: z.enum(['local', 'cloudinary']).default(isProduction ? 'cloudinary' : 'local'),
  UPLOAD_MAX_FILE_BYTES: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  LOCAL_UPLOAD_DIR: z.string().default('uploads'),
  API_PUBLIC_URL: z.string().url().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  EXPO_ACCESS_TOKEN: z.string().optional(),
  PASSWORD_RESET_URL: z.string().url().default('routeshare://reset-password'),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().positive().default(30),
  EMAIL_FROM: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: booleanFromEnv(false),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
});

const parsedEnv = envSchema.parse(envInput);

if (isProduction) {
  const productionErrors: string[] = [];

  if (parsedEnv.MONGODB_URI === localMongoUri || /localhost|127\.0\.0\.1/.test(parsedEnv.MONGODB_URI)) {
    productionErrors.push('MONGODB_URI must point to a production database.');
  }

  if (
    parsedEnv.CLIENT_ORIGIN === localClientOrigins ||
    parsedEnv.CLIENT_ORIGIN.split(',').some((origin) => /localhost|127\.0\.0\.1/.test(origin))
  ) {
    productionErrors.push('CLIENT_ORIGIN must list the deployed frontend origin(s).');
  }

  if (parsedEnv.MAP_PROVIDER === 'google' && !parsedEnv.GOOGLE_MAPS_API_KEY) {
    productionErrors.push('GOOGLE_MAPS_API_KEY is required when MAP_PROVIDER=google.');
  }

  if (parsedEnv.MAP_PROVIDER === 'mapbox' && !parsedEnv.MAPBOX_ACCESS_TOKEN) {
    productionErrors.push('MAPBOX_ACCESS_TOKEN is required when MAP_PROVIDER=mapbox.');
  }

  if (parsedEnv.UPLOAD_STORAGE === 'local') {
    productionErrors.push('UPLOAD_STORAGE=local is not supported in production.');
  }

  if (
    parsedEnv.UPLOAD_STORAGE === 'cloudinary' &&
    (!parsedEnv.CLOUDINARY_CLOUD_NAME || !parsedEnv.CLOUDINARY_API_KEY || !parsedEnv.CLOUDINARY_API_SECRET)
  ) {
    productionErrors.push('Cloudinary credentials are required when UPLOAD_STORAGE=cloudinary.');
  }

  if (productionErrors.length) {
    throw new Error(`Invalid production configuration:\n- ${productionErrors.join('\n- ')}`);
  }
}

export const env = parsedEnv;
export { isProduction };
