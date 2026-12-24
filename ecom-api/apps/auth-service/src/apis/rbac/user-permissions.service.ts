import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthEnv } from '../../config/env.schema';
import { buildScopeKey } from '../../common/utils/scope.util';
import type {
  EffectivePermissionItemDto,
  ScopeQueryDto,
  UserPermissionsResponseDto,
} from '../../dto/index';
import {
  PermissionEffect,
  RoleScopeType,
} from '../../generated/prisma/client';
import { CacheKeys, RedisService } from '@app/common';
import {
  AuthUserRepository,
  RolePermissionRepository,
  UserPermissionRepository,
  UserRoleRepository,
} from '../../repositories/index';

@Injectable()
export class UserPermissionsService {
  private readonly profileCacheTtlSec: number;

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly redisService: RedisService,
    private readonly authUserRepo: AuthUserRepository,
    private readonly userRoleRepo: UserRoleRepository,
    private readonly rolePermissionRepo: RolePermissionRepository,
    private readonly userPermissionRepo: UserPermissionRepository,
  ) {
    this.profileCacheTtlSec = configService.get('REDIS_PROFILE_TTL_SECONDS', {
      infer: true,
    });
  }

  getUserPermissions(
    userId: string,
    scope: ScopeQueryDto = { scopeType: RoleScopeType.GLOBAL },
  ): Promise<UserPermissionsResponseDto> {
    const scopeKey = buildScopeKey(scope.scopeType, scope.scopeId);

    return this.redisService.getOrSet(
      CacheKeys.userPermissions(userId, scopeKey),
      () => this.compute(userId, scope, scopeKey),
      this.profileCacheTtlSec,
    );
  }

  async getEffectivePermissionCodes(
    userId: string,
    scope: ScopeQueryDto = { scopeType: RoleScopeType.GLOBAL },
  ): Promise<Set<string>> {
    const result = await this.getUserPermissions(userId, scope);
    return new Set(result.permissions);
  }

  private async compute(
    userId: string,
    scope: ScopeQueryDto,
    scopeKey: string,
  ): Promise<UserPermissionsResponseDto> {
    const user = await this.authUserRepo.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userRoles = await this.userRoleRepo.findByUserIdWithRoles(
      userId,
      scopeKey,
    );
    const roleIds = [...new Set(userRoles.map((ur) => ur.roleId))];
    const roleCodes = [...new Set(userRoles.map((ur) => ur.role.code))];

    const [rolePermissions, userOverrides] = await Promise.all([
      this.rolePermissionRepo.findByRoleIdsWithPermissions(roleIds),
      this.userPermissionRepo.findActiveByUserIdWithPermissions(
        userId,
        scopeKey,
      ),
    ]);

    const allowed = new Map<string, EffectivePermissionItemDto>();
    const denied = new Set<string>();

    for (const rp of rolePermissions) {
      const p = rp.permission;
      allowed.set(p.code, {
        id: p.id,
        code: p.code,
        name: p.name,
        resource: p.resource,
        action: p.action,
        source: 'ROLE',
      });
    }

    const sortedOverrides = [...userOverrides].sort(
      (a, b) =>
        (a.scopeKey === 'GLOBAL' ? 0 : 1) - (b.scopeKey === 'GLOBAL' ? 0 : 1),
    );

    for (const up of sortedOverrides) {
      const p = up.permission;
      if (up.effect === PermissionEffect.DENY) {
        allowed.delete(p.code);
        denied.add(p.code);
      } else {
        denied.delete(p.code);
        allowed.set(p.code, {
          id: p.id,
          code: p.code,
          name: p.name,
          resource: p.resource,
          action: p.action,
          source: 'USER_OVERRIDE',
        });
      }
    }

    const details = [...allowed.values()].sort((a, b) =>
      a.code.localeCompare(b.code),
    );

    return {
      userId,
      scopeType: scope.scopeType,
      scopeId: scope.scopeId ?? null,
      scopeKey,
      roles: roleCodes,
      permissions: details.map((d) => d.code),
      details,
      denied: [...denied].sort((a, b) => a.localeCompare(b)),
    };
  }
}
