import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AuthEnv } from '../../../config/env.schema';
import {
  parseDurationToMs,
  parseDurationToSeconds,
  type AccessTokenPayload,
  type RefreshTokenPayload,
} from '../../../common/index';

@Injectable()
export class JwtTokenService {
  readonly accessExpiresInSec: number;
  readonly refreshExpiresInMs: number;
  readonly refreshExpiresInSec: number;
  private readonly accessSecret: string;
  private readonly refreshSecret: string;

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly jwtService: JwtService,
  ) {
    this.accessSecret = configService.get('JWT_ACCESS_SECRET', { infer: true });
    this.refreshSecret = configService.get('JWT_REFRESH_SECRET', {
      infer: true,
    });
    const accessDuration = configService.get('JWT_ACCESS_EXPIRES_IN', {
      infer: true,
    });
    const refreshDuration = configService.get('JWT_REFRESH_EXPIRES_IN', {
      infer: true,
    });
    this.accessExpiresInSec = parseDurationToSeconds(accessDuration);
    this.refreshExpiresInMs = parseDurationToMs(refreshDuration);
    this.refreshExpiresInSec = parseDurationToSeconds(refreshDuration);
  }

  async signTokenPair(input: {
    userId: string;
    email: string | null;
    sessionId: string;
    deviceId: string | null;
    roles: string[];
  }): Promise<{ accessToken: string; refreshToken: string }> {
    const accessPayload: AccessTokenPayload = {
      sub: input.userId,
      email: input.email,
      sid: input.sessionId,
      deviceId: input.deviceId,
      roles: input.roles,
      type: 'access',
    };
    const refreshPayload: RefreshTokenPayload = {
      sub: input.userId,
      sid: input.sessionId,
      jti: randomUUID(),
      type: 'refresh',
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.accessSecret,
        expiresIn: this.accessExpiresInSec,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.refreshSecret,
        expiresIn: this.refreshExpiresInSec,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    return this.jwtService.verifyAsync<AccessTokenPayload>(token, {
      secret: this.accessSecret,
    });
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    return this.jwtService.verifyAsync<RefreshTokenPayload>(token, {
      secret: this.refreshSecret,
    });
  }
}
