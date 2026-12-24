import { Injectable } from '@nestjs/common';
import type { Prisma, VarientPrice } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class ProductPriceRepository extends BaseRepository<
  VarientPrice,
  Prisma.VarientPriceCreateInput,
  Prisma.VarientPriceUpdateInput,
  Prisma.VarientPriceWhereInput,
  Prisma.VarientPriceWhereUniqueInput,
  Prisma.VarientPriceOrderByWithRelationInput,
  Prisma.VarientPriceInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.varientPrice;
  }

  findCurrentByProduct(varientId: string, tx?: Prisma.TransactionClient) {
    return this.findOne(
      { varientId, variantId: null, isLatest: true },
      undefined,
      tx,
    );
  }

  findCurrentByVariant(variantId: string, tx?: Prisma.TransactionClient) {
    return this.findOne({ variantId, isLatest: true }, undefined, tx);
  }
}
