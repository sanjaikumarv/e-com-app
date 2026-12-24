import { Injectable } from '@nestjs/common';
import type { Prisma, VariantImage } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class VariantImageRepository extends BaseRepository<
  VariantImage,
  Prisma.VariantImageCreateInput,
  Prisma.VariantImageUpdateInput,
  Prisma.VariantImageWhereInput,
  Prisma.VariantImageWhereUniqueInput,
  Prisma.VariantImageOrderByWithRelationInput,
  Prisma.VariantImageInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.variantImage;
  }
}
