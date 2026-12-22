import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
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
import { PaginationQueryDto } from './common.dto';
import { Pagination } from '../utils/search/pagination.mapper';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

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

export type UserFilterInputType = GetUserListFilterDto & {
  createdAt?: {
    gte: Date;
    lte: Date;
  };
};

export class UserListInput {
  @IsOptional()
  @ValidateNested()
  @Type(() => GetUserListFilterDto)
  filter?: GetUserListFilterDto;
}

export class GetUserListFilterDto {
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}
