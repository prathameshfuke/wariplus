import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' }); // Root .env

const envSchema = z.object({
  PORT: z.string().default('4000'),
  NODE_ENV: z.string().default('development'),
  JWT_SECRET: z.string().min(1),
  SOCKET_CORS_ORIGINS: z.string().default('*'),
  DATABASE_URL: z.string().min(1)
});

export const env = envSchema.parse(process.env);
