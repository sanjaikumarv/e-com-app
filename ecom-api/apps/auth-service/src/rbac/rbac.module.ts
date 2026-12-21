import { Global, Module } from '@nestjs/common';
import { PermissionsGuard, RolesGuard } from '../common/index.js';
import { PermissionsController } from './permissions.controller.js';
import { PermissionsService } from './permissions.service.js';
import { RolesController } from './roles.controller.js';

@Global()
@Module({
  controllers: [PermissionsController, RolesController],
  providers: [PermissionsService, PermissionsGuard, RolesGuard],
  exports: [PermissionsService, PermissionsGuard, RolesGuard],
})
export class RbacModule {}
