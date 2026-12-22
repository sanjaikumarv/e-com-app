import { HttpStatus, Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { ClientProxy } from '@nestjs/microservices';
import type {
  Express,
  NextFunction,
  Request,
  Response,
} from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { TimeoutError } from 'rxjs';
import { AUTH_RPC_PATTERNS } from '../common/constants/services.constants.js';
import type { AuthenticatedUser } from '../common/interfaces/api.interface.js';
import { extractBearerToken } from '../common/utils/cookie.util.js';
import { sendRpc } from '../common/utils/rpc-client.util.js';
import type { GatewayEnv } from '../config/env.schema.js';
import {
  getServiceRoutes,
  type ServiceRouteConfig,
} from '../config/service-routes.js';

const logger = new Logger('ServiceProxy');

interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

interface RpcErrorShape {
  statusCode?: unknown;
  error?: unknown;
  message?: unknown;
  code?: unknown;
}

function normalizePathname(rawUrl: string): string {
  const withoutQuery = rawUrl.split('?')[0] ?? '/';
  if (withoutQuery.length > 1 && withoutQuery.endsWith('/')) {
    return withoutQuery.slice(0, -1);
  }
  return withoutQuery;
}

function isPublicRoute(
  relativeUrl: string,
  route: ServiceRouteConfig,
): boolean {
  const pathname = normalizePathname(relativeUrl);
  return route.publicPaths.some(
    (publicPath) =>
      pathname === publicPath || pathname.startsWith(`${publicPath}/`),
  );
}

function writeErrorResponse(
  res: Response,
  req: Request,
  statusCode: number,
  error: string,
  message: string | string[],
): void {
  if (res.headersSent) {
    return;
  }
  res.status(statusCode).json({
    statusCode,
    error,
    message,
    data: null,
    path: req.originalUrl ?? req.url,
    method: req.method,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Mounts prefix-based HTTP reverse proxies for every service in SERVICE_ROUTES.
 * Must be called on an app created with `{ bodyParser: false }` so raw request
 * streams (JSON, multipart uploads, etc.) pass straight through to microservices.
 */
export function setupServiceProxies(
  expressApp: Express,
  configService: ConfigService<GatewayEnv, true>,
  authClient: ClientProxy,
): void {
  const routes = getServiceRoutes(configService);
  const rpcTimeoutMs = configService.get('RPC_TIMEOUT_MS', { infer: true });
  const internalGatewayKey = configService.get('INTERNAL_GATEWAY_KEY', {
    infer: true,
  });

  for (const route of routes) {
    const authMiddleware = async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction,
    ): Promise<void> => {
      // Strip any client-spoofed identity headers before forwarding
      delete req.headers['x-user-id'];
      delete req.headers['x-user-email'];
      delete req.headers['x-user-roles'];
      delete req.headers['x-session-id'];
      delete req.headers['x-device-id'];
      delete req.headers['x-internal-gateway-key'];

      if (req.method === 'OPTIONS' || isPublicRoute(req.url, route)) {
        next();
        return;
      }

      const token = extractBearerToken(req);
      if (!token) {
        writeErrorResponse(
          res,
          req,
          HttpStatus.UNAUTHORIZED,
          'Unauthorized',
          'Access token is missing',
        );
        return;
      }

      try {
        const user = await sendRpc<AuthenticatedUser>(
          authClient,
          AUTH_RPC_PATTERNS.VALIDATE_ACCESS_TOKEN,
          { token },
          rpcTimeoutMs,
        );
        req.user = user;
        next();
      } catch (err) {
        if (err instanceof TimeoutError) {
          writeErrorResponse(
            res,
            req,
            HttpStatus.GATEWAY_TIMEOUT,
            'Gateway Timeout',
            'Auth verification service timed out',
          );
          return;
        }

        const rpcErr = err as RpcErrorShape | undefined;
        if (rpcErr?.code === 'ECONNREFUSED') {
          writeErrorResponse(
            res,
            req,
            HttpStatus.SERVICE_UNAVAILABLE,
            'Service Unavailable',
            'Auth verification service is unavailable',
          );
          return;
        }

        const statusCode =
          typeof rpcErr?.statusCode === 'number'
            ? rpcErr.statusCode
            : HttpStatus.UNAUTHORIZED;
        const error =
          typeof rpcErr?.error === 'string'
            ? rpcErr.error
            : (HttpStatus[statusCode] ?? 'Unauthorized');
        const message =
          typeof rpcErr?.message === 'string' || Array.isArray(rpcErr?.message)
            ? (rpcErr.message as string | string[])
            : 'Invalid or expired access token';

        writeErrorResponse(res, req, statusCode, error, message);
      }
    };

    const proxy = createProxyMiddleware<AuthenticatedRequest, Response>({
      target: route.target,
      changeOrigin: true,
      ws: route.ws ?? false,
      on: {
        proxyReq: (proxyReq, req) => {
          if (internalGatewayKey) {
            proxyReq.setHeader('x-internal-gateway-key', internalGatewayKey);
          }
          if (req.user) {
            proxyReq.setHeader('x-user-id', req.user.sub);
            proxyReq.setHeader('x-session-id', req.user.sid);
            proxyReq.setHeader('x-user-roles', req.user.roles.join(','));
            if (req.user.email) {
              proxyReq.setHeader('x-user-email', req.user.email);
            }
            if (req.user.deviceId) {
              proxyReq.setHeader('x-device-id', req.user.deviceId);
            }
          }
        },
        error: (err, req, res) => {
          logger.error(
            `Proxy error [${route.prefix} -> ${route.target}]: ${err.message}`,
          );
          if ('headersSent' in res) {
            writeErrorResponse(
              res,
              req,
              HttpStatus.BAD_GATEWAY,
              'Bad Gateway',
              `Upstream service for ${route.prefix} is unavailable`,
            );
          }
        },
      },
    });

    expressApp.use(route.prefix, authMiddleware, proxy);
    logger.log(`Mounted proxy route: ${route.prefix}/* -> ${route.target}/*`);
  }
}
