import { Injectable } from '@nestjs/common';
import type { Prisma, UserRole } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  UserRoleRepository,
  type UserRoleWithRole,
} from '../abstract/user-role.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaUserRoleRepository extends UserRoleRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole | null> {
    return this.getClient(tx).userRole.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.UserRoleWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole | null> {
    return this.getClient(tx).userRole.findUnique({ where });
  }

  findFirst(
    where: Prisma.UserRoleWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole | null> {
    return this.getClient(tx).userRole.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.UserRoleWhereInput,
      Prisma.UserRoleOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole[]> {
    return this.getClient(tx).userRole.findMany(options);
  }

  create(
    data: Prisma.UserRoleCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole> {
    return this.getClient(tx).userRole.create({ data });
  }

  update(
    where: Prisma.UserRoleWhereUniqueInput,
    data: Prisma.UserRoleUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole> {
    return this.getClient(tx).userRole.update({ where, data });
  }

  delete(
    where: Prisma.UserRoleWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole> {
    return this.getClient(tx).userRole.delete({ where });
  }

  count(
    where?: Prisma.UserRoleWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).userRole.count({ where });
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
