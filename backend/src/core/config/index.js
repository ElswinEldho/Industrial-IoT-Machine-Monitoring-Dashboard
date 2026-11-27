/**
 * Centralized Application Environment Configuration
 * Validates and exposes a frozen configuration object.
 * Modules MUST import this module and NEVER access process.env directly.
 */

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  API_PREFIX: z.string().default('/api'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  MACHINES_DATA_FILE: z.string().default('./data/machines.json'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.format());
  process.exit(1);
}

export const config = Object.freeze(parsed.data);
export default config;
