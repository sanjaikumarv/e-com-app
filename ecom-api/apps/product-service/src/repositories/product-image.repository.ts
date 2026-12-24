import { Injectable } from '@nestjs/common';
import type { Prisma, ProductImage } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class ProductImageRepository extends BaseRepository<
  ProductImage,
  Prisma.ProductImageCreateInput,
  Prisma.ProductImageUpdateInput,
  Prisma.ProductImageWhereInput,
  Prisma.ProductImageWhereUniqueInput,
  Prisma.ProductImageOrderByWithRelationInput,
  Prisma.ProductImageInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.productImage;
  }
}
