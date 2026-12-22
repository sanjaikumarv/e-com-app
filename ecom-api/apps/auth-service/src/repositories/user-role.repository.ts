import { Injectable } from '@nestjs/common';
import type { Prisma, Role, UserRole } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

export type UserRoleWithRole = UserRole & { role: Role };

@Injectable()
export class UserRoleRepository extends BaseRepository<
  UserRole,
  Prisma.UserRoleCreateInput,
  Prisma.UserRoleUpdateInput,
  Prisma.UserRoleWhereInput,
  Prisma.UserRoleWhereUniqueInput,
  Prisma.UserRoleOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.userRole;
  }

  findByUserIdWithRoles(
    userId: string,
    scopeKey?: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRoleWithRole[]> {
    return this.getClient(tx).userRole.findMany({
      where: {
        userId,
        role: { isActive: true },
        ...(scopeKey ? { scopeKey: { in: ['GLOBAL', scopeKey] } } : {}),
      },
      include: { role: true },
    });
  }

  assignRole(
    input: {
      userId: string;
      roleId: string;
      scopeType?: Prisma.UserRoleUncheckedCreateInput['scopeType'];
      scopeId?: string | null;
      scopeKey: string;
      assignedBy?: string | null;
    },
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole> {
    return this.getClient(tx).userRole.upsert({
      where: {
        userId_roleId_scopeKey: {
          userId: input.userId,
          roleId: input.roleId,
          scopeKey: input.scopeKey,
        },
      },
      create: {
        userId: input.userId,
        roleId: input.roleId,
        scopeType: input.scopeType ?? 'GLOBAL',
        scopeId: input.scopeId ?? null,
        scopeKey: input.scopeKey,
        assignedBy: input.assignedBy ?? null,
      },
      update: {},
    });
  }
}
