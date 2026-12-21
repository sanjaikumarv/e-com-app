import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

const CODE_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9:._-]*$/;
const CODE_MESSAGE =
  'Code must start with alphanumeric and contain only letters, numbers, :, ., _, or -';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const trimLowerString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

const trimUpperString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

export class CreatePermissionDto {
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(CODE_REGEX, { message: CODE_MESSAGE })
  code!: string;

  @Transform(trimLowerString)
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  resource!: string;

  @Transform(trimLowerString)
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  action!: string;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive = true;
}

export class UpdatePermissionDto {
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(CODE_REGEX, { message: CODE_MESSAGE })
  code?: string;

  @IsOptional()
  @Transform(trimLowerString)
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  resource?: string;

  @IsOptional()
  @Transform(trimLowerString)
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  action?: string;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateRoleDto {
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @Transform(trimUpperString)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Matches(CODE_REGEX, { message: CODE_MESSAGE })
  code!: string;

  @IsOptional()
  @ValidateIf((_o, value) => value !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive = true;
}

export class AddRolePermissionsDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one permissionId is required' })
  @ArrayMaxSize(100)
  @IsUUID('all', { each: true })
  permissionIds!: string[];
}

export interface PermissionResponseDto {
  id: string;
  name: string;
  code: string;
  resource: string;
  action: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleResponseDto {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RolePermissionsResponseDto {
  roleId: string;
  roleCode: string;
  addedCount?: number;
  permissions: PermissionResponseDto[];
}
