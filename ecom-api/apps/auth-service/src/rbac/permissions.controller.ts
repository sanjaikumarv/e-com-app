import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  PERMISSION_CODES,
  PermissionsGuard,
  RequirePermissions,
  RolesGuard,
} from '../common/index.js';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
  type PermissionResponseDto,
} from '../dto/index.js';
import { PermissionsService } from './permissions.service.js';

@UseGuards(RolesGuard, PermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_CREATE)
  @Post()
  createPermission(
    @Body() dto: CreatePermissionDto,
  ): Promise<PermissionResponseDto> {
    return this.permissionsService.createPermission(dto);
  }

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_READ)
  @Get()
  listPermissions(): Promise<PermissionResponseDto[]> {
    return this.permissionsService.listPermissions();
  }

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_READ)
  @Get(':id')
  getPermission(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<PermissionResponseDto> {
    return this.permissionsService.getPermissionById(id);
  }

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_UPDATE)
  @Patch(':id')
  updatePermission(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePermissionDto,
  ): Promise<PermissionResponseDto> {
    return this.permissionsService.updatePermission(id, dto);
  }
}
