import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { PERMISSION_CODES } from '../common/constants/auth.constants';
import {
  AUTH_PATTERNS,
  AUTH_SERVICE_CLIENT,
} from '../common/constants/services.constants';
import {
  RequirePermissions,
  ResponseMessage,
} from '../common/decorators/index';
import { GatewayPermissionsGuard } from '../common/guards/gateway-permissions.guard';
import { GatewayRolesGuard } from '../common/guards/gateway-roles.guard';
import { sendRpc } from '../common/utils/rpc-client.util';

@UseGuards(GatewayRolesGuard, GatewayPermissionsGuard)
@Controller('roles')
export class GatewayRolesController {
  constructor(
    @Inject(AUTH_SERVICE_CLIENT) private readonly authClient: ClientProxy,
  ) {}

  @RequirePermissions(PERMISSION_CODES.ROLES_CREATE)
  @Post()
  @ResponseMessage('Role created successfully')
  createRole(@Body() dto: Record<string, unknown>) {
    return sendRpc(this.authClient, AUTH_PATTERNS.ROLES_CREATE, dto);
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_READ)
  @Get()
  @ResponseMessage('Roles retrieved successfully')
  listRoles() {
    return sendRpc(this.authClient, AUTH_PATTERNS.ROLES_LIST, {});
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS)
  @Post(':roleId/permissions')
  @ResponseMessage('Role permissions added successfully')
  addRolePermissions(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.ROLES_ADD_PERMISSIONS, {
      roleId,
      dto,
    });
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_READ)
  @Get(':roleId/permissions')
  @ResponseMessage('Role permissions retrieved successfully')
  getRolePermissions(@Param('roleId', ParseUUIDPipe) roleId: string) {
    return sendRpc(this.authClient, AUTH_PATTERNS.ROLES_GET_PERMISSIONS, {
      roleId,
    });
  }

  @RequirePermissions(PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS)
  @Delete(':roleId/permissions/:permissionId')
  @ResponseMessage('Role permission removed successfully')
  removeRolePermission(
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Param('permissionId', ParseUUIDPipe) permissionId: string,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.ROLES_REMOVE_PERMISSION, {
      roleId,
      permissionId,
    });
  }
}
