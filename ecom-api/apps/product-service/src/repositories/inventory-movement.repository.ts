import { Injectable } from '@nestjs/common';
import type { InventoryMovement, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class InventoryMovementRepository extends BaseRepository<
  InventoryMovement,
  Prisma.InventoryMovementCreateInput,
  Prisma.InventoryMovementUpdateInput,
  Prisma.InventoryMovementWhereInput,
  Prisma.InventoryMovementWhereUniqueInput,
  Prisma.InventoryMovementOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.inventoryMovement;
  }
}
