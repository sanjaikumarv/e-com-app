import { Injectable } from '@nestjs/common';
import type { Prisma, VariantAttributeValues } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class VariantAttributeRepository extends BaseRepository<
  VariantAttributeValues,
  Prisma.VariantAttributeValuesCreateInput,
  Prisma.VariantAttributeValuesUpdateInput,
  Prisma.VariantAttributeValuesWhereInput,
  Prisma.VariantAttributeValuesWhereUniqueInput,
  Prisma.VariantAttributeValuesOrderByWithRelationInput,
  Prisma.VariantAttributeValuesInclude
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.variantAttributeValues;
  }

  deleteByVariantId(variantId: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).variantAttributeValues.deleteMany({
      where: { variantId },
    });
  }

  deleteByVariantAndValue(
    variantId: string,
    attributeValueId: string,
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).variantAttributeValues.deleteMany({
      where: { variantId, attributeValueId },
    });
  }
}
