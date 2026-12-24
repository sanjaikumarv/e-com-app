import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH_PATTERNS } from '../../common/constants/auth-patterns.constants';
import {
  ScopeQueryDto,
  type AssignUserPermissionDto,
  type ListUsersQueryDto,
  type UpdateProfileDto,
  type UserListInput,
  type PaginatedUsersResponseDto,
  type UserPermissionsResponseDto,
  type UserProfileResponseDto,
} from '../../dto';
import type { SearchInputDto } from '../../utils/search/search.input.dto';
import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern(AUTH_PATTERNS.USERS_LIST)
  listUsers(
    @Payload() query: ListUsersQueryDto,
  ): Promise<PaginatedUsersResponseDto> {
    return this.usersService.listUsers(query);
  }

  @MessagePattern(AUTH_PATTERNS.USERS_GET_PROFILE)
  getMyProfile(
    @Payload() payload: { userId: string },
  ): Promise<UserProfileResponseDto> {
    return this.usersService.getProfile(payload.userId);
  }

  @MessagePattern(AUTH_PATTERNS.USERS_UPDATE_PROFILE)
  updateMyProfile(
    @Payload() payload: { userId: string; dto: UpdateProfileDto },
  ): Promise<UserProfileResponseDto> {
    return this.usersService.updateProfile(payload.userId, payload.dto);
  }

  @MessagePattern(AUTH_PATTERNS.USERS_GET_PERMISSIONS)
  getUserPermissions(
    @Payload() payload: { userId: string; scope?: ScopeQueryDto },
  ): Promise<UserPermissionsResponseDto> {
    return this.usersService.getUserPermissions(
      payload.userId,
      payload.scope ?? new ScopeQueryDto(),
    );
  }

  @MessagePattern(AUTH_PATTERNS.USERS_ASSIGN_PERMISSION)
  assignUserPermission(
    @Payload()
    payload: {
      userId: string;
      dto: AssignUserPermissionDto;
      actorId: string;
    },
  ): Promise<UserPermissionsResponseDto> {
    return this.usersService.assignUserPermission(
      payload.userId,
      payload.dto,
      payload.actorId,
    );
  }

  @MessagePattern(AUTH_PATTERNS.USERS_FILTER_LIST)
  userList(
    @Payload() payload: { dto: UserListInput; query: SearchInputDto },
  ) {
    return this.usersService.getUserList(payload.dto, payload.query);
  }
}
