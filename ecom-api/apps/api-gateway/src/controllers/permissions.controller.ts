import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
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
@Controller('permissions')
export class GatewayPermissionsController {
  constructor(
    @Inject(AUTH_SERVICE_CLIENT) private readonly authClient: ClientProxy,
  ) {}

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_CREATE)
  @Post()
  @ResponseMessage('Permission created successfully')
  createPermission(@Body() dto: Record<string, unknown>) {
    return sendRpc(this.authClient, AUTH_PATTERNS.PERMISSIONS_CREATE, dto);
  }

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_READ)
  @Get()
  @ResponseMessage('Permissions retrieved successfully')
  listPermissions() {
    return sendRpc(this.authClient, AUTH_PATTERNS.PERMISSIONS_LIST, {});
  }

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_READ)
  @Get(':id')
  @ResponseMessage('Permission retrieved successfully')
  getPermission(@Param('id', ParseUUIDPipe) id: string) {
    return sendRpc(this.authClient, AUTH_PATTERNS.PERMISSIONS_GET_BY_ID, {
      id,
    });
  }

  @RequirePermissions(PERMISSION_CODES.PERMISSIONS_UPDATE)
  @Patch(':id')
  @ResponseMessage('Permission updated successfully')
  updatePermission(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.PERMISSIONS_UPDATE, {
      id,
      dto,
    });
  }
}
