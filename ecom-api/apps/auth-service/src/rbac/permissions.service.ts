import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { buildScopeKey } from '../common/utils/scope.util.js';
import type {
  AddRolePermissionsDto,
  CreatePermissionDto,
  CreateRoleDto,
  EffectivePermissionItemDto,
  PermissionResponseDto,
  RolePermissionsResponseDto,
  RoleResponseDto,
  ScopeQueryDto,
  UpdatePermissionDto,
  UserPermissionsResponseDto,
} from '../dto/index.js';
import {
  PermissionEffect,
  RoleScopeType,
  type Permission,
  type Role,
} from '../generated/prisma/client.js';
import {
  AuthUserRepository,
  PermissionRepository,
  RolePermissionRepository,
  RoleRepository,
  UserPermissionRepository,
  UserRoleRepository,
} from '../repositories/abstract/index.js';

@Injectable()
export class PermissionsService {
  constructor(
    private readonly authUserRepo: AuthUserRepository,
    private readonly roleRepo: RoleRepository,
    private readonly permissionRepo: PermissionRepository,
    private readonly userRoleRepo: UserRoleRepository,
    private readonly rolePermissionRepo: RolePermissionRepository,
    private readonly userPermissionRepo: UserPermissionRepository,
  ) {}

  async createPermission(
    dto: CreatePermissionDto,
  ): Promise<PermissionResponseDto> {
    const existing = await this.permissionRepo.findByCode(dto.code);
    if (existing) {
      throw new ConflictException(
        `Permission with code "${dto.code}" already exists`,
      );
    }

    const permission = await this.permissionRepo.create({
      name: dto.name,
      code: dto.code,
      resource: dto.resource,
      action: dto.action,
      description: dto.description ?? null,
      isActive: dto.isActive,
    });

    return this.toPermissionDto(permission);
  }

  async listPermissions(): Promise<PermissionResponseDto[]> {
    const permissions = await this.permissionRepo.findMany({
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });
    return permissions.map((p) => this.toPermissionDto(p));
  }

  async getPermissionById(id: string): Promise<PermissionResponseDto> {
    const permission = await this.permissionRepo.findById(id);
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }
    return this.toPermissionDto(permission);
  }

  async updatePermission(
    id: string,
    dto: UpdatePermissionDto,
  ): Promise<PermissionResponseDto> {
    if (
      dto.name === undefined &&
      dto.code === undefined &&
      dto.resource === undefined &&
      dto.action === undefined &&
      dto.description === undefined &&
      dto.isActive === undefined
    ) {
      throw new BadRequestException(
        'At least one permission field must be provided',
      );
    }

    const existing = await this.permissionRepo.findById(id);
    if (!existing) {
      throw new NotFoundException('Permission not found');
    }

    if (dto.code && dto.code !== existing.code) {
      const codeTaken = await this.permissionRepo.findByCode(dto.code);
      if (codeTaken) {
        throw new ConflictException(
          `Permission with code "${dto.code}" already exists`,
        );
      }
    }

    const updated = await this.permissionRepo.update(
      { id },
      {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.code !== undefined ? { code: dto.code } : {}),
        ...(dto.resource !== undefined ? { resource: dto.resource } : {}),
        ...(dto.action !== undefined ? { action: dto.action } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    );

    return this.toPermissionDto(updated);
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

    return this.toRoleDto(role);
  }

  async listRoles(): Promise<RoleResponseDto[]> {
    const roles = await this.roleRepo.findMany({
      orderBy: [{ isSystem: 'desc' }, { code: 'asc' }],
    });
    return roles.map((r) => this.toRoleDto(r));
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

  async getRolePermissions(roleId: string): Promise<RolePermissionsResponseDto> {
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

  async getUserPermissions(
    userId: string,
    scope: ScopeQueryDto = { scopeType: RoleScopeType.GLOBAL },
  ): Promise<UserPermissionsResponseDto> {
    const user = await this.authUserRepo.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const scopeKey = buildScopeKey(scope.scopeType, scope.scopeId);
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

    // Apply GLOBAL overrides first, then more-specific scope overrides so specific scope wins.
    const sortedOverrides = [...userOverrides].sort((a, b) => {
      const aRank = a.scopeKey === 'GLOBAL' ? 0 : 1;
      const bRank = b.scopeKey === 'GLOBAL' ? 0 : 1;
      return aRank - bRank;
    });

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

  async getEffectivePermissionCodes(
    userId: string,
    scope: ScopeQueryDto = { scopeType: RoleScopeType.GLOBAL },
  ): Promise<Set<string>> {
    const result = await this.getUserPermissions(userId, scope);
    return new Set(result.permissions);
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
}
