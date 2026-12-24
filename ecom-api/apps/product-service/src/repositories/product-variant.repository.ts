import { Injectable } from '@nestjs/common';
import type { Prisma, ProductVariant } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class ProductVariantRepository extends BaseRepository<
  ProductVariant,
  Prisma.ProductVariantCreateInput,
  Prisma.ProductVariantUpdateInput,
  Prisma.ProductVariantWhereInput,
  Prisma.ProductVariantWhereUniqueInput,
  Prisma.ProductVariantOrderByWithRelationInput,
  Prisma.ProductVariantInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.productVariant;
  }

  findBySku(sku: string, tx?: Prisma.TransactionClient) {
    return this.findUnique({ sku }, undefined, tx);
  }
}
