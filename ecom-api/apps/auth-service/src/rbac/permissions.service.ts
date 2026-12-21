import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthEnv } from '../config/env.schema.js';
import type {
  CreatePermissionDto,
  PermissionResponseDto,
  ScopeQueryDto,
  UpdatePermissionDto,
  UserPermissionsResponseDto,
} from '../dto/index.js';
import { RoleScopeType, type Permission } from '../generated/prisma/client.js';
import { CacheKeys, RedisService } from '../redis/index.js';
import { PermissionRepository } from '../repositories/abstract/index.js';
import { UserPermissionsService } from './user-permissions.service.js';

@Injectable()
export class PermissionsService {
  private readonly rbacCacheTtlSec: number;

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly redisService: RedisService,
    private readonly permissionRepo: PermissionRepository,
    private readonly userPermissionsService: UserPermissionsService,
  ) {
    this.rbacCacheTtlSec = configService.get('REDIS_RBAC_TTL_SECONDS', {
      infer: true,
    });
  }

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

    await this.redisService.del(CacheKeys.permissionsList());

    return this.toPermissionDto(permission);
  }

  listPermissions(): Promise<PermissionResponseDto[]> {
    return this.redisService.getOrSet(
      CacheKeys.permissionsList(),
      async () => {
        const permissions = await this.permissionRepo.findMany({
          orderBy: [{ resource: 'asc' }, { action: 'asc' }],
        });
        return permissions.map((p) => this.toPermissionDto(p));
      },
      this.rbacCacheTtlSec,
    );
  }

  getPermissionById(id: string): Promise<PermissionResponseDto> {
    return this.redisService.getOrSet(
      CacheKeys.permissionById(id),
      async () => {
        const permission = await this.permissionRepo.findById(id);
        if (!permission) {
          throw new NotFoundException('Permission not found');
        }
        return this.toPermissionDto(permission);
      },
      this.rbacCacheTtlSec,
    );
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

    await Promise.all([
      this.redisService.del(
        CacheKeys.permissionsList(),
        CacheKeys.permissionById(id),
      ),
      this.redisService.delByPattern(CacheKeys.allRolePermissionsPattern()),
      this.redisService.delByPattern(CacheKeys.allUserPermissionsPattern()),
    ]);

    return this.toPermissionDto(updated);
  }

  getUserPermissions(
    userId: string,
    scope: ScopeQueryDto = { scopeType: RoleScopeType.GLOBAL },
  ): Promise<UserPermissionsResponseDto> {
    return this.userPermissionsService.getUserPermissions(userId, scope);
  }

  getEffectivePermissionCodes(
    userId: string,
    scope: ScopeQueryDto = { scopeType: RoleScopeType.GLOBAL },
  ): Promise<Set<string>> {
    return this.userPermissionsService.getEffectivePermissionCodes(
      userId,
      scope,
    );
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
