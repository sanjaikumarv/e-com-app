import { Injectable } from '@nestjs/common';
import type { Prisma, Role } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class RoleRepository extends BaseRepository<
  Role,
  Prisma.RoleCreateInput,
  Prisma.RoleUpdateInput,
  Prisma.RoleWhereInput,
  Prisma.RoleWhereUniqueInput,
  Prisma.RoleOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.role;
  }

  findByCode(
    code: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Role | null> {
    return this.findUnique({ code }, tx);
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
