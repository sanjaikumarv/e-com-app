import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthEnv } from '../../config/env.schema';
import { buildScopeKey } from '../../common/utils/scope.util';
import type {
  AssignUserPermissionDto,
  ListUsersQueryDto,
  PaginatedUsersResponseDto,
  ScopeQueryDto,
  UpdateProfileDto,
  UserListResponseDto,
  UserPermissionsResponseDto,
  UserProfileResponseDto,
  UserListInput,
  UserFilterInputType,
} from '../../dto';
import type { Prisma } from '../../generated/prisma/client.js';
import { CacheKeys, RedisService } from '@app/common';
import {
  AuthUserRepository,
  PermissionRepository,
  UserPermissionRepository,
  UserProfileRepository,
} from '../../repositories/index.js';
import { PermissionsService } from '../rbac/permissions.service.js';
import { SearchInputDto } from '../../utils/search/search.input.dto';
import { PaginationMapper } from '../../utils/search/pagination.mapper';
import { OrderMapper } from '../../utils/search/order.mapper';
import { FilterMapper } from '../../utils/search/filter.mapper';

@Injectable()
export class UsersService {
  private readonly profileCacheTtlSec: number;

  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly redisService: RedisService,
    private readonly authUserRepo: AuthUserRepository,
    private readonly userProfileRepo: UserProfileRepository,
    private readonly permissionRepo: PermissionRepository,
    private readonly userPermissionRepo: UserPermissionRepository,
    private readonly permissionsService: PermissionsService,
  ) {
    this.profileCacheTtlSec = configService.get('REDIS_PROFILE_TTL_SECONDS', {
      infer: true,
    });
  }

  async listUsers(
    query: ListUsersQueryDto,
  ): Promise<PaginatedUsersResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.AuthUserWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.isEmailVerified !== undefined) {
      where.isEmailVerified = query.isEmailVerified;
    }

    if (query.role) {
      where.userRoles = {
        some: {
          role: {
            code: query.role,
            isActive: true,
          },
        },
      };
    }

    if (query.search) {
      const search = query.search;
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        {
          profile: {
            firstName: { contains: search, mode: 'insensitive' },
          },
        },
        {
          profile: {
            lastName: { contains: search, mode: 'insensitive' },
          },
        },
      ];
    }

    const orderBy: Prisma.AuthUserOrderByWithRelationInput = {
      [query.sortBy ?? 'createdAt']: query.sortOrder ?? 'desc',
    };

    const { items, total } =
      await this.authUserRepo.findPaginatedWithProfileAndRoles({
        where,
        orderBy,
        skip,
        take: limit,
      });

    return {
      items: items.map((user) => ({
        id: user.id,
        email: user.email,
        phone: user.phone,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        status: user.status,
        firstName: user.profile?.firstName ?? null,
        lastName: user.profile?.lastName ?? null,
        avatarUrl: user.profile?.avatarUrl ?? null,
        roles: [
          ...new Set(
            user.userRoles
              .filter((ur) => ur.role.isActive)
              .map((ur) => ur.role.code),
          ),
        ],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
      pagination: {
        per_page: limit,
        page,
        found: items.length,
        total,
        total_pages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }

  getProfile(userId: string): Promise<UserProfileResponseDto> {
    return this.redisService.getOrSet(
      CacheKeys.userProfile(userId),
      async () => {
        const user =
          await this.authUserRepo.findByIdWithProfileAndRoles(userId);
        if (!user) {
          throw new NotFoundException('User not found');
        }

        return {
          id: user.id,
          email: user.email,
          phone: user.phone,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          status: user.status,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          profile: user.profile
            ? {
                firstName: user.profile.firstName,
                lastName: user.profile.lastName,
                avatarUrl: user.profile.avatarUrl,
                age: user.profile.age,
                DOB: user.profile.DOB,
                gender: user.profile.gender,
              }
            : null,
          roles: user.userRoles
            .filter((ur) => ur.role.isActive)
            .map((ur) => ({
              code: ur.role.code,
              name: ur.role.name,
              scopeType: ur.scopeType,
              scopeId: ur.scopeId,
              scopeKey: ur.scopeKey,
            })),
          addresses: user.addresses.map((address) => ({
            id: address.id,
            addressType: address.addressType,
            fullName: address.fullName,
            phone: address.phone,
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2,
            landmark: address.landmark,
            city: address.city,
            state: address.state,
            country: address.country,
            postalCode: address.postalCode,
            isDefault: address.isDefault,
          })),
        };
      },
      this.profileCacheTtlSec,
    );
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<UserProfileResponseDto> {
    if (
      dto.firstName === undefined &&
      dto.lastName === undefined &&
      dto.avatarUrl === undefined &&
      dto.age === undefined &&
      dto.DOB === undefined &&
      dto.gender === undefined
    ) {
      throw new BadRequestException(
        'At least one profile field must be provided',
      );
    }

    const user = await this.authUserRepo.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userProfileRepo.upsertByUserId(userId, {
      ...(dto.firstName !== undefined ? { firstName: dto.firstName } : {}),
      ...(dto.lastName !== undefined ? { lastName: dto.lastName } : {}),
      ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl } : {}),
      ...(dto.age !== undefined ? { age: dto.age } : {}),
      ...(dto.DOB !== undefined
        ? { DOB: dto.DOB ? new Date(dto.DOB) : null }
        : {}),
      ...(dto.gender !== undefined ? { gender: dto.gender } : {}),
    });

    await this.redisService.del(CacheKeys.userProfile(userId));

    return this.getProfile(userId);
  }

  getUserPermissions(
    userId: string,
    scope: ScopeQueryDto,
  ): Promise<UserPermissionsResponseDto> {
    return this.permissionsService.getUserPermissions(userId, scope);
  }

  async assignUserPermission(
    userId: string,
    dto: AssignUserPermissionDto,
    assignedBy: string,
  ): Promise<UserPermissionsResponseDto> {
    const [user, permission] = await Promise.all([
      this.authUserRepo.findById(userId),
      this.permissionRepo.findById(dto.permissionId),
    ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    const scopeKey = buildScopeKey(dto.scopeType, dto.scopeId);

    await this.userPermissionRepo.upsertUserPermission({
      userId,
      permissionId: dto.permissionId,
      effect: dto.effect,
      scopeType: dto.scopeType,
      scopeId: dto.scopeId ?? null,
      scopeKey,
      assignedBy,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
    });

    await this.redisService.delByPattern(
      CacheKeys.userPermissionsPattern(userId),
    );

    return this.permissionsService.getUserPermissions(userId, {
      scopeType: dto.scopeType,
      scopeId: dto.scopeId,
    });
  }

  async getUserList(
    dto: UserListInput,
    query: SearchInputDto,
  ): Promise<UserListResponseDto> {
    const pagination = PaginationMapper(query);
    const orderBy = OrderMapper(query);
    const filterInput = this.buildFilter(dto);

    const where = FilterMapper(filterInput, query);
    const [data, total] = await Promise.all([
      this.authUserRepo.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy,
      }),
      this.authUserRepo.count(where),
    ]);

    return {
      data,
      total,
      pagination,
    };
  }

  private buildFilter(body: UserListInput): UserFilterInputType {
    const filterInput: UserFilterInputType = body.filter
      ? { ...body.filter }
      : {};

    return filterInput;
  }
}
