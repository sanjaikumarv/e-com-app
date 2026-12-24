import { Injectable } from '@nestjs/common';
import type { Attribute, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class AttributeRepository extends BaseRepository<
  Attribute,
  Prisma.AttributeCreateInput,
  Prisma.AttributeUpdateInput,
  Prisma.AttributeWhereInput,
  Prisma.AttributeWhereUniqueInput,
  Prisma.AttributeOrderByWithRelationInput,
  Prisma.AttributeInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.attribute;
  }

  findByCode(code: string, tx?: Prisma.TransactionClient) {
    return this.findUnique({ code }, undefined, tx);
  }
}
