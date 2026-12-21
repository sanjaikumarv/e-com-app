import { Injectable } from '@nestjs/common';
import type { Permission, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PermissionRepository } from '../abstract/permission.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaPermissionRepository extends PermissionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission | null> {
    return this.getClient(tx).permission.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.PermissionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission | null> {
    return this.getClient(tx).permission.findUnique({ where });
  }

  findFirst(
    where: Prisma.PermissionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission | null> {
    return this.getClient(tx).permission.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.PermissionWhereInput,
      Prisma.PermissionOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission[]> {
    return this.getClient(tx).permission.findMany(options);
  }

  create(
    data: Prisma.PermissionCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission> {
    return this.getClient(tx).permission.create({ data });
  }

  update(
    where: Prisma.PermissionWhereUniqueInput,
    data: Prisma.PermissionUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission> {
    return this.getClient(tx).permission.update({ where, data });
  }

  delete(
    where: Prisma.PermissionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission> {
    return this.getClient(tx).permission.delete({ where });
  }

  count(
    where?: Prisma.PermissionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).permission.count({ where });
  }

  findByCode(
    code: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission | null> {
    return this.getClient(tx).permission.findUnique({ where: { code } });
  }

  findByIds(
    ids: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Permission[]> {
    if (ids.length === 0) {
      return Promise.resolve([]);
    }
    return this.getClient(tx).permission.findMany({
      where: { id: { in: ids } },
    });
  }
}
