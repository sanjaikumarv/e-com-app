import { Injectable } from '@nestjs/common';
import type { Prisma, ProductStatusHistory } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class ProductStatusHistoryRepository extends BaseRepository<
  ProductStatusHistory,
  Prisma.ProductStatusHistoryCreateInput,
  Prisma.ProductStatusHistoryUpdateInput,
  Prisma.ProductStatusHistoryWhereInput,
  Prisma.ProductStatusHistoryWhereUniqueInput,
  Prisma.ProductStatusHistoryOrderByWithRelationInput,
  Prisma.ProductStatusHistoryInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.productStatusHistory;
  }
}
