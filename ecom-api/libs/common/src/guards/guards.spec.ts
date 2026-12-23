import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ClientProxy } from '@nestjs/microservices';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthGuard } from './auth.guard';
import { PermissionGuard } from './permission.guard';
import { RoleGuard } from './role.guard';

function createMockContext(request: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('Shared Guards', () => {
  describe('AuthGuard', () => {
    it('allows public routes without token', async () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(true),
      } as unknown as Reflector;
      const authClient = { send: vi.fn() } as unknown as ClientProxy;
      const guard = new AuthGuard(reflector, authClient);

      const result = await guard.canActivate(createMockContext({ headers: {} }));
      expect(result).toBe(true);
    });

    it('throws UnauthorizedException when token is missing', async () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const authClient = { send: vi.fn() } as unknown as ClientProxy;
      const guard = new AuthGuard(reflector, authClient);

      await expect(
        guard.canActivate(createMockContext({ headers: {} })),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('attaches user to request when token is valid', async () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const user = { sub: 'u1', email: 'a@b.com', roles: ['admin'] };
      const authClient = {
        send: vi.fn().mockReturnValue(of(user)),
      } as unknown as ClientProxy;
      const guard = new AuthGuard(reflector, authClient);
      const request: Record<string, unknown> = {
        headers: { authorization: 'Bearer valid-token' },
      };

      const result = await guard.canActivate(createMockContext(request));
      expect(result).toBe(true);
      expect(request.user).toEqual(user);
    });

    it('throws UnauthorizedException when authClient errors', async () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const authClient = {
        send: vi.fn().mockReturnValue(throwError(() => new Error('rpc error'))),
      } as unknown as ClientProxy;
      const guard = new AuthGuard(reflector, authClient);

      await expect(
        guard.canActivate(
          createMockContext({ headers: { authorization: 'Bearer bad' } }),
        ),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('RoleGuard', () => {
    it('allows when no roles are required', () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(undefined),
      } as unknown as Reflector;
      const guard = new RoleGuard(reflector);

      expect(guard.canActivate(createMockContext({}))).toBe(true);
    });

    it('allows when user has a required role', () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(['admin', 'manager']),
      } as unknown as Reflector;
      const guard = new RoleGuard(reflector);

      expect(
        guard.canActivate(
          createMockContext({ user: { sub: 'u1', roles: ['manager'] } }),
        ),
      ).toBe(true);
    });

    it('throws ForbiddenException when user lacks required role', () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(['admin']),
      } as unknown as Reflector;
      const guard = new RoleGuard(reflector);

      expect(() =>
        guard.canActivate(
          createMockContext({ user: { sub: 'u1', roles: ['customer'] } }),
        ),
      ).toThrow(ForbiddenException);
    });
  });

  describe('PermissionGuard', () => {
    it('allows when no permissions are required', async () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(undefined),
      } as unknown as Reflector;
      const guard = new PermissionGuard(reflector);

      await expect(guard.canActivate(createMockContext({}))).resolves.toBe(
        true,
      );
    });

    it('allows when user.permissions includes all required permissions', async () => {
      const reflector = {
        getAllAndOverride: vi
          .fn()
          .mockReturnValue(['products:read', 'products:write']),
      } as unknown as Reflector;
      const guard = new PermissionGuard(reflector);

      await expect(
        guard.canActivate(
          createMockContext({
            user: {
              sub: 'u1',
              roles: [],
              permissions: ['products:read', 'products:write', 'orders:read'],
            },
          }),
        ),
      ).resolves.toBe(true);
    });

    it('falls back to authClient RPC when user.permissions is not present', async () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(['products:write']),
      } as unknown as Reflector;
      const authClient = {
        send: vi.fn().mockReturnValue(of({ allowed: true })),
      } as unknown as ClientProxy;
      const guard = new PermissionGuard(reflector, authClient);

      await expect(
        guard.canActivate(
          createMockContext({ user: { sub: 'u1', roles: [] } }),
        ),
      ).resolves.toBe(true);
    });

    it('throws ForbiddenException when permissions are insufficient', async () => {
      const reflector = {
        getAllAndOverride: vi.fn().mockReturnValue(['products:delete']),
      } as unknown as Reflector;
      const guard = new PermissionGuard(reflector);

      await expect(
        guard.canActivate(
          createMockContext({
            user: { sub: 'u1', roles: [], permissions: ['products:read'] },
          }),
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
