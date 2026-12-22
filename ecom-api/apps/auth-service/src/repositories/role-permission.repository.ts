import { Injectable } from '@nestjs/common';
import type {
  Permission,
  Prisma,
  RolePermission,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

export type RolePermissionWithPermission = RolePermission & {
  permission: Permission;
};

@Injectable()
export class RolePermissionRepository extends BaseRepository<
  RolePermission,
  Prisma.RolePermissionCreateInput,
  Prisma.RolePermissionUpdateInput,
  Prisma.RolePermissionWhereInput,
  Prisma.RolePermissionWhereUniqueInput,
  Prisma.RolePermissionOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.rolePermission;
  }

  findByRoleIdWithPermissions(
    roleId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermissionWithPermission[]> {
    return this.getClient(tx).rolePermission.findMany({
      where: { roleId, permission: { isActive: true } },
      include: { permission: true },
    });
  }

  findByRoleIdsWithPermissions(
    roleIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermissionWithPermission[]> {
    if (roleIds.length === 0) {
      return Promise.resolve([]);
    }
    return this.getClient(tx).rolePermission.findMany({
      where: {
        roleId: { in: roleIds },
        permission: { isActive: true },
      },
      include: { permission: true },
    });
  }

  async addPermissionsToRole(
    roleId: string,
    permissionIds: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    if (permissionIds.length === 0) {
      return 0;
    }
    const result = await this.getClient(tx).rolePermission.createMany({
      data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
      skipDuplicates: true,
    });
    return result.count;
  }

  async removePermissionFromRole(
    roleId: string,
    permissionId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).rolePermission.deleteMany({
      where: { roleId, permissionId },
    });
    return result.count;
  }
}
