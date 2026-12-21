import { Injectable } from '@nestjs/common';
import type { Prisma, Role } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { RoleRepository } from '../abstract/role.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaRoleRepository extends RoleRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(id: string, tx?: Prisma.TransactionClient): Promise<Role | null> {
    return this.getClient(tx).role.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.RoleWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Role | null> {
    return this.getClient(tx).role.findUnique({ where });
  }

  findFirst(
    where: Prisma.RoleWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Role | null> {
    return this.getClient(tx).role.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.RoleWhereInput,
      Prisma.RoleOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<Role[]> {
    return this.getClient(tx).role.findMany(options);
  }

  create(
    data: Prisma.RoleCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Role> {
    return this.getClient(tx).role.create({ data });
  }

  update(
    where: Prisma.RoleWhereUniqueInput,
    data: Prisma.RoleUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Role> {
    return this.getClient(tx).role.update({ where, data });
  }

  delete(
    where: Prisma.RoleWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Role> {
    return this.getClient(tx).role.delete({ where });
  }

  count(
    where?: Prisma.RoleWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).role.count({ where });
  }

  findByCode(
    code: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Role | null> {
    return this.getClient(tx).role.findUnique({ where: { code } });
  }

  upsertByCode(
    data: Prisma.RoleCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Role> {
    return this.getClient(tx).role.upsert({
      where: { code: data.code },
      create: data,
      update: {},
    });
  }
}
