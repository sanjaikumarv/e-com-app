import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import argon2 from 'argon2';
import type { AuthEnv } from '../../../config/env.schema';
import {
  generateOpaqueToken,
  parseDurationToMs,
  sha256,
} from '../../../common/index';
import type {
  ForgotPasswordDto,
  ForgotPasswordResponseDto,
  MessageResponseDto,
  ResetPasswordDto,
} from '../../../dto/index';
import { AuthTokenType, UserStatus } from '../../../generated/prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CacheKeys, RedisService } from '@app/common';
import {
  AuthCredentialRepository,
  AuthSessionRepository,
  AuthTokenRepository,
  AuthUserRepository,
  RefreshTokenRepository,
} from '../../../repositories/index';

@Injectable()
export class AuthPasswordService {
  private readonly passwordResetExpiresInMs: number;
  private readonly nodeEnv: AuthEnv['NODE_ENV'];

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
    private readonly authUserRepo: AuthUserRepository,
    private readonly authCredentialRepo: AuthCredentialRepository,
    private readonly authSessionRepo: AuthSessionRepository,
    private readonly refreshTokenRepo: RefreshTokenRepository,
    private readonly authTokenRepo: AuthTokenRepository,
  ) {
    const resetDuration = configService.get('PASSWORD_RESET_EXPIRES_IN', {
      infer: true,
    });
    this.passwordResetExpiresInMs = parseDurationToMs(resetDuration);
    this.nodeEnv = configService.get('NODE_ENV', { infer: true });
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
  ): Promise<ForgotPasswordResponseDto> {
    const genericMessage =
      'If an account with that email exists, password reset instructions have been sent.';

    const user = await this.authUserRepo.findByEmail(dto.email);
    if (!user || user.status !== UserStatus.ACTIVE) {
      return { message: genericMessage };
    }

    const rawToken = generateOpaqueToken(32);
    const tokenHash = sha256(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.passwordResetExpiresInMs);

    await this.prisma.runInTransaction(async (tx) => {
      await this.authTokenRepo.invalidateUnusedByUserAndType(
        user.id,
        AuthTokenType.PASSWORD_RESET,
        now,
        tx,
      );
      await this.authTokenRepo.create(
        {
          user: { connect: { id: user.id } },
          tokenHash,
          type: AuthTokenType.PASSWORD_RESET,
          expiresAt,
        },
        tx,
      );
    });

    if (this.nodeEnv !== 'production') {
      return { message: genericMessage, resetToken: rawToken };
    }

    return { message: genericMessage };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<MessageResponseDto> {
    const now = new Date();
    const tokenHash = sha256(dto.token);

    const authToken = await this.authTokenRepo.findValidToken(
      tokenHash,
      AuthTokenType.PASSWORD_RESET,
      now,
    );

    if (!authToken) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    const passwordHash = await argon2.hash(dto.newPassword);
    const activeSessions = await this.authSessionRepo.findActiveByUserId(
      authToken.userId,
      now,
    );

    await this.prisma.runInTransaction(async (tx) => {
      await this.authCredentialRepo.upsertPassword(
        authToken.userId,
        passwordHash,
        now,
        tx,
      );
      await this.authTokenRepo.markUsed(authToken.id, now, tx);
      await this.refreshTokenRepo.revokeAllByUserId(authToken.userId, now, tx);
      await this.authSessionRepo.revokeAllByUserId(authToken.userId, now, tx);
    });

    await this.redisService.del(
      ...activeSessions.map((s) => CacheKeys.session(s.id)),
      CacheKeys.userActiveSessions(authToken.userId),
    );

    return {
      message:
        'Password has been reset successfully. Please log in again on all devices.',
    };
  }
}
