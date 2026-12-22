import type { ConfigService } from '@nestjs/config';
import type { GatewayEnv } from './env.schema.js';

export interface ServiceRouteConfig {
  /** Public route prefix handled by API Gateway (stripped before proxying). */
  prefix: string;
  /** Downstream HTTP microservice base URL. */
  target: string;
  /** Paths relative to `prefix` that bypass Gateway JWT verification. */
  publicPaths: string[];
  /** Enable WebSocket proxying for this service if needed. */
  ws?: boolean;
}

/**
 * Single declarative routing table for all downstream microservices.
 * Add a new service here once — no per-endpoint controllers needed!
 */
export function getServiceRoutes(
  configService: ConfigService<GatewayEnv, true>,
): ServiceRouteConfig[] {
  return [
    {
      prefix: '/api/v1/auth-service',
      target: configService.get('AUTH_SERVICE_URL', { infer: true }),
      publicPaths: [
        '/auth/login',
        '/auth/register/customer',
        '/auth/register/seller',
        '/auth/refresh',
        '/auth/forgot-password',
        '/auth/reset-password',
      ],
    },
    // Future microservices can be added with just one entry:
    // {
    //   prefix: '/api/v1/product-service',
    //   target: process.env.PRODUCT_SERVICE_URL ?? 'http://127.0.0.1:4002',
    //   publicPaths: ['/products'],
    // },
  ];
}
