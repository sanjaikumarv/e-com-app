import type {
  Permission,
  Prisma,
  RolePermission,
} from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export type RolePermissionWithPermission = RolePermission & {
  permission: Permission;
};

export abstract class RolePermissionRepository extends BaseRepository<
  RolePermission,
  Prisma.RolePermissionCreateInput,
  Prisma.RolePermissionUpdateInput,
  Prisma.RolePermissionWhereInput,
  Prisma.RolePermissionWhereUniqueInput,
  Prisma.RolePermissionOrderByWithRelationInput
> {
  abstract findByRoleIdWithPermissions(
    roleId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermissionWithPermission[]>;

  abstract findByRoleIdsWithPermissions(
    roleIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermissionWithPermission[]>;

  abstract addPermissionsToRole(
    roleId: string,
    permissionIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<number>;

  abstract removePermissionFromRole(
    roleId: string,
    permissionId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;
}
