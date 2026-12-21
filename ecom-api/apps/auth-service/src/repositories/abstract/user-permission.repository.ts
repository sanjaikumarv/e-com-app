import type {
  Permission,
  PermissionEffect,
  Prisma,
  RoleScopeType,
  UserPermission,
} from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export type UserPermissionWithPermission = UserPermission & {
  permission: Permission;
};

export abstract class UserPermissionRepository extends BaseRepository<
  UserPermission,
  Prisma.UserPermissionCreateInput,
  Prisma.UserPermissionUpdateInput,
  Prisma.UserPermissionWhereInput,
  Prisma.UserPermissionWhereUniqueInput,
  Prisma.UserPermissionOrderByWithRelationInput
> {
  abstract findActiveByUserIdWithPermissions(
    userId: string,
    scopeKey?: string,
    now?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermissionWithPermission[]>;

  abstract upsertUserPermission(
    input: {
      userId: string;
      permissionId: string;
      effect: PermissionEffect;
      scopeType: RoleScopeType;
      scopeId?: string | null;
      scopeKey: string;
      assignedBy?: string | null;
      expiresAt?: Date | null;
    },
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermissionWithPermission>;
}
