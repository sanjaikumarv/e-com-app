import { Injectable } from '@nestjs/common';
import type { Prisma, RolePermission } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  RolePermissionRepository,
  type RolePermissionWithPermission,
} from '../abstract/role-permission.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaRolePermissionRepository extends RolePermissionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermission | null> {
    return this.getClient(tx).rolePermission.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.RolePermissionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermission | null> {
    return this.getClient(tx).rolePermission.findUnique({ where });
  }

  findFirst(
    where: Prisma.RolePermissionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermission | null> {
    return this.getClient(tx).rolePermission.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.RolePermissionWhereInput,
      Prisma.RolePermissionOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermission[]> {
    return this.getClient(tx).rolePermission.findMany(options);
  }

  create(
    data: Prisma.RolePermissionCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermission> {
    return this.getClient(tx).rolePermission.create({ data });
  }

  update(
    where: Prisma.RolePermissionWhereUniqueInput,
    data: Prisma.RolePermissionUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermission> {
    return this.getClient(tx).rolePermission.update({ where, data });
  }

  delete(
    where: Prisma.RolePermissionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RolePermission> {
    return this.getClient(tx).rolePermission.delete({ where });
  }

  count(
    where?: Prisma.RolePermissionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).rolePermission.count({ where });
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
