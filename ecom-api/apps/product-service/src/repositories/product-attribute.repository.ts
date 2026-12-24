import { Injectable } from '@nestjs/common';
import type { Prisma, ProductAttribute } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class ProductAttributeRepository extends BaseRepository<
  ProductAttribute,
  Prisma.ProductAttributeCreateInput,
  Prisma.ProductAttributeUpdateInput,
  Prisma.ProductAttributeWhereInput,
  Prisma.ProductAttributeWhereUniqueInput,
  Prisma.ProductAttributeOrderByWithRelationInput,
  Prisma.ProductAttributeInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.productAttribute;
  }
}
