import { Injectable } from '@nestjs/common';
import type {
  PermissionEffect,
  Prisma,
  RoleScopeType,
  UserPermission,
} from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  UserPermissionRepository,
  type UserPermissionWithPermission,
} from '../abstract/user-permission.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaUserPermissionRepository extends UserPermissionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermission | null> {
    return this.getClient(tx).userPermission.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.UserPermissionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermission | null> {
    return this.getClient(tx).userPermission.findUnique({ where });
  }

  findFirst(
    where: Prisma.UserPermissionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermission | null> {
    return this.getClient(tx).userPermission.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.UserPermissionWhereInput,
      Prisma.UserPermissionOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermission[]> {
    return this.getClient(tx).userPermission.findMany(options);
  }

  create(
    data: Prisma.UserPermissionCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermission> {
    return this.getClient(tx).userPermission.create({ data });
  }

  update(
    where: Prisma.UserPermissionWhereUniqueInput,
    data: Prisma.UserPermissionUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermission> {
    return this.getClient(tx).userPermission.update({ where, data });
  }

  delete(
    where: Prisma.UserPermissionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermission> {
    return this.getClient(tx).userPermission.delete({ where });
  }

  count(
    where?: Prisma.UserPermissionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).userPermission.count({ where });
  }

  findActiveByUserIdWithPermissions(
    userId: string,
    scopeKey?: string,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<UserPermissionWithPermission[]> {
    return this.getClient(tx).userPermission.findMany({
      where: {
        userId,
        permission: { isActive: true },
        ...(scopeKey ? { scopeKey: { in: ['GLOBAL', scopeKey] } } : {}),
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      include: { permission: true },
    });
  }

  upsertUserPermission(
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
  ): Promise<UserPermissionWithPermission> {
    return this.getClient(tx).userPermission.upsert({
      where: {
        userId_permissionId_scopeKey: {
          userId: input.userId,
          permissionId: input.permissionId,
          scopeKey: input.scopeKey,
        },
      },
      create: {
        userId: input.userId,
        permissionId: input.permissionId,
        effect: input.effect,
        scopeType: input.scopeType,
        scopeId: input.scopeId ?? null,
        scopeKey: input.scopeKey,
        assignedBy: input.assignedBy ?? null,
        expiresAt: input.expiresAt ?? null,
      },
      update: {
        effect: input.effect,
        assignedBy: input.assignedBy ?? null,
        expiresAt: input.expiresAt ?? null,
      },
      include: { permission: true },
    });
  }
}
