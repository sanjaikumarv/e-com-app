import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH_PATTERNS } from '../../common/constants/auth-patterns.constants';
import type {
  CreatePermissionDto,
  UpdatePermissionDto,
  PermissionResponseDto,
} from '../../dto/index';
import { PermissionsService } from './permissions.service';

@Controller()
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @MessagePattern(AUTH_PATTERNS.PERMISSIONS_CREATE)
  createPermission(
    @Payload() dto: CreatePermissionDto,
  ): Promise<PermissionResponseDto> {
    return this.permissionsService.createPermission(dto);
  }

  @MessagePattern(AUTH_PATTERNS.PERMISSIONS_LIST)
  listPermissions(): Promise<PermissionResponseDto[]> {
    return this.permissionsService.listPermissions();
  }

  @MessagePattern(AUTH_PATTERNS.PERMISSIONS_GET_BY_ID)
  getPermission(
    @Payload() payload: { id: string },
  ): Promise<PermissionResponseDto> {
    return this.permissionsService.getPermissionById(payload.id);
  }

  @MessagePattern(AUTH_PATTERNS.PERMISSIONS_UPDATE)
  updatePermission(
    @Payload() payload: { id: string; dto: UpdatePermissionDto },
  ): Promise<PermissionResponseDto> {
    return this.permissionsService.updatePermission(payload.id, payload.dto);
  }
}
