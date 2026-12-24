import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { UserStatus } from '../generated/prisma/client';
import { PaginationQueryDto, type PaginationMetaDto } from './common.dto';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const trimLowerString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

const PHONE_REGEX = /^\+?[1-9]\d{6,14}$/;

class DeviceInfoDto {
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  deviceName?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  deviceId?: string;
}

class BaseRegisterDto extends DeviceInfoDto {
  @Transform(trimLowerString)
  @IsEmail()
  email!: string;

  @IsOptional()
  @Transform(trimString)
  @Matches(PHONE_REGEX, { message: 'Invalid phone number format' })
  phone?: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(128, { message: 'Password must be at most 128 characters' })
  password!: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName?: string;
}

export class RegisterCustomerDto extends BaseRegisterDto {}

export class RegisterSellerDto extends BaseRegisterDto {}

export class CreateSellerStaffDto extends BaseRegisterDto {
  @IsOptional()
  @IsUUID()
  storeId?: string;
}

export class LoginDto extends DeviceInfoDto {
  @ValidateIf((o: LoginDto) => !o.phone || o.email !== undefined)
  @Transform(trimLowerString)
  @IsEmail({}, { message: 'Provide a valid email or phone number' })
  email?: string;

  @ValidateIf((o: LoginDto) => !o.email || o.phone !== undefined)
  @Transform(trimString)
  @Matches(PHONE_REGEX, { message: 'Invalid phone number format' })
  phone?: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  @MaxLength(128)
  password!: string;
}

export class RefreshTokenDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'refreshToken must not be empty' })
  refreshToken?: string;
}

export class ForgotPasswordDto {
  @Transform(trimLowerString)
  @IsEmail()
  email!: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Reset token is required' })
  token!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(128, { message: 'Password must be at most 128 characters' })
  newPassword!: string;
}

export class LogoutCurrentDeviceDto {
  @IsOptional()
  @IsUUID()
  sessionId?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  deviceId?: string;
}

export interface AuthUserSummaryDto {
  id: string;
  email: string | null;
  phone: string | null;
  status: UserStatus;
  firstName: string | null;
  lastName: string | null;
  roles: string[];
}

export interface AuthTokensResponseDto {
  message: string;
  success: boolean;
  data: {
    tokenType: 'Bearer';
    accessToken: string;
    accessTokenExpiresIn: number;
    refreshToken: string;
    refreshTokenExpiresIn: number;
    sessionId: string;
    user: AuthUserSummaryDto;
  };
}

export interface ForgotPasswordResponseDto {
  message: string;
  /** Returned only outside production for local testing. */
  resetToken?: string;
}

export interface ActiveSessionResponseDto {
  id: string;
  deviceName: string | null;
  deviceId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: Date;
  createdAt: Date;
}

export class ListSessionsQueryDto extends PaginationQueryDto {}

export interface PaginatedSessionsResponseDto {
  items: ActiveSessionResponseDto[];
  pagination: PaginationMetaDto;
}

export interface CreatedStaffResponseDto {
  message: string;
  success: boolean;
  data: {
    assignedBy: string;
    storeId: string | null;
  } & AuthUserSummaryDto;
}
