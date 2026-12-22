import type { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import type { GatewayEnv } from '../../config/env.schema';

export function getRefreshTokenCookieName(
  configService: ConfigService<GatewayEnv, true>,
): string {
  return configService.get('REFRESH_TOKEN_COOKIE_NAME', { infer: true });
}

export function buildRefreshTokenCookieOptions(
  configService: ConfigService<GatewayEnv, true>,
  maxAgeMs?: number,
): CookieOptions {
  const nodeEnv = configService.get('NODE_ENV', { infer: true });
  const configuredSecure = configService.get('COOKIE_SECURE', { infer: true });
  const sameSite = configService.get('COOKIE_SAME_SITE', { infer: true });
  const domain = configService.get('COOKIE_DOMAIN', { infer: true });
  const path = configService.get('COOKIE_PATH', { infer: true });

  return {
    httpOnly: true,
    secure: configuredSecure ?? nodeEnv === 'production',
    sameSite,
    path,
    ...(domain ? { domain } : {}),
    ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
  };
}

export function setRefreshTokenCookie(
  res: Response,
  refreshToken: string,
  expiresInSeconds: number,
  configService: ConfigService<GatewayEnv, true>,
): void {
  res.cookie(
    getRefreshTokenCookieName(configService),
    refreshToken,
    buildRefreshTokenCookieOptions(configService, expiresInSeconds * 1_000),
  );
}

export function clearRefreshTokenCookie(
  res: Response,
  configService: ConfigService<GatewayEnv, true>,
): void {
  res.clearCookie(
    getRefreshTokenCookieName(configService),
    buildRefreshTokenCookieOptions(configService),
  );
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string') {
    return null;
  }
  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return null;
  }
  return token;
}

export function extractRefreshToken(
  req: Request,
  cookieName: string,
): string | null {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const cookieToken = cookies?.[cookieName];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }

  const body = req.body as { refreshToken?: unknown } | undefined;
  if (typeof body?.refreshToken === 'string' && body.refreshToken.length > 0) {
    return body.refreshToken;
  }

  return extractBearerToken(req);
}
