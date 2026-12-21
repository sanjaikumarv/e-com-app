import type { ConfigService } from '@nestjs/config';
import { vi } from 'vitest';
import type { AuthEnv } from '../config/env.schema.js';
import { PermissionEffect, RoleScopeType } from '../generated/prisma/client.js';
import type { RedisService } from '../redis/redis.service.js';
import type {
  AuthUserRepository,
  RolePermissionRepository,
  UserPermissionRepository,
  UserRoleRepository,
} from '../repositories/abstract/index.js';
import { UserPermissionsService } from './user-permissions.service.js';

describe('UserPermissionsService', () => {
  it('computes effective permissions with DENY overriding role ALLOW and scoped ALLOW overriding GLOBAL DENY', async () => {
    const configService = {
      get: (key: keyof AuthEnv) =>
        key === 'REDIS_RBAC_TTL_SECONDS' ? 600 : 300,
    } as unknown as ConfigService<AuthEnv, true>;

    const redisService = {
      getOrSet: vi.fn(
        async (_key: string, factory: () => Promise<unknown>) => factory(),
      ),
      del: vi.fn(),
      delByPattern: vi.fn(),
    } as unknown as RedisService;

    const authUserRepo = {
      findById: vi.fn().mockResolvedValue({ id: 'user-1' }),
    } as unknown as AuthUserRepository;
    const userRoleRepo = {
      findByUserIdWithRoles: vi.fn().mockResolvedValue([
        {
          roleId: 'role-seller',
          role: { code: 'SELLER', isActive: true },
        },
      ]),
    } as unknown as UserRoleRepository;

    const now = new Date();
    const permRead = {
      id: 'p-1',
      name: 'Read Products',
      code: 'products:read',
      resource: 'products',
      action: 'read',
      description: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    const permDelete = {
      id: 'p-2',
      name: 'Delete Products',
      code: 'products:delete',
      resource: 'products',
      action: 'delete',
      description: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    const permRefund = {
      id: 'p-3',
      name: 'Refund Orders',
      code: 'orders:refund',
      resource: 'orders',
      action: 'refund',
      description: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const rolePermissionRepo = {
      findByRoleIdsWithPermissions: vi.fn().mockResolvedValue([
        { permission: permRead },
        { permission: permDelete },
      ]),
    } as unknown as RolePermissionRepository;

    const userPermissionRepo = {
      findActiveByUserIdWithPermissions: vi.fn().mockResolvedValue([
        {
          effect: PermissionEffect.DENY,
          scopeKey: 'GLOBAL',
          permission: permDelete,
        },
        {
          effect: PermissionEffect.DENY,
          scopeKey: 'GLOBAL',
          permission: permRefund,
        },
        {
          effect: PermissionEffect.ALLOW,
          scopeKey: 'STORE:store-1',
          permission: permRefund,
        },
      ]),
    } as unknown as UserPermissionRepository;

    const service = new UserPermissionsService(
      configService,
      redisService,
      authUserRepo,
      userRoleRepo,
      rolePermissionRepo,
      userPermissionRepo,
    );

    const result = await service.getUserPermissions('user-1', {
      scopeType: RoleScopeType.STORE,
      scopeId: 'store-1',
    });

    expect(result.roles).toEqual(['SELLER']);
    expect(result.permissions).toEqual(['orders:refund', 'products:read']);
    expect(result.denied).toEqual(['products:delete']);
  });
});
