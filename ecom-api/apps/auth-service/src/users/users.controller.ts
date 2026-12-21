import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  CurrentUser,
  PERMISSION_CODES,
  PermissionsGuard,
  RequirePermissions,
  ResponseMessage,
  RolesGuard,
  type AuthenticatedUser,
} from '../common/index.js';
import {
  AssignUserPermissionDto,
  ScopeQueryDto,
  UpdateProfileDto,
  type UserPermissionsResponseDto,
  type UserProfileResponseDto,
} from '../dto/index.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me/profile')
  @ResponseMessage('User profile retrieved successfully')
  getMyProfile(
    @CurrentUser('sub') userId: string,
  ): Promise<UserProfileResponseDto> {
    return this.usersService.getProfile(userId);
  }

  @Patch('me/profile')
  @ResponseMessage('User profile updated successfully')
  updateMyProfile(
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserProfileResponseDto> {
    return this.usersService.updateProfile(userId, dto);
  }

  @Get('me/permissions')
  @ResponseMessage('User permissions retrieved successfully')
  getMyPermissions(
    @CurrentUser('sub') userId: string,
    @Query() scope: ScopeQueryDto,
  ): Promise<UserPermissionsResponseDto> {
    return this.usersService.getUserPermissions(userId, scope);
  }

  @UseGuards(RolesGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_CODES.USERS_READ_PERMISSIONS)
  @Get(':userId/permissions')
  @ResponseMessage('User permissions retrieved successfully')
  getUserPermissions(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() scope: ScopeQueryDto,
  ): Promise<UserPermissionsResponseDto> {
    return this.usersService.getUserPermissions(userId, scope);
  }

  @UseGuards(RolesGuard, PermissionsGuard)
  @RequirePermissions(PERMISSION_CODES.USERS_MANAGE_PERMISSIONS)
  @Post(':userId/permissions')
  @ResponseMessage('User permission updated successfully')
  assignUserPermission(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: AssignUserPermissionDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<UserPermissionsResponseDto> {
    return this.usersService.assignUserPermission(userId, dto, actor.sub);
  }
}
