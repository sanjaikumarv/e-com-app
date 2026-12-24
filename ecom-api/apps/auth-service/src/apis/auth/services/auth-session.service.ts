import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthEnv } from '../../../config/env.schema';
import type { AuthenticatedUser } from '../../../common/index';
import type {
  ActiveSessionResponseDto,
  ListSessionsQueryDto,
  LogoutCurrentDeviceDto,
  MessageResponseDto,
  PaginatedSessionsResponseDto,
  RevokedSessionsResponseDto,
} from '../../../dto/index';
import { PrismaService } from '../../../prisma/prisma.service';
import { CacheKeys, RedisService } from '@app/common';
import {
  AuthSessionRepository,
  RefreshTokenRepository,
} from '../../../repositories/index';

@Injectable()
export class AuthSessionService {
  private readonly sessionCacheTtlSec: number;

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
    private readonly authSessionRepo: AuthSessionRepository,
    private readonly refreshTokenRepo: RefreshTokenRepository,
  ) {
    this.sessionCacheTtlSec = configService.get('REDIS_SESSION_TTL_SECONDS', {
      infer: true,
    });
  }

  async logout(user: AuthenticatedUser): Promise<MessageResponseDto> {
    const now = new Date();
    await this.prisma.runInTransaction(async (tx) => {
      await this.refreshTokenRepo.revokeAllBySessionId(user.sid, now, tx);
      await this.authSessionRepo.revokeByIdAndUserId(
        user.sid,
        user.sub,
        now,
        tx,
      );
    });

    await this.redisService.del(
      CacheKeys.session(user.sid),
      CacheKeys.userActiveSessions(user.sub),
    );

    return { message: 'Logged out successfully' };
  }

  async revokeSessionById(
    user: AuthenticatedUser,
    sessionId: string,
  ): Promise<RevokedSessionsResponseDto> {
    const now = new Date();
    const target = await this.authSessionRepo.findById(sessionId);
    if (!target || target.userId !== user.sub) {
      throw new NotFoundException('Session not found');
    }

    const revokedSessions = await this.prisma.runInTransaction(async (tx) => {
      await this.refreshTokenRepo.revokeAllBySessionId(target.id, now, tx);
      return this.authSessionRepo.revokeByIdAndUserId(
        target.id,
        user.sub,
        now,
        tx,
      );
    });

    await this.redisService.del(
      CacheKeys.session(target.id),
      CacheKeys.userActiveSessions(user.sub),
    );

    return {
      message: 'Logged out from the specified device session',
      revokedSessions,
    };
  }

  async logoutCurrentDevice(
    user: AuthenticatedUser,
    dto: LogoutCurrentDeviceDto,
  ): Promise<RevokedSessionsResponseDto> {
    const now = new Date();

    if (dto.sessionId) {
      return this.revokeSessionById(user, dto.sessionId);
    }

    if (dto.deviceId) {
      const activeSessions = await this.authSessionRepo.findActiveByUserId(
        user.sub,
        now,
      );
      const matching = activeSessions.filter(
        (s) => s.deviceId === dto.deviceId,
      );
      if (matching.length === 0) {
        throw new NotFoundException(
          'No active sessions found for the specified deviceId',
        );
      }

      const revokedSessions = await this.prisma.runInTransaction(async (tx) => {
        let count = 0;
        for (const session of matching) {
          await this.refreshTokenRepo.revokeAllBySessionId(session.id, now, tx);
          count += await this.authSessionRepo.revokeByIdAndUserId(
            session.id,
            user.sub,
            now,
            tx,
          );
        }
        return count;
      });

      await this.redisService.del(
        ...matching.map((s) => CacheKeys.session(s.id)),
        CacheKeys.userActiveSessions(user.sub),
      );

      return {
        message: 'Logged out from the current device',
        revokedSessions,
      };
    }

    const revokedSessions = await this.prisma.runInTransaction(async (tx) => {
      await this.refreshTokenRepo.revokeAllBySessionId(user.sid, now, tx);
      return this.authSessionRepo.revokeByIdAndUserId(
        user.sid,
        user.sub,
        now,
        tx,
      );
    });

    await this.redisService.del(
      CacheKeys.session(user.sid),
      CacheKeys.userActiveSessions(user.sub),
    );

    return {
      message: 'Logged out from the current device',
      revokedSessions,
    };
  }

  async logoutOtherDevices(
    user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    const now = new Date();
    const activeSessions = await this.authSessionRepo.findActiveByUserId(
      user.sub,
      now,
    );
    const otherSessions = activeSessions.filter((s) => s.id !== user.sid);

    const revokedSessions = await this.prisma.runInTransaction(async (tx) => {
      await this.refreshTokenRepo.revokeAllByUserIdExceptSessionId(
        user.sub,
        user.sid,
        now,
        tx,
      );
      return this.authSessionRepo.revokeAllByUserIdExceptSessionId(
        user.sub,
        user.sid,
        now,
        tx,
      );
    });

    await this.redisService.del(
      ...otherSessions.map((s) => CacheKeys.session(s.id)),
      CacheKeys.userActiveSessions(user.sub),
    );

    return {
      message: 'Logged out from all other devices',
      revokedSessions,
    };
  }

  async logoutAllDevices(
    user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    const now = new Date();
    const activeSessions = await this.authSessionRepo.findActiveByUserId(
      user.sub,
      now,
    );

    const revokedSessions = await this.prisma.runInTransaction(async (tx) => {
      await this.refreshTokenRepo.revokeAllByUserId(user.sub, now, tx);
      return this.authSessionRepo.revokeAllByUserId(user.sub, now, tx);
    });

    await this.redisService.del(
      ...activeSessions.map((s) => CacheKeys.session(s.id)),
      CacheKeys.session(user.sid),
      CacheKeys.userActiveSessions(user.sub),
    );

    return {
      message: 'Logged out from all devices',
      revokedSessions,
    };
  }

  async listActiveSessions(
    user: AuthenticatedUser,
    query?: ListSessionsQueryDto,
  ): Promise<PaginatedSessionsResponseDto> {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    const skip = (page - 1) * limit;

    const allSessions = await this.redisService.getOrSet<
      ActiveSessionResponseDto[]
    >(
      CacheKeys.userActiveSessions(user.sub),
      async () => {
        const sessions = await this.authSessionRepo.findActiveByUserId(
          user.sub,
        );
        return sessions.map((session) => ({
          id: session.id,
          deviceName: session.deviceName,
          deviceId: session.deviceId,
          ipAddress: session.ipAddress,
          userAgent: session.userAgent,
          expiresAt: session.expiresAt,
          createdAt: session.createdAt,
        }));
      },
      this.sessionCacheTtlSec,
    );

    const total = allSessions.length;
    const items = allSessions.slice(skip, skip + limit);

    return {
      items,
      pagination: {
        per_page: limit,
        page,
        found: items.length,
        total,
        total_pages: Math.ceil(total / limit),
      },
    };
  }
}
