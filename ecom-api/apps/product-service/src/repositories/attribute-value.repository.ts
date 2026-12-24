import { Injectable } from '@nestjs/common';
import type { AttributeValue, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class AttributeValueRepository extends BaseRepository<
  AttributeValue,
  Prisma.AttributeValueCreateInput,
  Prisma.AttributeValueUpdateInput,
  Prisma.AttributeValueWhereInput,
  Prisma.AttributeValueWhereUniqueInput,
  Prisma.AttributeValueOrderByWithRelationInput,
  Prisma.AttributeValueInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.attributeValue;
  }
}
