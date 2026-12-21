import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { AuthEnv } from '../../config/env.schema.js';
import type {
  AccessTokenPayload,
  AuthenticatedUser,
} from '../../common/interfaces/jwt-payload.interface.js';
import { UserStatus } from '../../generated/prisma/client.js';
import { CacheKeys, RedisService } from '../../redis/index.js';
import {
  AuthSessionRepository,
  AuthUserRepository,
} from '../../repositories/abstract/index.js';

interface CachedSession {
  id: string;
  userId: string;
  deviceId: string | null;
  expiresAt: string;
}

interface CachedUserStatus {
  email: string | null;
  status: UserStatus;
}

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly sessionCacheTtlSec: number;

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly redisService: RedisService,
    private readonly authUserRepo: AuthUserRepository,
    private readonly authSessionRepo: AuthSessionRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_ACCESS_SECRET', { infer: true }),
    });
    this.sessionCacheTtlSec = configService.get('REDIS_SESSION_TTL_SECONDS', {
      infer: true,
    });
  }

  async validate(payload: AccessTokenPayload): Promise<AuthenticatedUser> {
    if (payload.type !== 'access' || !payload.sub || !payload.sid) {
      throw new UnauthorizedException('Invalid access token payload');
    }

    const session = await this.getActiveSession(payload.sid);
    if (
      !session ||
      session.userId !== payload.sub ||
      new Date(session.expiresAt) <= new Date()
    ) {
      throw new UnauthorizedException('Session has expired or been revoked');
    }

    const user = await this.getUserStatus(payload.sub);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active');
    }

    return {
      sub: payload.sub,
      email: user.email,
      sid: session.id,
      deviceId: session.deviceId,
      roles: payload.roles ?? [],
    };
  }

  private async getActiveSession(
    sessionId: string,
  ): Promise<CachedSession | null> {
    const cacheKey = CacheKeys.session(sessionId);
    const cached = await this.redisService.get<CachedSession>(cacheKey);
    if (cached) {
      return cached;
    }

    const session = await this.authSessionRepo.findActiveById(sessionId);
    if (!session) {
      return null;
    }

    const snapshot: CachedSession = {
      id: session.id,
      userId: session.userId,
      deviceId: session.deviceId,
      expiresAt: session.expiresAt.toISOString(),
    };
    const remainingSec = Math.floor(
      (session.expiresAt.getTime() - Date.now()) / 1_000,
    );
    const ttl = Math.min(this.sessionCacheTtlSec, remainingSec);
    if (ttl > 0) {
      await this.redisService.set(cacheKey, snapshot, ttl);
    }

    return snapshot;
  }

  private async getUserStatus(
    userId: string,
  ): Promise<CachedUserStatus | null> {
    return this.redisService.getOrSet<CachedUserStatus | null>(
      CacheKeys.userStatus(userId),
      async () => {
        const user = await this.authUserRepo.findById(userId);
        if (!user) {
          return null;
        }
        return { email: user.email, status: user.status };
      },
      this.sessionCacheTtlSec,
    );
  }
}
