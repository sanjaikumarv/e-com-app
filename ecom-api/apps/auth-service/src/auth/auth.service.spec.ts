import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { vi } from 'vitest';
import { sha256 } from '../common/utils/hash.util.js';
import type { AuthEnv } from '../config/env.schema.js';
import { AuthTokenType, UserStatus } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { RedisService } from '../redis/redis.service.js';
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
import { AuthPasswordService } from './services/auth-password.service.js';
import { AuthSessionService } from './services/auth-session.service.js';
import { AuthTokenService } from './services/auth-token.service.js';
import { JwtTokenService } from './services/jwt-token.service.js';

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
    REDIS_ENABLED: false,
    REDIS_URL: 'redis://localhost:6379',
    REDIS_KEY_PREFIX: 'auth-service:',
    REDIS_DEFAULT_TTL_SECONDS: 300,
    REDIS_SESSION_TTL_SECONDS: 60,
    REDIS_PROFILE_TTL_SECONDS: 300,
    REDIS_RBAC_TTL_SECONDS: 600,
  };
  return {
    get: (key: keyof AuthEnv) => values[key],
  } as unknown as ConfigService<AuthEnv, true>;
}

describe('Auth services', () => {
  const meta = { ipAddress: '127.0.0.1', userAgent: 'vitest' };

  function buildServices() {
    const configService = createConfigService();
    const jwtService = new JwtService();
    const prisma = {
      runInTransaction: vi.fn((fn: (tx: unknown) => Promise<unknown>) =>
        fn({}),
      ),
    } as unknown as PrismaService;

    const mocks = {
      findByEmailWithCredentialsAndRoles: vi.fn(),
      createSession: vi.fn(),
      findActiveSessionsByUserId: vi.fn().mockResolvedValue([]),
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
      redisDel: vi.fn().mockResolvedValue(undefined),
      redisGetOrSet: vi.fn(
        async (_key: string, factory: () => Promise<unknown>) => factory(),
      ),
    };

    const redisService = {
      del: mocks.redisDel,
      getOrSet: mocks.redisGetOrSet,
    } as unknown as RedisService;

    const authUserRepo = {
      findByEmail: vi.fn(),
      findByPhone: vi.fn(),
      findByEmailWithCredentialsAndRoles:
        mocks.findByEmailWithCredentialsAndRoles,
      findByPhoneWithCredentialsAndRoles: vi.fn(),
      findByIdWithProfileAndRoles: vi.fn(),
      create: vi.fn(),
    } as unknown as AuthUserRepository;

    const authSessionRepo = {
      create: mocks.createSession,
      update: vi.fn(),
      findById: vi.fn(),
      findActiveByUserId: mocks.findActiveSessionsByUserId,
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

    const authCredentialRepo = {
      create: vi.fn(),
      upsertPassword: mocks.upsertPassword,
    } as unknown as AuthCredentialRepository;

    const jwtTokenService = new JwtTokenService(configService, jwtService);
    const tokenService = new AuthTokenService(
      jwtTokenService,
      prisma,
      redisService,
      authUserRepo,
      authSessionRepo,
      refreshTokenRepo,
    );

    const sessionService = new AuthSessionService(
      configService,
      prisma,
      redisService,
      authSessionRepo,
      refreshTokenRepo,
    );

    const passwordService = new AuthPasswordService(
      configService,
      prisma,
      redisService,
      authUserRepo,
      authCredentialRepo,
      authSessionRepo,
      refreshTokenRepo,
      authTokenRepo,
    );

    const authService = new AuthService(
      prisma,
      tokenService,
      authUserRepo,
      { create: vi.fn() } as unknown as UserProfileRepository,
      { create: vi.fn() } as unknown as UserIdentityRepository,
      authCredentialRepo,
      { upsertByCode: vi.fn() } as unknown as RoleRepository,
      { assignRole: vi.fn() } as unknown as UserRoleRepository,
    );

    return {
      authService,
      tokenService,
      sessionService,
      passwordService,
      mocks,
    };
  }

  it('creates a distinct session for each device login and invalidates sessions cache', async () => {
    const { authService, mocks } = buildServices();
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

    const ios = await authService.login(
      {
        email: 'alice@example.com',
        password: 'StrongPass123!',
        deviceName: 'iPhone',
        deviceId: 'dev-ios',
      },
      meta,
    );
    const web = await authService.login(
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
    expect(mocks.redisDel).toHaveBeenCalledWith('sessions:user:user-1');
  });

  it('revokes entire session and clears cache when a revoked refresh token is reused', async () => {
    const { tokenService, mocks } = buildServices();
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
      tokenService.refresh({
        sub: 'user-1',
        sid: 'session-1',
        jti: 'jti-1',
        type: 'refresh',
        rawRefreshToken,
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(mocks.revokeAllRefreshBySessionId).toHaveBeenCalled();
    expect(mocks.revokeSessionById).toHaveBeenCalled();
    expect(mocks.redisDel).toHaveBeenCalledWith(
      'session:session-1',
      'sessions:user:user-1',
    );
  });

  it('rejects invalid reset token and resets password + invalidates all session caches on valid token', async () => {
    const { passwordService, mocks } = buildServices();

    mocks.findValidAuthToken.mockResolvedValueOnce(null);
    await expect(
      passwordService.resetPassword({
        token: 'bad',
        newPassword: 'NewPassword123!',
      }),
    ).rejects.toThrow(BadRequestException);

    mocks.findActiveSessionsByUserId.mockResolvedValueOnce([
      { id: 'session-a' },
      { id: 'session-b' },
    ]);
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

    const result = await passwordService.resetPassword({
      token: 'good-token',
      newPassword: 'NewPassword123!',
    });

    expect(result.message).toContain('Password has been reset');
    expect(mocks.upsertPassword).toHaveBeenCalled();
    expect(mocks.markAuthTokenUsed).toHaveBeenCalled();
    expect(mocks.redisDel).toHaveBeenCalledWith(
      'session:session-a',
      'session:session-b',
      'sessions:user:user-1',
    );
  });

  it('logs out from all devices and clears cached session keys', async () => {
    const { sessionService, mocks } = buildServices();
    mocks.findActiveSessionsByUserId.mockResolvedValueOnce([
      { id: 'session-1' },
      { id: 'session-2' },
    ]);

    const res = await sessionService.logoutAllDevices({
      sub: 'user-1',
      email: 'alice@example.com',
      sid: 'session-1',
      deviceId: 'dev-1',
      roles: ['CUSTOMER'],
    });

    expect(res.revokedSessions).toBe(2);
    expect(mocks.redisDel).toHaveBeenCalledWith(
      'session:session-1',
      'session:session-2',
      'session:session-1',
      'sessions:user:user-1',
    );
  });
});
