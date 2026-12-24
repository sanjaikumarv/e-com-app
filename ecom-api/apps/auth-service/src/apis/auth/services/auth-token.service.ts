import { Injectable, UnauthorizedException } from '@nestjs/common';
import { sha256, type RefreshTokenUser } from '../../../common/index';
import type { AuthTokensResponseDto } from '../../../dto/index';
import { UserStatus, type Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CacheKeys, RedisService } from '@app/common';
import {
  AuthSessionRepository,
  AuthUserRepository,
  RefreshTokenRepository,
} from '../../../repositories/index';
import { JwtTokenService } from './jwt-token.service';

export interface RequestMeta {
  ipAddress: string | null;
  userAgent: string | null;
}

export interface IssueTokensInput {
  userId: string;
  email: string | null;
  phone: string | null;
  status: UserStatus;
  firstName: string | null;
  lastName: string | null;
  roles: string[];
  deviceName: string | null;
  deviceId: string | null;
  meta: RequestMeta;
}

@Injectable()
export class AuthTokenService {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
    private readonly authUserRepo: AuthUserRepository,
    private readonly authSessionRepo: AuthSessionRepository,
    private readonly refreshTokenRepo: RefreshTokenRepository,
  ) {}

  async createSessionAndIssueTokens(
    input: IssueTokensInput,
    tx: Prisma.TransactionClient,
  ): Promise<AuthTokensResponseDto> {
    const expiresAt = new Date(
      Date.now() + this.jwtTokenService.refreshExpiresInMs,
    );

    const session = await this.authSessionRepo.create(
      {
        user: { connect: { id: input.userId } },
        deviceName: input.deviceName,
        deviceId: input.deviceId,
        ipAddress: input.meta.ipAddress,
        userAgent: input.meta.userAgent,
        expiresAt,
      },
      tx,
    );

    const { accessToken, refreshToken } =
      await this.jwtTokenService.signTokenPair({
        userId: input.userId,
        email: input.email,
        sessionId: session.id,
        deviceId: input.deviceId,
        roles: input.roles,
      });

    await this.refreshTokenRepo.create(
      {
        session: { connect: { id: session.id } },
        tokenHash: sha256(refreshToken),
        expiresAt,
      },
      tx,
    );

    await this.redisService.del(CacheKeys.userActiveSessions(input.userId));

    return {
      message: 'Authenticated successfully',
      success: true,
      data: this.buildResponse(accessToken, refreshToken, session.id, {
        id: input.userId,
        email: input.email,
        phone: input.phone,
        status: input.status,
        firstName: input.firstName,
        lastName: input.lastName,
        roles: input.roles,
      }),
    };
  }

  async refresh(refreshUser: RefreshTokenUser): Promise<AuthTokensResponseDto> {
    const now = new Date();
    const existingToken =
      await this.refreshTokenRepo.findByTokenHashWithSession(
        sha256(refreshUser.rawRefreshToken),
      );

    if (!existingToken) {
      throw new UnauthorizedException('Refresh token is invalid');
    }

    if (
      existingToken.sessionId !== refreshUser.sid ||
      existingToken.session.userId !== refreshUser.sub
    ) {
      throw new UnauthorizedException('Refresh token does not match session');
    }

    if (existingToken.revokedAt !== null) {
      await this.prisma.runInTransaction(async (tx) => {
        await this.refreshTokenRepo.revokeAllBySessionId(
          existingToken.sessionId,
          now,
          tx,
        );
        await this.authSessionRepo.revokeById(existingToken.sessionId, now, tx);
      });
      await this.redisService.del(
        CacheKeys.session(existingToken.sessionId),
        CacheKeys.userActiveSessions(existingToken.session.userId),
      );
      throw new UnauthorizedException(
        'Refresh token reuse detected. Session has been revoked.',
      );
    }

    if (
      existingToken.expiresAt <= now ||
      existingToken.session.revokedAt !== null ||
      existingToken.session.expiresAt <= now
    ) {
      throw new UnauthorizedException('Refresh token or session has expired');
    }

    const user = await this.authUserRepo.findByIdWithProfileAndRoles(
      refreshUser.sub,
    );
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active');
    }

    const roles = [
      ...new Set(
        user.userRoles
          .filter((ur) => ur.role.isActive)
          .map((ur) => ur.role.code),
      ),
    ];

    const newExpiresAt = new Date(
      now.getTime() + this.jwtTokenService.refreshExpiresInMs,
    );
    const { accessToken, refreshToken } =
      await this.jwtTokenService.signTokenPair({
        userId: user.id,
        email: user.email,
        sessionId: existingToken.sessionId,
        deviceId: existingToken.session.deviceId,
        roles,
      });

    await this.prisma.runInTransaction(async (tx) => {
      const nextToken = await this.refreshTokenRepo.create(
        {
          session: { connect: { id: existingToken.sessionId } },
          tokenHash: sha256(refreshToken),
          expiresAt: newExpiresAt,
        },
        tx,
      );
      await this.refreshTokenRepo.markReplaced(
        existingToken.id,
        nextToken.id,
        now,
        tx,
      );
      await this.authSessionRepo.update(
        { id: existingToken.sessionId },
        { expiresAt: newExpiresAt },
        tx,
      );
    });

    await this.redisService.del(
      CacheKeys.session(existingToken.sessionId),
      CacheKeys.userActiveSessions(user.id),
    );

    const data = this.buildResponse(
      accessToken,
      refreshToken,
      existingToken.sessionId,
      {
        id: user.id,
        email: user.email,
        phone: user.phone,
        status: user.status,
        firstName: user.profile?.firstName ?? null,
        lastName: user.profile?.lastName ?? null,
        roles,
      },
    );
    return {
      message: 'Token refreshed successfully',
      success: true,
      data,
    };
  }

  private buildResponse(
    accessToken: string,
    refreshToken: string,
    sessionId: string,
    user: AuthTokensResponseDto['data']['user'],
  ): AuthTokensResponseDto['data'] {
    return {
      tokenType: 'Bearer',
      accessToken,
      accessTokenExpiresIn: this.jwtTokenService.accessExpiresInSec,
      refreshToken,
      refreshTokenExpiresIn: this.jwtTokenService.refreshExpiresInSec,
      sessionId,
      user,
    };
  }
}
