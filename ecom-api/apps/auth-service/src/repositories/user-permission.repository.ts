import { Injectable } from '@nestjs/common';
import type {
  Permission,
  PermissionEffect,
  Prisma,
  RoleScopeType,
  UserPermission,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

export type UserPermissionWithPermission = UserPermission & {
  permission: Permission;
};

@Injectable()
export class UserPermissionRepository extends BaseRepository<
  UserPermission,
  Prisma.UserPermissionCreateInput,
  Prisma.UserPermissionUpdateInput,
  Prisma.UserPermissionWhereInput,
  Prisma.UserPermissionWhereUniqueInput,
  Prisma.UserPermissionOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.userPermission;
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
