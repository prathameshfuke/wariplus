import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' }); // Root .env

const envSchema = z.object({
  PORT: z.string().default('4000'),
  NODE_ENV: z.string().default('development'),
  JWT_SECRET: z.string().min(1),
  SOCKET_CORS_ORIGINS: z.string().default('*'),
  DATABASE_URL: z.string().min(1),
  // Opt-in local-dev escape hatch for authenticate(): when 'true' AND
  // NODE_ENV !== 'production', requests without a valid JWT fall back to a
  // default ADMIN user instead of being rejected with 401. Must stay 'false'
  // by default; production ignores this flag entirely.
  DEV_AUTH_BYPASS: z.string().default('false')
});

export const env = envSchema.parse(process.env);
