import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import {
  PERMISSION_CODES,
  SYSTEM_ROLE_CODES,
  USER_PERMISSION_CODES,
} from '../common/constants/auth.constants';
import {
  AUTH_PATTERNS,
  AUTH_SERVICE_CLIENT,
} from '../common/constants/services.constants';
import {
  CurrentUser,
  RequirePermissions,
  ResponseMessage,
  Roles,
} from '../common/decorators/index';
import { GatewayPermissionsGuard } from '../common/guards/gateway-permissions.guard';
import { GatewayRolesGuard } from '../common/guards/gateway-roles.guard';
import type { AuthenticatedUser } from '../common/interfaces/api.interface';
import { sendRpc } from '../common/utils/rpc-client.util';

@Controller('users')
export class GatewayUsersController {
  constructor(
    @Inject(AUTH_SERVICE_CLIENT) private readonly authClient: ClientProxy,
  ) {}

  @UseGuards(GatewayRolesGuard, GatewayPermissionsGuard)
  @Roles(SYSTEM_ROLE_CODES.ADMIN, SYSTEM_ROLE_CODES.SUPER_ADMIN)
  @RequirePermissions(USER_PERMISSION_CODES.READ)
  @Get()
  @ResponseMessage('Users retrieved successfully')
  listUsers(@Query() query: Record<string, unknown>) {
    return sendRpc(this.authClient, AUTH_PATTERNS.USERS_LIST, query);
  }

  @Get('me/profile')
  @ResponseMessage('User profile retrieved successfully')
  getMyProfile(@CurrentUser('sub') userId: string) {
    return sendRpc(this.authClient, AUTH_PATTERNS.USERS_GET_PROFILE, {
      userId,
    });
  }

  @Patch('me/profile')
  @ResponseMessage('User profile updated successfully')
  updateMyProfile(
    @CurrentUser('sub') userId: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.USERS_UPDATE_PROFILE, {
      userId,
      dto,
    });
  }

  @Get('me/permissions')
  @ResponseMessage('User permissions retrieved successfully')
  getMyPermissions(
    @CurrentUser('sub') userId: string,
    @Query() scope: Record<string, unknown>,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.USERS_GET_PERMISSIONS, {
      userId,
      scope,
    });
  }

  @UseGuards(GatewayRolesGuard, GatewayPermissionsGuard)
  @RequirePermissions(PERMISSION_CODES.USERS_READ_PERMISSIONS)
  @Get(':userId/permissions')
  @ResponseMessage('User permissions retrieved successfully')
  getUserPermissions(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() scope: Record<string, unknown>,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.USERS_GET_PERMISSIONS, {
      userId,
      scope,
    });
  }

  @UseGuards(GatewayRolesGuard, GatewayPermissionsGuard)
  @RequirePermissions(PERMISSION_CODES.USERS_MANAGE_PERMISSIONS)
  @Post(':userId/permissions')
  @ResponseMessage('User permission updated successfully')
  assignUserPermission(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: Record<string, unknown>,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.USERS_ASSIGN_PERMISSION, {
      userId,
      dto,
      actorId: actor.sub,
    });
  }

  @UseGuards(GatewayRolesGuard, GatewayPermissionsGuard)
  @RequirePermissions(PERMISSION_CODES.PRODUCTS_READ)
  @Post('/list')
  @ResponseMessage('User list fetched successfully')
  userList(
    @Body() dto: Record<string, unknown>,
    @Query() query: Record<string, unknown>,
  ) {
    return sendRpc(this.authClient, AUTH_PATTERNS.USERS_FILTER_LIST, {
      dto,
      query,
    });
  }
}
