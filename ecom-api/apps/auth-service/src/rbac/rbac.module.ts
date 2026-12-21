import { Global, Module } from '@nestjs/common';
import { PermissionsGuard, RolesGuard } from '../common/index.js';
import { PermissionsController } from './permissions.controller.js';
import { PermissionsService } from './permissions.service.js';
import { RolesController } from './roles.controller.js';
import { RolesService } from './roles.service.js';
import { UserPermissionsService } from './user-permissions.service.js';

@Global()
@Module({
  controllers: [PermissionsController, RolesController],
  providers: [
    PermissionsService,
    UserPermissionsService,
    RolesService,
    PermissionsGuard,
    RolesGuard,
  ],
  exports: [
    PermissionsService,
    UserPermissionsService,
    RolesService,
    PermissionsGuard,
    RolesGuard,
  ],
})
export class RbacModule {}
