import { z } from 'zod';

export const gatewayEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGIN: z.string().optional(),

  // Downstream HTTP proxy targets
  AUTH_SERVICE_URL: z.string().url().default('http://127.0.0.1:4001'),

  // Auth service internal TCP RPC (for token verification only)
  AUTH_SERVICE_HOST: z.string().min(1).default('127.0.0.1'),
  AUTH_SERVICE_TCP_PORT: z.coerce.number().int().positive().default(4101),
  RPC_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),

  // Optional shared secret forwarded to downstream services as x-internal-gateway-key
  INTERNAL_GATEWAY_KEY: z.string().min(1).optional(),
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
