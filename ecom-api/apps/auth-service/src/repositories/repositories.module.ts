import { Global, Module, type Provider } from '@nestjs/common';
import {
  AuthCredentialRepository,
  AuthSessionRepository,
  AuthTokenRepository,
  AuthUserRepository,
  PermissionRepository,
  RefreshTokenRepository,
  RolePermissionRepository,
  RoleRepository,
  UserAddressRepository,
  UserIdentityRepository,
  UserPermissionRepository,
  UserProfileRepository,
  UserRoleRepository,
} from './abstract/index.js';
import {
  PrismaAuthCredentialRepository,
  PrismaAuthSessionRepository,
  PrismaAuthTokenRepository,
  PrismaAuthUserRepository,
  PrismaPermissionRepository,
  PrismaRefreshTokenRepository,
  PrismaRolePermissionRepository,
  PrismaRoleRepository,
  PrismaUserAddressRepository,
  PrismaUserIdentityRepository,
  PrismaUserPermissionRepository,
  PrismaUserProfileRepository,
  PrismaUserRoleRepository,
} from './prisma/index.js';

const repositoryProviders: Provider[] = [
  { provide: AuthUserRepository, useClass: PrismaAuthUserRepository },
  { provide: UserProfileRepository, useClass: PrismaUserProfileRepository },
  { provide: UserAddressRepository, useClass: PrismaUserAddressRepository },
  { provide: UserIdentityRepository, useClass: PrismaUserIdentityRepository },
  {
    provide: AuthCredentialRepository,
    useClass: PrismaAuthCredentialRepository,
  },
  { provide: AuthSessionRepository, useClass: PrismaAuthSessionRepository },
  { provide: RefreshTokenRepository, useClass: PrismaRefreshTokenRepository },
  { provide: AuthTokenRepository, useClass: PrismaAuthTokenRepository },
  { provide: RoleRepository, useClass: PrismaRoleRepository },
  { provide: PermissionRepository, useClass: PrismaPermissionRepository },
  { provide: UserRoleRepository, useClass: PrismaUserRoleRepository },
  {
    provide: RolePermissionRepository,
    useClass: PrismaRolePermissionRepository,
  },
  {
    provide: UserPermissionRepository,
    useClass: PrismaUserPermissionRepository,
  },
];

const exportedRepositories = [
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
  providers: repositoryProviders,
  exports: exportedRepositories,
})
export class RepositoriesModule {}
