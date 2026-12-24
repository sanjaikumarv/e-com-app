import { Global, Module } from '@nestjs/common';
import { PermissionsGuard, RolesGuard } from '../../common/index';
import { PermissionsController } from './permissions.controller';
import { PermissionsService } from './permissions.service';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { UserPermissionsService } from './user-permissions.service';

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
