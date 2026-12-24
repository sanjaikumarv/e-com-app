import { Injectable } from '@nestjs/common';
import type { Prisma, Product } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class ProductRepository extends BaseRepository<
  Product,
  Prisma.ProductCreateInput,
  Prisma.ProductUpdateInput,
  Prisma.ProductWhereInput,
  Prisma.ProductWhereUniqueInput,
  Prisma.ProductOrderByWithRelationInput,
  Prisma.ProductInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.product;
  }

  findBySlug(slug: string, tx?: Prisma.TransactionClient) {
    return this.findUnique({ slug }, undefined, tx);
  }

  findBySku(sku: string, tx?: Prisma.TransactionClient) {
    return this.findUnique({ sku }, undefined, tx);
  }
}
