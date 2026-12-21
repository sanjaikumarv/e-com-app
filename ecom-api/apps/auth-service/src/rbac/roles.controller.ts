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
  ResponseMessage,
  RolesGuard,
} from '../common/index.js';
import {
  AddRolePermissionsDto,
  CreateRoleDto,
  type RolePermissionsResponseDto,
  type RoleResponseDto,
} from '../dto/index.js';
import { RolesService } from './roles.service.js';

@UseGuards(RolesGuard, PermissionsGuard)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @RequirePermissions(PERMISSION_CODES.ROLES_CREATE)
  @Post()
  @ResponseMessage('Role created successfully')
  createRole(@Body() dto: CreateRoleDto): Promise<RoleResponseDto> {
    return this.rolesService.createRole(dto);
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_READ)
  @Get()
  @ResponseMessage('Roles retrieved successfully')
  listRoles(): Promise<RoleResponseDto[]> {
    return this.rolesService.listRoles();
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS)
  @Post(':roleId/permissions')
  @ResponseMessage('Role permissions added successfully')
  addRolePermissions(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Body() dto: AddRolePermissionsDto,
  ): Promise<RolePermissionsResponseDto> {
    return this.rolesService.addRolePermissions(roleId, dto);
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_READ)
  @Get(':roleId/permissions')
  @ResponseMessage('Role permissions retrieved successfully')
  getRolePermissions(
    @Param('roleId', ParseUUIDPipe) roleId: string,
  ): Promise<RolePermissionsResponseDto> {
    return this.rolesService.getRolePermissions(roleId);
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS)
  @Delete(':roleId/permissions/:permissionId')
  @ResponseMessage('Role permission removed successfully')
  removeRolePermission(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Param('permissionId', ParseUUIDPipe) permissionId: string,
  ): Promise<RolePermissionsResponseDto> {
    return this.rolesService.removeRolePermission(roleId, permissionId);
  }
}
