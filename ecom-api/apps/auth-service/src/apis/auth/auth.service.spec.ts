import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import type { Request, Response } from 'express';
import { vi } from 'vitest';
import {
  clearRefreshTokenCookie,
  setRefreshTokenCookie,
} from '../../common/utils/cookie.util';
import { sha256 } from '../../common/utils/hash.util';
import type { AuthEnv } from '../../config/env.schema';
import { AuthTokenType, UserStatus } from '../../generated/prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';
import type { RedisService } from '@app/common';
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
} from '../../repositories/index';
import { AuthService } from './auth.service';
import { AuthPasswordService } from './services/auth-password.service';
import { AuthSessionService } from './services/auth-session.service';
import { AuthTokenService } from './services/auth-token.service';
import { JwtTokenService } from './services/jwt-token.service';
import { extractRefreshToken } from './strategies/jwt-refresh.strategy';

function createConfigService(
  overrides: Partial<AuthEnv> = {},
): ConfigService<AuthEnv, true> {
  const values: AuthEnv = {
    NODE_ENV: 'test',
    PORT: 3000,
    AUTH_SERVICE_HOST: '127.0.0.1',
    AUTH_SERVICE_PORT: 4001,
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/test',
    JWT_ACCESS_SECRET: 'test-access-secret-123456',
    JWT_REFRESH_SECRET: 'test-refresh-secret-123456',
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '7d',
    PASSWORD_RESET_EXPIRES_IN: '30m',
    REFRESH_TOKEN_COOKIE_NAME: 'refreshToken',
    COOKIE_SECURE: undefined,
    COOKIE_SAME_SITE: 'lax',
    COOKIE_DOMAIN: undefined,
    COOKIE_PATH: '/api/auth',
    REDIS_ENABLED: false,
    REDIS_URL: 'redis://localhost:6379',
    REDIS_KEY_PREFIX: 'auth-service:',
    REDIS_DEFAULT_TTL_SECONDS: 300,
    REDIS_SESSION_TTL_SECONDS: 60,
    REDIS_PROFILE_TTL_SECONDS: 300,
    REDIS_RBAC_TTL_SECONDS: 600,
    ...overrides,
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
      findSessionById: vi.fn(),
      revokeSessionById: vi.fn().mockResolvedValue(1),
      revokeSessionByIdAndUserId: vi.fn().mockResolvedValue(1),
      revokeAllSessionsByUserId: vi.fn().mockResolvedValue(2),
      revokeAllSessionsByUserIdExceptSessionId: vi.fn().mockResolvedValue(2),
      createRefreshToken: vi.fn(),
      findRefreshByTokenHashWithSession: vi.fn(),
      revokeAllRefreshBySessionId: vi.fn().mockResolvedValue(1),
      revokeAllRefreshByUserId: vi.fn().mockResolvedValue(2),
      revokeAllRefreshByUserIdExceptSessionId: vi.fn().mockResolvedValue(2),
      upsertPassword: vi.fn(),
      findValidAuthToken: vi.fn(),
      markAuthTokenUsed: vi.fn(),
      redisDel: vi.fn().mockResolvedValue(undefined),
      redisGetOrSet: vi.fn(
        async (_key: string, factory: () => Promise<unknown>) => factory(),
      ),
      findRoleByCode: vi.fn(),
      assignRole: vi.fn().mockResolvedValue({}),
      createUser: vi.fn(),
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
      create: mocks.createUser,
    } as unknown as AuthUserRepository;

    const authSessionRepo = {
      create: mocks.createSession,
      update: vi.fn(),
      findById: mocks.findSessionById,
      findActiveByUserId: mocks.findActiveSessionsByUserId,
      revokeById: mocks.revokeSessionById,
      revokeByIdAndUserId: mocks.revokeSessionByIdAndUserId,
      revokeAllByUserId: mocks.revokeAllSessionsByUserId,
      revokeAllByUserIdExceptSessionId:
        mocks.revokeAllSessionsByUserIdExceptSessionId,
    } as unknown as AuthSessionRepository;

    const refreshTokenRepo = {
      create: mocks.createRefreshToken,
      findByTokenHashWithSession: mocks.findRefreshByTokenHashWithSession,
      markReplaced: vi.fn(),
      revokeAllBySessionId: mocks.revokeAllRefreshBySessionId,
      revokeAllByUserId: mocks.revokeAllRefreshByUserId,
      revokeAllByUserIdExceptSessionId:
        mocks.revokeAllRefreshByUserIdExceptSessionId,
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
      { findByCode: mocks.findRoleByCode } as unknown as RoleRepository,
      { assignRole: mocks.assignRole } as unknown as UserRoleRepository,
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

  it('logs out all other devices while keeping the current session active', async () => {
    const { sessionService, mocks } = buildServices();
    mocks.findActiveSessionsByUserId.mockResolvedValueOnce([
      { id: 'session-phone' },
      { id: 'session-mac' },
      { id: 'session-windows' },
    ]);

    const res = await sessionService.logoutOtherDevices({
      sub: 'user-1',
      email: 'alice@example.com',
      sid: 'session-phone',
      deviceId: 'dev-phone',
      roles: ['CUSTOMER'],
    });

    expect(res).toEqual({
      message: 'Logged out from all other devices',
      revokedSessions: 2,
    });
    expect(mocks.revokeAllRefreshByUserIdExceptSessionId).toHaveBeenCalledWith(
      'user-1',
      'session-phone',
      expect.any(Date),
      expect.anything(),
    );
    expect(mocks.revokeAllSessionsByUserIdExceptSessionId).toHaveBeenCalledWith(
      'user-1',
      'session-phone',
      expect.any(Date),
      expect.anything(),
    );
    expect(mocks.redisDel).toHaveBeenCalledWith(
      'session:session-mac',
      'session:session-windows',
      'sessions:user:user-1',
    );
  });

  it('revokes only the specified owned session and rejects foreign/missing sessions', async () => {
    const { sessionService, mocks } = buildServices();
    const caller = {
      sub: 'user-1',
      email: 'alice@example.com',
      sid: 'session-phone',
      deviceId: 'dev-phone',
      roles: ['CUSTOMER'],
    };

    mocks.findSessionById.mockResolvedValueOnce({
      id: 'session-mac',
      userId: 'user-1',
    });

    const res = await sessionService.revokeSessionById(caller, 'session-mac');
    expect(res).toEqual({
      message: 'Logged out from the specified device session',
      revokedSessions: 1,
    });
    expect(mocks.revokeAllRefreshBySessionId).toHaveBeenCalledWith(
      'session-mac',
      expect.any(Date),
      expect.anything(),
    );
    expect(mocks.revokeSessionByIdAndUserId).toHaveBeenCalledWith(
      'session-mac',
      'user-1',
      expect.any(Date),
      expect.anything(),
    );
    expect(mocks.redisDel).toHaveBeenCalledWith(
      'session:session-mac',
      'sessions:user:user-1',
    );

    mocks.findSessionById.mockResolvedValueOnce({
      id: 'session-other-user',
      userId: 'user-2',
    });
    await expect(
      sessionService.revokeSessionById(caller, 'session-other-user'),
    ).rejects.toThrow(NotFoundException);
  });

  it('sets and clears httpOnly refresh token cookies with configured options', () => {
    const cookie = vi.fn();
    const clearCookie = vi.fn();
    const res = { cookie, clearCookie } as unknown as Response;
    const prodConfig = createConfigService({
      NODE_ENV: 'production',
      COOKIE_SAME_SITE: 'none',
      COOKIE_DOMAIN: '.example.com',
    });

    setRefreshTokenCookie(res, 'rt-value', 3600, prodConfig);
    expect(cookie).toHaveBeenCalledWith('refreshToken', 'rt-value', {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/api/auth',
      domain: '.example.com',
      maxAge: 3_600_000,
    });

    clearRefreshTokenCookie(res, prodConfig);
    expect(clearCookie).toHaveBeenCalledWith('refreshToken', {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/api/auth',
      domain: '.example.com',
    });
  });

  it('extracts refresh token from cookie first, then body, then bearer header', () => {
    const reqFromCookie = {
      cookies: { refreshToken: 'cookie-rt' },
      body: { refreshToken: 'body-rt' },
      headers: { authorization: 'Bearer header-rt' },
    } as unknown as Request;
    expect(extractRefreshToken(reqFromCookie, 'refreshToken')).toBe(
      'cookie-rt',
    );

    const reqFromBody = {
      cookies: {},
      body: { refreshToken: 'body-rt' },
      headers: { authorization: 'Bearer header-rt' },
    } as unknown as Request;
    expect(extractRefreshToken(reqFromBody, 'refreshToken')).toBe('body-rt');

    const reqFromHeader = {
      cookies: {},
      body: {},
      headers: { authorization: 'Bearer header-rt' },
    } as unknown as Request;
    expect(extractRefreshToken(reqFromHeader, 'refreshToken')).toBe(
      'header-rt',
    );

    const reqMissing = {
      cookies: {},
      body: {},
      headers: {},
    } as unknown as Request;
    expect(extractRefreshToken(reqMissing, 'refreshToken')).toBeNull();
  });

  it('assigns an existing seeded role on registration and fails if role is missing', async () => {
    const { authService, mocks } = buildServices();
    mocks.createUser.mockResolvedValue({
      id: 'user-new',
      email: 'new@example.com',
      phone: null,
      status: UserStatus.ACTIVE,
    });
    mocks.createSession.mockResolvedValue({ id: 'session-new' });
    mocks.createRefreshToken.mockResolvedValue({});

    mocks.findRoleByCode.mockResolvedValueOnce(null);
    await expect(
      authService.registerCustomer(
        { email: 'new@example.com', password: 'StrongPassword123!' },
        meta,
      ),
    ).rejects.toThrow(InternalServerErrorException);
    expect(mocks.assignRole).not.toHaveBeenCalled();

    mocks.findRoleByCode.mockResolvedValueOnce({
      id: 'role-customer',
      code: 'CUSTOMER',
      isActive: true,
    });
    const result = await authService.registerCustomer(
      { email: 'new@example.com', password: 'StrongPassword123!' },
      meta,
    );
    expect(result.user.roles).toEqual(['CUSTOMER']);
    expect(mocks.assignRole).toHaveBeenCalledWith(
      {
        userId: 'user-new',
        roleId: 'role-customer',
        scopeType: 'GLOBAL',
        scopeKey: 'GLOBAL',
      },
      expect.anything(),
    );
  });

  it('creates a SELLER_STAFF user assigned by the seller without issuing a login session', async () => {
    const { authService, mocks } = buildServices();
    mocks.createUser.mockResolvedValueOnce({
      id: 'user-staff',
      email: 'staff@example.com',
      phone: null,
      status: UserStatus.ACTIVE,
    });
    mocks.findRoleByCode.mockResolvedValueOnce({
      id: 'role-seller-staff',
      code: 'SELLER_STAFF',
      isActive: true,
    });

    const staff = await authService.createSellerStaff(
      {
        email: 'staff@example.com',
        password: 'StrongPassword123!',
        firstName: 'Sam',
        storeId: '11111111-1111-4111-8111-111111111111',
      },
      'seller-1',
    );

    expect(staff).toEqual({
      id: 'user-staff',
      email: 'staff@example.com',
      phone: null,
      status: UserStatus.ACTIVE,
      firstName: 'Sam',
      lastName: null,
      roles: ['SELLER_STAFF'],
      assignedBy: 'seller-1',
      storeId: '11111111-1111-4111-8111-111111111111',
    });
    expect(mocks.createSession).not.toHaveBeenCalled();
    expect(mocks.assignRole).toHaveBeenCalledWith(
      {
        userId: 'user-staff',
        roleId: 'role-seller-staff',
        scopeType: 'STORE',
        scopeId: '11111111-1111-4111-8111-111111111111',
        scopeKey: 'STORE:11111111-1111-4111-8111-111111111111',
        assignedBy: 'seller-1',
      },
      expect.anything(),
    );
  });
});
