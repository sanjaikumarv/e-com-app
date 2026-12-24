import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthEnv } from '../../config/env.schema';
import type {
  AddRolePermissionsDto,
  CreateRoleDto,
  PermissionResponseDto,
  RolePermissionsResponseDto,
  RoleResponseDto,
} from '../../dto/index';
import type { Permission, Role } from '../../generated/prisma/client';
import { CacheKeys, RedisService } from '@app/common';
import {
  PermissionRepository,
  RolePermissionRepository,
  RoleRepository,
} from '../../repositories/index';

@Injectable()
export class RolesService {
  private readonly rbacCacheTtlSec: number;

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly redisService: RedisService,
    private readonly roleRepo: RoleRepository,
    private readonly permissionRepo: PermissionRepository,
    private readonly rolePermissionRepo: RolePermissionRepository,
  ) {
    this.rbacCacheTtlSec = configService.get('REDIS_RBAC_TTL_SECONDS', {
      infer: true,
    });
  }

  async createRole(dto: CreateRoleDto): Promise<RoleResponseDto> {
    const existing = await this.roleRepo.findByCode(dto.code);
    if (existing) {
      throw new ConflictException(`Role with code "${dto.code}" already exists`);
    }

    const role = await this.roleRepo.create({
      name: dto.name,
      code: dto.code,
      description: dto.description ?? null,
      isActive: dto.isActive,
      isSystem: false,
    });

    await this.redisService.del(CacheKeys.rolesList());

    return this.toRoleDto(role);
  }

  listRoles(): Promise<RoleResponseDto[]> {
    return this.redisService.getOrSet(
      CacheKeys.rolesList(),
      async () => {
        const roles = await this.roleRepo.findMany({
          orderBy: [{ isSystem: 'desc' }, { code: 'asc' }],
        });
        return roles.map((r) => this.toRoleDto(r));
      },
      this.rbacCacheTtlSec,
    );
  }

  async addRolePermissions(
    roleId: string,
    dto: AddRolePermissionsDto,
  ): Promise<RolePermissionsResponseDto> {
    const role = await this.roleRepo.findById(roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const uniquePermissionIds = [...new Set(dto.permissionIds)];
    const foundPermissions =
      await this.permissionRepo.findByIds(uniquePermissionIds);

    if (foundPermissions.length !== uniquePermissionIds.length) {
      const foundIds = new Set(foundPermissions.map((p) => p.id));
      const missingIds = uniquePermissionIds.filter((id) => !foundIds.has(id));
      throw new BadRequestException(
        `Unknown permissionIds: ${missingIds.join(', ')}`,
      );
    }

    const addedCount = await this.rolePermissionRepo.addPermissionsToRole(
      roleId,
      uniquePermissionIds,
    );

    await Promise.all([
      this.redisService.del(CacheKeys.rolePermissions(roleId)),
      this.redisService.delByPattern(CacheKeys.allUserPermissionsPattern()),
    ]);

    const rolePermissions =
      await this.rolePermissionRepo.findByRoleIdWithPermissions(roleId);

    return {
      roleId: role.id,
      roleCode: role.code,
      addedCount,
      permissions: rolePermissions.map((rp) =>
        this.toPermissionDto(rp.permission),
      ),
    };
  }

  getRolePermissions(roleId: string): Promise<RolePermissionsResponseDto> {
    return this.redisService.getOrSet(
      CacheKeys.rolePermissions(roleId),
      async () => {
        const role = await this.roleRepo.findById(roleId);
        if (!role) {
          throw new NotFoundException('Role not found');
        }

        const rolePermissions =
          await this.rolePermissionRepo.findByRoleIdWithPermissions(roleId);

        return {
          roleId: role.id,
          roleCode: role.code,
          permissions: rolePermissions.map((rp) =>
            this.toPermissionDto(rp.permission),
          ),
        };
      },
      this.rbacCacheTtlSec,
    );
  }

  async removeRolePermission(
    roleId: string,
    permissionId: string,
  ): Promise<RolePermissionsResponseDto> {
    const role = await this.roleRepo.findById(roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const deleted = await this.rolePermissionRepo.removePermissionFromRole(
      roleId,
      permissionId,
    );
    if (deleted === 0) {
      throw new NotFoundException('Permission is not assigned to this role');
    }

    await Promise.all([
      this.redisService.del(CacheKeys.rolePermissions(roleId)),
      this.redisService.delByPattern(CacheKeys.allUserPermissionsPattern()),
    ]);

    const rolePermissions =
      await this.rolePermissionRepo.findByRoleIdWithPermissions(roleId);

    return {
      roleId: role.id,
      roleCode: role.code,
      permissions: rolePermissions.map((rp) =>
        this.toPermissionDto(rp.permission),
      ),
    };
  }

  private toRoleDto(role: Role): RoleResponseDto {
    return {
      id: role.id,
      name: role.name,
      code: role.code,
      description: role.description,
      isSystem: role.isSystem,
      isActive: role.isActive,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }

  private toPermissionDto(permission: Permission): PermissionResponseDto {
    return {
      id: permission.id,
      name: permission.name,
      code: permission.code,
      resource: permission.resource,
      action: permission.action,
      description: permission.description,
      isActive: permission.isActive,
      createdAt: permission.createdAt,
      updatedAt: permission.updatedAt,
    };
  }
}
