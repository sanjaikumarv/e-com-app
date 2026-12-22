import { Injectable } from '@nestjs/common';
import type { Permission, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class PermissionRepository extends BaseRepository<
  Permission,
  Prisma.PermissionCreateInput,
  Prisma.PermissionUpdateInput,
  Prisma.PermissionWhereInput,
  Prisma.PermissionWhereUniqueInput,
  Prisma.PermissionOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.permission;
  }

  findByCode(
    code: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission | null> {
    return this.findUnique({ code }, tx);
  }

  findByIds(
    ids: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Permission[]> {
    if (ids.length === 0) {
      return Promise.resolve([]);
    }
    return this.findMany({ where: { id: { in: ids } } }, tx);
  }
}
