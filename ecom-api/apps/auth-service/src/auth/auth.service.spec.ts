import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { vi } from 'vitest';
import { sha256 } from '../common/utils/hash.util.js';
import type { AuthEnv } from '../config/env.schema.js';
import { AuthTokenType, UserStatus } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import type {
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
import { AuthService } from './auth.service.js';

function createConfigService(): ConfigService<AuthEnv, true> {
  const values: AuthEnv = {
    NODE_ENV: 'test',
    PORT: 3000,
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/test',
    JWT_ACCESS_SECRET: 'test-access-secret-123456',
    JWT_REFRESH_SECRET: 'test-refresh-secret-123456',
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '7d',
    PASSWORD_RESET_EXPIRES_IN: '30m',
  };
  return {
    get: (key: keyof AuthEnv) => values[key],
  } as unknown as ConfigService<AuthEnv, true>;
}

describe('AuthService', () => {
  const meta = { ipAddress: '127.0.0.1', userAgent: 'vitest' };

  function buildService() {
    const jwtService = new JwtService();
    const prisma = {
      runInTransaction: vi.fn((fn: (tx: unknown) => Promise<unknown>) =>
        fn({}),
      ),
    } as unknown as PrismaService;

    const mocks = {
      findByEmailWithCredentialsAndRoles: vi.fn(),
      createSession: vi.fn(),
      revokeSessionById: vi.fn().mockResolvedValue(1),
      revokeSessionByIdAndUserId: vi.fn().mockResolvedValue(1),
      revokeAllSessionsByUserId: vi.fn().mockResolvedValue(2),
      createRefreshToken: vi.fn(),
      findRefreshByTokenHashWithSession: vi.fn(),
      revokeAllRefreshBySessionId: vi.fn().mockResolvedValue(1),
      revokeAllRefreshByUserId: vi.fn().mockResolvedValue(2),
      upsertPassword: vi.fn(),
      findValidAuthToken: vi.fn(),
      markAuthTokenUsed: vi.fn(),
    };

    const authUserRepo = {
      findByEmail: vi.fn(),
      findByPhone: vi.fn(),
      findByEmailWithCredentialsAndRoles:
        mocks.findByEmailWithCredentialsAndRoles,
      findByPhoneWithCredentialsAndRoles: vi.fn(),
      findByIdWithProfileAndRoles: vi.fn(),
      create: vi.fn(),
    } as unknown as AuthUserRepository;

    const userProfileRepo = {
      create: vi.fn(),
    } as unknown as UserProfileRepository;
    const userIdentityRepo = {
      create: vi.fn(),
    } as unknown as UserIdentityRepository;
    const authCredentialRepo = {
      create: vi.fn(),
      upsertPassword: mocks.upsertPassword,
    } as unknown as AuthCredentialRepository;
    const authSessionRepo = {
      create: mocks.createSession,
      update: vi.fn(),
      findById: vi.fn(),
      findActiveByUserId: vi.fn(),
      revokeById: mocks.revokeSessionById,
      revokeByIdAndUserId: mocks.revokeSessionByIdAndUserId,
      revokeAllByUserId: mocks.revokeAllSessionsByUserId,
    } as unknown as AuthSessionRepository;
    const refreshTokenRepo = {
      create: mocks.createRefreshToken,
      findByTokenHashWithSession: mocks.findRefreshByTokenHashWithSession,
      markReplaced: vi.fn(),
      revokeAllBySessionId: mocks.revokeAllRefreshBySessionId,
      revokeAllByUserId: mocks.revokeAllRefreshByUserId,
    } as unknown as RefreshTokenRepository;
    const authTokenRepo = {
      create: vi.fn(),
      findValidToken: mocks.findValidAuthToken,
      markUsed: mocks.markAuthTokenUsed,
      invalidateUnusedByUserAndType: vi.fn().mockResolvedValue(0),
    } as unknown as AuthTokenRepository;
    const roleRepo = {
      upsertByCode: vi.fn(),
    } as unknown as RoleRepository;
    const userRoleRepo = {
      assignRole: vi.fn(),
    } as unknown as UserRoleRepository;

    const service = new AuthService(
      createConfigService(),
      jwtService,
      prisma,
      authUserRepo,
      userProfileRepo,
      userIdentityRepo,
      authCredentialRepo,
      authSessionRepo,
      refreshTokenRepo,
      authTokenRepo,
      roleRepo,
      userRoleRepo,
    );

    return { service, mocks };
  }

  it('creates a distinct session for each device login', async () => {
    const { service, mocks } = buildService();
    const passwordHash = await argon2.hash('StrongPass123!');

    mocks.findByEmailWithCredentialsAndRoles.mockResolvedValue({
      id: 'user-1',
      email: 'alice@example.com',
      phone: null,
      isEmailVerified: true,
      emailVerifiedAt: null,
      isPhoneVerified: false,
      phoneVerifiedAt: null,
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
      credentials: {
        id: 'cred-1',
        userId: 'user-1',
        passwordHash,
        passwordChangedAt: null,
      },
      profile: {
        id: 'prof-1',
        userId: 'user-1',
        firstName: 'Alice',
        lastName: 'Doe',
        avatarUrl: null,
        age: null,
        DOB: null,
        gender: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      userRoles: [
        {
          id: 'ur-1',
          userId: 'user-1',
          roleId: 'role-1',
          scopeType: 'GLOBAL',
          scopeId: null,
          scopeKey: 'GLOBAL',
          assignedBy: null,
          createdAt: new Date(),
          role: {
            id: 'role-1',
            name: 'Customer',
            code: 'CUSTOMER',
            description: null,
            isSystem: true,
            isActive: true,
            createdBy: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
      ],
    });

    mocks.createSession
      .mockResolvedValueOnce({
        id: 'session-ios',
        userId: 'user-1',
        deviceName: 'iPhone',
        deviceId: 'dev-ios',
        ipAddress: '127.0.0.1',
        userAgent: 'vitest',
        expiresAt: new Date(Date.now() + 60_000),
        revokedAt: null,
        createdAt: new Date(),
      })
      .mockResolvedValueOnce({
        id: 'session-web',
        userId: 'user-1',
        deviceName: 'Chrome',
        deviceId: 'dev-web',
        ipAddress: '127.0.0.1',
        userAgent: 'vitest',
        expiresAt: new Date(Date.now() + 60_000),
        revokedAt: null,
        createdAt: new Date(),
      });

    mocks.createRefreshToken.mockResolvedValue({});

    const ios = await service.login(
      {
        email: 'alice@example.com',
        password: 'StrongPass123!',
        deviceName: 'iPhone',
        deviceId: 'dev-ios',
      },
      meta,
    );
    const web = await service.login(
      {
        email: 'alice@example.com',
        password: 'StrongPass123!',
        deviceName: 'Chrome',
        deviceId: 'dev-web',
      },
      meta,
    );

    expect(ios.sessionId).toBe('session-ios');
    expect(web.sessionId).toBe('session-web');
    expect(ios.refreshToken).not.toBe(web.refreshToken);
    expect(mocks.createSession).toHaveBeenCalledTimes(2);
    expect(mocks.createRefreshToken).toHaveBeenCalledTimes(2);
  });

  it('revokes entire session when a revoked refresh token is reused', async () => {
    const { service, mocks } = buildService();
    const rawRefreshToken = 'replayed-token';

    mocks.findRefreshByTokenHashWithSession.mockResolvedValue({
      id: 'rt-old',
      sessionId: 'session-1',
      tokenHash: sha256(rawRefreshToken),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: new Date(),
      replacedByTokenId: 'rt-new',
      createdAt: new Date(),
      session: {
        id: 'session-1',
        userId: 'user-1',
        deviceName: 'Laptop',
        deviceId: 'dev-1',
        ipAddress: null,
        userAgent: null,
        expiresAt: new Date(Date.now() + 60_000),
        revokedAt: null,
        createdAt: new Date(),
      },
    });

    await expect(
      service.refresh({
        sub: 'user-1',
        sid: 'session-1',
        jti: 'jti-1',
        type: 'refresh',
        rawRefreshToken,
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(mocks.revokeAllRefreshBySessionId).toHaveBeenCalledWith(
      'session-1',
      expect.any(Date),
      expect.anything(),
    );
    expect(mocks.revokeSessionById).toHaveBeenCalledWith(
      'session-1',
      expect.any(Date),
      expect.anything(),
    );
  });

  it('rejects invalid reset token and resets password + revokes all sessions on valid token', async () => {
    const { service, mocks } = buildService();

    mocks.findValidAuthToken.mockResolvedValueOnce(null);
    await expect(
      service.resetPassword({ token: 'bad', newPassword: 'NewPassword123!' }),
    ).rejects.toThrow(BadRequestException);

    mocks.findValidAuthToken.mockResolvedValueOnce({
      id: 'tok-1',
      tokenHash: sha256('good-token'),
      userId: 'user-1',
      type: AuthTokenType.PASSWORD_RESET,
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.resetPassword({
      token: 'good-token',
      newPassword: 'NewPassword123!',
    });

    expect(result.message).toContain('Password has been reset');
    expect(mocks.upsertPassword).toHaveBeenCalled();
    expect(mocks.markAuthTokenUsed).toHaveBeenCalledWith(
      'tok-1',
      expect.any(Date),
      expect.anything(),
    );
    expect(mocks.revokeAllRefreshByUserId).toHaveBeenCalled();
    expect(mocks.revokeAllSessionsByUserId).toHaveBeenCalled();
  });

  it('logs out from all devices', async () => {
    const { service, mocks } = buildService();
    const res = await service.logoutAllDevices({
      sub: 'user-1',
      email: 'alice@example.com',
      sid: 'session-1',
      deviceId: 'dev-1',
      roles: ['CUSTOMER'],
    });

    expect(res.revokedSessions).toBe(2);
    expect(mocks.revokeAllRefreshByUserId).toHaveBeenCalledWith(
      'user-1',
      expect.any(Date),
      expect.anything(),
    );
    expect(mocks.revokeAllSessionsByUserId).toHaveBeenCalledWith(
      'user-1',
      expect.any(Date),
      expect.anything(),
    );
  });
});
