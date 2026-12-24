import { Injectable } from '@nestjs/common';
import type { Brand, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class BrandRepository extends BaseRepository<
  Brand,
  Prisma.BrandCreateInput,
  Prisma.BrandUpdateInput,
  Prisma.BrandWhereInput,
  Prisma.BrandWhereUniqueInput,
  Prisma.BrandOrderByWithRelationInput,
  Prisma.BrandInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.brand;
  }

  findBySlug(slug: string, tx?: Prisma.TransactionClient) {
    return this.findUnique({ slug }, undefined, tx);
  }
}
