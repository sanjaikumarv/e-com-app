import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { AuthEnv } from '../../../config/env.schema';
import { getRefreshTokenCookieName } from '../../../common/utils/cookie.util';
import type {
  RefreshTokenPayload,
  RefreshTokenUser,
} from '../../../common/interfaces/jwt-payload.interface';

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

  return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  private readonly cookieName: string;

  constructor(configService: ConfigService<AuthEnv, true>) {
    const cookieName = getRefreshTokenCookieName(configService);
    super({
      jwtFromRequest: (req: Request) => extractRefreshToken(req, cookieName),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_REFRESH_SECRET', { infer: true }),
      passReqToCallback: true,
    });
    this.cookieName = cookieName;
  }

  validate(req: Request, payload: RefreshTokenPayload): RefreshTokenUser {
    if (
      payload.type !== 'refresh' ||
      !payload.sub ||
      !payload.sid ||
      !payload.jti
    ) {
      throw new UnauthorizedException('Invalid refresh token payload');
    }

    const rawRefreshToken = extractRefreshToken(req, this.cookieName);
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    return {
      ...payload,
      rawRefreshToken,
    };
  }
}
