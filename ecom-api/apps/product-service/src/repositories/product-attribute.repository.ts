import { Injectable } from '@nestjs/common';
import type { Prisma, ProductAttributeValues } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class ProductAttributeRepository extends BaseRepository<
  ProductAttributeValues,
  Prisma.ProductAttributeValuesCreateInput,
  Prisma.ProductAttributeValuesUpdateInput,
  Prisma.ProductAttributeValuesWhereInput,
  Prisma.ProductAttributeValuesWhereUniqueInput,
  Prisma.ProductAttributeValuesOrderByWithRelationInput,
  Prisma.ProductAttributeValuesInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.productAttributeValues;
  }

  deleteByProductId(productId: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).productAttributeValues.deleteMany({
      where: { productId },
    });
  }
}
