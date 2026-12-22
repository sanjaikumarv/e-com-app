import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { RoleScopeType } from '../generated/prisma/client';

export class ScopeQueryDto {
  @IsOptional()
  @IsEnum(RoleScopeType)
  scopeType: RoleScopeType = RoleScopeType.GLOBAL;

  @ValidateIf((o: ScopeQueryDto) => o.scopeType !== RoleScopeType.GLOBAL)
  @IsUUID()
  scopeId?: string;
}

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;
}

export interface MessageResponseDto {
  message: string;
}

export interface RevokedSessionsResponseDto {
  message: string;
  revokedSessions: number;
}

export interface PaginationMetaDto {
  per_page: number;
  page: number;
  found: number;
  total: number;
  total_pages: number;
}
