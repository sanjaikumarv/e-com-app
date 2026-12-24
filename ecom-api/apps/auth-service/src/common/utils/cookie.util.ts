import type { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import type { AuthEnv } from '../../config/env.schema';

export function getRefreshTokenCookieName(
  configService: ConfigService<AuthEnv, true>,
): string {
  return configService.get('REFRESH_TOKEN_COOKIE_NAME', { infer: true });
}

export function buildRefreshTokenCookieOptions(
  configService: ConfigService<AuthEnv, true>,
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
  configService: ConfigService<AuthEnv, true>,
): Response {
  return res.cookie(
    getRefreshTokenCookieName(configService),
    refreshToken,
    buildRefreshTokenCookieOptions(configService, expiresInSeconds * 1_000),
  );
}

export function clearRefreshTokenCookie(
  res: Response,
  configService: ConfigService<AuthEnv, true>,
): void {
  res.clearCookie(
    getRefreshTokenCookieName(configService),
    buildRefreshTokenCookieOptions(configService),
  );
}
