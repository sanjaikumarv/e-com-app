import { z } from 'zod';
import { REFRESH_TOKEN_COOKIE_NAME } from '../common/constants/auth.constants';

const booleanFromEnv = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .transform((value) => value === true || value === 'true' || value === '1')
  .default(true);

const optionalBooleanFromEnv = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .transform((value) => value === true || value === 'true' || value === '1')
  .optional();

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(4001),
  AUTH_SERVICE_HOST: z.string().min(1).default('127.0.0.1'),
  AUTH_SERVICE_TCP_PORT: z.coerce.number().int().positive().default(4101),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  PASSWORD_RESET_EXPIRES_IN: z.string().default('30m'),

  // Refresh token cookie configuration
  REFRESH_TOKEN_COOKIE_NAME: z.string().min(1).default(REFRESH_TOKEN_COOKIE_NAME),
  COOKIE_SECURE: optionalBooleanFromEnv,
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_DOMAIN: z.string().min(1).optional(),
  COOKIE_PATH: z.string().min(1).default('/api/v1/auth-service/auth'),

  // Redis cache configuration
  REDIS_ENABLED: booleanFromEnv,
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_KEY_PREFIX: z.string().default('auth-service:'),
  REDIS_DEFAULT_TTL_SECONDS: z.coerce.number().int().positive().default(300),
  REDIS_SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(60),
  REDIS_PROFILE_TTL_SECONDS: z.coerce.number().int().positive().default(300),
  REDIS_RBAC_TTL_SECONDS: z.coerce.number().int().positive().default(600),
});

export type AuthEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): AuthEnv {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  return result.data;
}
