import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  AddressType,
  Gender,
  PermissionEffect,
  RoleScopeType,
  UserStatus,
} from '../generated/prisma/client';
import { PaginationQueryDto, type PaginationMetaDto } from './common.dto';
import { Pagination } from '../utils/search/pagination.mapper';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const trimUpperString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

const booleanQueryTransform = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  if (value === true || value === 'true' || value === '1') {
    return true;
  }
  if (value === false || value === 'false' || value === '0') {
    return false;
  }
  return value;
};

export const USER_SORT_FIELDS = ['createdAt', 'email', 'status'] as const;
export type UserSortField = (typeof USER_SORT_FIELDS)[number];

export class ListUsersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @Transform(trimUpperString)
  @IsString()
  @MaxLength(100)
  role?: string;

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @IsOptional()
  @Transform(booleanQueryTransform)
  @IsBoolean()
  isEmailVerified?: boolean;

  @IsOptional()
  @IsIn(USER_SORT_FIELDS)
  sortBy: UserSortField = 'createdAt';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc' = 'desc';
}

export class UpdateProfileDto {
  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName?: string | null;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName?: string | null;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @IsUrl()
  @MaxLength(500)
  avatarUrl?: string | null;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @IsInt()
  @Min(1)
  @Max(150)
  age?: number | null;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @IsISO8601()
  DOB?: string | null;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @IsEnum(Gender)
  gender?: Gender | null;
}

export class AssignUserPermissionDto {
  @IsUUID()
  permissionId!: string;

  @IsOptional()
  @IsEnum(PermissionEffect)
  effect: PermissionEffect = PermissionEffect.ALLOW;

  @IsOptional()
  @IsEnum(RoleScopeType)
  scopeType: RoleScopeType = RoleScopeType.GLOBAL;

  @ValidateIf(
    (o: AssignUserPermissionDto) => o.scopeType !== RoleScopeType.GLOBAL,
  )
  @IsUUID()
  scopeId?: string;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @IsISO8601()
  expiresAt?: string | null;
}

export interface UserAddressResponseDto {
  id: string;
  addressType: AddressType;
  fullName: string | null;
  phone: string | null;
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

export interface UserListDto {
  status: UserStatus;
  email: string | null;
  id: string;
  phone: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfileResponseDto {
  id: string;
  email: string | null;
  phone: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
  profile: {
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
    age: number | null;
    DOB: Date | null;
    gender: Gender | null;
  } | null;
  roles: Array<{
    code: string;
    name: string;
    scopeType: RoleScopeType;
    scopeId: string | null;
    scopeKey: string;
  }>;
  addresses: UserAddressResponseDto[];
}

export interface UserListResponseDto {
  data: UserListDto[];
  total: number;
  pagination: Pagination;
}

export interface EffectivePermissionItemDto {
  id: string;
  code: string;
  name: string;
  resource: string;
  action: string;
  source: 'ROLE' | 'USER_OVERRIDE';
}

export interface UserPermissionsResponseDto {
  userId: string;
  scopeType: RoleScopeType;
  scopeId: string | null;
  scopeKey: string;
  roles: string[];
  permissions: string[];
  details: EffectivePermissionItemDto[];
  denied: string[];
}

export interface AdminUserListItemDto {
  id: string;
  email: string | null;
  phone: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: UserStatus;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  roles: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedUsersResponseDto {
  items: AdminUserListItemDto[];
  pagination: PaginationMetaDto;
}

export type UserFilterInputType = GetUserListFilterDto & {
  createdAt?: {
    gte: Date;
    lte: Date;
  };
};

export class GetUserListFilterDto {
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}

export class UserListInput {
  @IsOptional()
  @ValidateNested()
  @Type(() => GetUserListFilterDto)
  filter?: GetUserListFilterDto;
}
