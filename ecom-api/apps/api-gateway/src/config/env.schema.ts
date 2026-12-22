import { z } from 'zod';

const optionalBooleanFromEnv = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .transform((value) => value === true || value === 'true' || value === '1')
  .optional();

export const gatewayEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGIN: z.string().optional(),

  // Downstream TCP microservices
  AUTH_SERVICE_HOST: z.string().min(1).default('127.0.0.1'),
  AUTH_SERVICE_PORT: z.coerce.number().int().positive().default(4001),
  RPC_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),

  // Refresh token cookie configuration (owned by API Gateway)
  REFRESH_TOKEN_COOKIE_NAME: z.string().min(1).default('refreshToken'),
  COOKIE_SECURE: optionalBooleanFromEnv,
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_DOMAIN: z.string().min(1).optional(),
  COOKIE_PATH: z.string().min(1).default('/api/auth'),
});

export type GatewayEnv = z.infer<typeof gatewayEnvSchema>;

export function validateGatewayEnv(
  config: Record<string, unknown>,
): GatewayEnv {
  const result = gatewayEnvSchema.safeParse(config);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid API Gateway environment: ${formatted}`);
  }
  return result.data;
}
