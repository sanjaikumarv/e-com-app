import { Global, Module } from '@nestjs/common';
import { AuthCredentialRepository } from './auth-credential.repository';
import { AuthSessionRepository } from './auth-session.repository';
import { AuthTokenRepository } from './auth-token.repository';
import { AuthUserRepository } from './auth-user.repository';
import { PermissionRepository } from './permission.repository';
import { RefreshTokenRepository } from './refresh-token.repository';
import { RolePermissionRepository } from './role-permission.repository';
import { RoleRepository } from './role.repository';
import { UserAddressRepository } from './user-address.repository';
import { UserIdentityRepository } from './user-identity.repository';
import { UserPermissionRepository } from './user-permission.repository';
import { UserProfileRepository } from './user-profile.repository';
import { UserRoleRepository } from './user-role.repository';

const repositories = [
  AuthUserRepository,
  UserProfileRepository,
  UserAddressRepository,
  UserIdentityRepository,
  AuthCredentialRepository,
  AuthSessionRepository,
  RefreshTokenRepository,
  AuthTokenRepository,
  RoleRepository,
  PermissionRepository,
  UserRoleRepository,
  RolePermissionRepository,
  UserPermissionRepository,
];

@Global()
@Module({
  providers: repositories,
  exports: repositories,
})
export class RepositoriesModule {}
