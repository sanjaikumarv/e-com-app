import { z } from 'zod';

const booleanFromEnv = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .transform((value) => value === true || value === 'true' || value === '1')
  .default(false);

export const productEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3003),
  GRPC_HOST: z.string().min(1).default('127.0.0.1'),
  GRPC_PORT: z.coerce.number().int().positive().default(50052),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  AUTH_SERVICE_GRPC_URL: z.string().min(1).default('127.0.0.1:50051'),
  REDIS_ENABLED: booleanFromEnv,
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_KEY_PREFIX: z.string().default('product-service:'),
  REDIS_DEFAULT_TTL_SECONDS: z.coerce.number().int().positive().default(300),
  REDIS_RBAC_TTL_SECONDS: z.coerce.number().int().positive().default(600),
});

export type ProductEnv = z.infer<typeof productEnvSchema>;
