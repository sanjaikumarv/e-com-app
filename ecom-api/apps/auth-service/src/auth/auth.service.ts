import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import type { AuthEnv } from '../config/env.schema.js';
import {
  SYSTEM_ROLE_CODES,
  generateOpaqueToken,
  parseDurationToMs,
  parseDurationToSeconds,
  sha256,
  type AccessTokenPayload,
  type AuthenticatedUser,
  type RefreshTokenPayload,
  type RefreshTokenUser,
} from '../common/index.js';
import type {
  ActiveSessionResponseDto,
  AuthTokensResponseDto,
  ForgotPasswordDto,
  ForgotPasswordResponseDto,
  LoginDto,
  LogoutCurrentDeviceDto,
  MessageResponseDto,
  RegisterCustomerDto,
  RegisterSellerDto,
  ResetPasswordDto,
  RevokedSessionsResponseDto,
} from '../dto/index.js';
import {
  AuthProvider,
  AuthTokenType,
  UserStatus,
  type Prisma,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AuthCredentialRepository,
  AuthSessionRepository,
  AuthTokenRepository,
  AuthUserRepository,
  RefreshTokenRepository,
  RoleRepository,
  UserIdentityRepository,
  UserProfileRepository,
  UserRoleRepository,
} from '../repositories/abstract/index.js';

export interface RequestMeta {
  ipAddress: string | null;
  userAgent: string | null;
}

