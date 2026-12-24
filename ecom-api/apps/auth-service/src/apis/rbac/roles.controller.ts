import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH_PATTERNS } from '../../common/constants/auth-patterns.constants';
import type {
  AddRolePermissionsDto,
  CreateRoleDto,
  RolePermissionsResponseDto,
  RoleResponseDto,
} from '../../dto/index';
import { RolesService } from './roles.service';

@Controller()
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @MessagePattern(AUTH_PATTERNS.ROLES_CREATE)
  createRole(@Payload() dto: CreateRoleDto): Promise<RoleResponseDto> {
    return this.rolesService.createRole(dto);
  }

  @MessagePattern(AUTH_PATTERNS.ROLES_LIST)
  listRoles(): Promise<RoleResponseDto[]> {
    return this.rolesService.listRoles();
  }

  @MessagePattern(AUTH_PATTERNS.ROLES_ADD_PERMISSIONS)
  addRolePermissions(
    @Payload() payload: { roleId: string; dto: AddRolePermissionsDto },
  ): Promise<RolePermissionsResponseDto> {
    return this.rolesService.addRolePermissions(payload.roleId, payload.dto);
  }

  @MessagePattern(AUTH_PATTERNS.ROLES_GET_PERMISSIONS)
  getRolePermissions(
    @Payload() payload: { roleId: string },
  ): Promise<RolePermissionsResponseDto> {
    return this.rolesService.getRolePermissions(payload.roleId);
  }

  @MessagePattern(AUTH_PATTERNS.ROLES_REMOVE_PERMISSION)
  removeRolePermission(
    @Payload() payload: { roleId: string; permissionId: string },
  ): Promise<RolePermissionsResponseDto> {
    return this.rolesService.removeRolePermission(
      payload.roleId,
      payload.permissionId,
    );
  }
}
