import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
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
  AddRolePermissionsDto,
  CreateRoleDto,
  type RolePermissionsResponseDto,
  type RoleResponseDto,
} from '../dto/index.js';
import { PermissionsService } from './permissions.service.js';

@UseGuards(RolesGuard, PermissionsGuard)
@Controller('roles')
export class RolesController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @RequirePermissions(PERMISSION_CODES.ROLES_CREATE)
  @Post()
  createRole(@Body() dto: CreateRoleDto): Promise<RoleResponseDto> {
    return this.permissionsService.createRole(dto);
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_READ)
  @Get()
  listRoles(): Promise<RoleResponseDto[]> {
    return this.permissionsService.listRoles();
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS)
  @Post(':roleId/permissions')
  addRolePermissions(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Body() dto: AddRolePermissionsDto,
  ): Promise<RolePermissionsResponseDto> {
    return this.permissionsService.addRolePermissions(roleId, dto);
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_READ)
  @Get(':roleId/permissions')
  getRolePermissions(
    @Param('roleId', ParseUUIDPipe) roleId: string,
  ): Promise<RolePermissionsResponseDto> {
    return this.permissionsService.getRolePermissions(roleId);
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS)
  @Delete(':roleId/permissions/:permissionId')
  removeRolePermission(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Param('permissionId', ParseUUIDPipe) permissionId: string,
  ): Promise<RolePermissionsResponseDto> {
    return this.permissionsService.removeRolePermission(roleId, permissionId);
  }
}