@Injectable()
export class AuthService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessExpiresInSec: number;
  private readonly refreshExpiresInMs: number;
  private readonly refreshExpiresInSec: number;
  private readonly passwordResetExpiresInMs: number;
  private readonly nodeEnv: AuthEnv['NODE_ENV'];

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly authUserRepo: AuthUserRepository,
    private readonly userProfileRepo: UserProfileRepository,
    private readonly userIdentityRepo: UserIdentityRepository,
    private readonly authCredentialRepo: AuthCredentialRepository,
    private readonly authSessionRepo: AuthSessionRepository,
    private readonly refreshTokenRepo: RefreshTokenRepository,
    private readonly authTokenRepo: AuthTokenRepository,
    private readonly roleRepo: RoleRepository,
    private readonly userRoleRepo: UserRoleRepository,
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
    const resetDuration = configService.get('PASSWORD_RESET_EXPIRES_IN', {
      infer: true,
    });

    this.accessExpiresInSec = parseDurationToSeconds(accessDuration);
    this.refreshExpiresInMs = parseDurationToMs(refreshDuration);
    this.refreshExpiresInSec = parseDurationToSeconds(refreshDuration);
    this.passwordResetExpiresInMs = parseDurationToMs(resetDuration);
    this.nodeEnv = configService.get('NODE_ENV', { infer: true });
  }

  registerCustomer(
    dto: RegisterCustomerDto,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    return this.registerWithRole(dto, SYSTEM_ROLE_CODES.CUSTOMER, 'Customer', meta);
  }

  registerSeller(
    dto: RegisterSellerDto,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    return this.registerWithRole(dto, SYSTEM_ROLE_CODES.SELLER, 'Seller', meta);
  }

  async login(
    dto: LoginDto,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    const user = dto.email
      ? await this.authUserRepo.findByEmailWithCredentialsAndRoles(dto.email)
      : dto.phone
        ? await this.authUserRepo.findByPhoneWithCredentialsAndRoles(dto.phone)
        : null;

    if (!user || !user.credentials) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException(`Account is ${user.status.toLowerCase()}`);
    }

    const passwordValid = await argon2.verify(
      user.credentials.passwordHash,
      dto.password,
    );
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const roleCodes = user.userRoles
      .filter((ur) => ur.role.isActive)
      .map((ur) => ur.role.code);

    return this.prisma.runInTransaction((tx) =>
      this.createSessionAndIssueTokens(
        {
          userId: user.id,
          email: user.email,
          phone: user.phone,
          status: user.status,
          firstName: user.profile?.firstName ?? null,
          lastName: user.profile?.lastName ?? null,
          roles: [...new Set(roleCodes)],
          deviceName: dto.deviceName ?? null,
          deviceId: dto.deviceId ?? null,
          meta,
        },
        tx,
      ),
    );
  }

  async refresh(refreshUser: RefreshTokenUser): Promise<AuthTokensResponseDto> {
    const now = new Date();
    const tokenHash = sha256(refreshUser.rawRefreshToken);

    const existingToken =
      await this.refreshTokenRepo.findByTokenHashWithSession(tokenHash);

    if (!existingToken) {
      throw new UnauthorizedException('Refresh token is invalid');
    }

    if (
      existingToken.sessionId !== refreshUser.sid ||
      existingToken.session.userId !== refreshUser.sub
    ) {
      throw new UnauthorizedException('Refresh token does not match session');
    }

    // Reuse detection: if a rotated/revoked token is replayed, revoke the entire session.
    if (existingToken.revokedAt !== null) {
      await this.prisma.runInTransaction(async (tx) => {
        await this.refreshTokenRepo.revokeAllBySessionId(
          existingToken.sessionId,
          now,
          tx,
        );
        await this.authSessionRepo.revokeById(existingToken.sessionId, now, tx);
      });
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

    const newRefreshExpiresAt = new Date(
      now.getTime() + this.refreshExpiresInMs,
    );
    const { accessToken, refreshToken } = await this.signTokenPair({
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
          expiresAt: newRefreshExpiresAt,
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
        { expiresAt: newRefreshExpiresAt },
        tx,
      );
    });

    return {
      tokenType: 'Bearer',
      accessToken,
      accessTokenExpiresIn: this.accessExpiresInSec,
      refreshToken,
      refreshTokenExpiresIn: this.refreshExpiresInSec,
      sessionId: existingToken.sessionId,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        status: user.status,
        firstName: user.profile?.firstName ?? null,
        lastName: user.profile?.lastName ?? null,
        roles,
      },
    };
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

    return {
      message:
        'Password has been reset successfully. Please log in again on all devices.',
    };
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
    return { message: 'Logged out successfully' };
  }

  async logoutCurrentDevice(
    user: AuthenticatedUser,
    dto: LogoutCurrentDeviceDto,
  ): Promise<RevokedSessionsResponseDto> {
    const now = new Date();

    if (dto.sessionId) {
      const target = await this.authSessionRepo.findById(dto.sessionId);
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
      return {
        message: 'Logged out from the specified device session',
        revokedSessions,
      };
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

    return {
      message: 'Logged out from the current device',
      revokedSessions,
    };
  }

  async logoutAllDevices(
    user: AuthenticatedUser,
  ): Promise<RevokedSessionsResponseDto> {
    const now = new Date();
    const revokedSessions = await this.prisma.runInTransaction(async (tx) => {
      await this.refreshTokenRepo.revokeAllByUserId(user.sub, now, tx);
      return this.authSessionRepo.revokeAllByUserId(user.sub, now, tx);
    });

    return {
      message: 'Logged out from all devices',
      revokedSessions,
    };
  }

  async listActiveSessions(
    user: AuthenticatedUser,
  ): Promise<ActiveSessionResponseDto[]> {
    const sessions = await this.authSessionRepo.findActiveByUserId(user.sub);
    return sessions.map((session) => ({
      id: session.id,
      deviceName: session.deviceName,
      deviceId: session.deviceId,
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      expiresAt: session.expiresAt,
      createdAt: session.createdAt,
    }));
  }

  private async registerWithRole(
    dto: RegisterCustomerDto,
    roleCode: string,
    roleName: string,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    const existingEmail = await this.authUserRepo.findByEmail(dto.email);
    if (existingEmail) {
      throw new ConflictException('Email is already registered');
    }

    if (dto.phone) {
      const existingPhone = await this.authUserRepo.findByPhone(dto.phone);
      if (existingPhone) {
        throw new ConflictException('Phone number is already registered');
      }
    }

    const passwordHash = await argon2.hash(dto.password);

    return this.prisma.runInTransaction(async (tx) => {
      const user = await this.authUserRepo.create(
        {
          email: dto.email,
          phone: dto.phone ?? null,
          status: UserStatus.ACTIVE,
        },
        tx,
      );

      await this.userProfileRepo.create(
        {
          user: { connect: { id: user.id } },
          firstName: dto.firstName ?? null,
          lastName: dto.lastName ?? null,
        },
        tx,
      );

      await this.authCredentialRepo.create(
        {
          user: { connect: { id: user.id } },
          passwordHash,
          passwordChangedAt: new Date(),
        },
        tx,
      );

      await this.userIdentityRepo.create(
        {
          user: { connect: { id: user.id } },
          provider: AuthProvider.LOCAL,
          providerSubject: user.id,
        },
        tx,
      );

      const role = await this.roleRepo.upsertByCode(
        {
          code: roleCode,
          name: roleName,
          description: `Default system ${roleName.toLowerCase()} role`,
          isSystem: true,
          isActive: true,
        },
        tx,
      );

      await this.userRoleRepo.assignRole(
        {
          userId: user.id,
          roleId: role.id,
          scopeType: 'GLOBAL',
          scopeKey: 'GLOBAL',
        },
        tx,
      );

      return this.createSessionAndIssueTokens(
        {
          userId: user.id,
          email: user.email,
          phone: user.phone,
          status: user.status,
          firstName: dto.firstName ?? null,
          lastName: dto.lastName ?? null,
          roles: [role.code],
          deviceName: dto.deviceName ?? null,
          deviceId: dto.deviceId ?? null,
          meta,
        },
        tx,
      );
    });
  }

  private async createSessionAndIssueTokens(
    input: {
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
    },
    tx: Prisma.TransactionClient,
  ): Promise<AuthTokensResponseDto> {
    const expiresAt = new Date(Date.now() + this.refreshExpiresInMs);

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

    const { accessToken, refreshToken } = await this.signTokenPair({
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

    return {
      tokenType: 'Bearer',
      accessToken,
      accessTokenExpiresIn: this.accessExpiresInSec,
      refreshToken,
      refreshTokenExpiresIn: this.refreshExpiresInSec,
      sessionId: session.id,
      user: {
        id: input.userId,
        email: input.email,
        phone: input.phone,
        status: input.status,
        firstName: input.firstName,
        lastName: input.lastName,
        roles: input.roles,
      },
    };
  }

  private async signTokenPair(input: {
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
}
