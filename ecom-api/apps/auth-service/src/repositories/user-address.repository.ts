import { Injectable } from '@nestjs/common';
import type { Prisma, UserAddress } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class UserAddressRepository extends BaseRepository<
  UserAddress,
  Prisma.UserAddressCreateInput,
  Prisma.UserAddressUpdateInput,
  Prisma.UserAddressWhereInput,
  Prisma.UserAddressWhereUniqueInput,
  Prisma.UserAddressOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.userAddress;
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress[]> {
    return this.findMany(
      {
        where: { userId },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      },
      tx,
    );
  }

  findDefaultByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress | null> {
    return this.findFirst({ userId, isDefault: true }, tx);
  }

  async clearDefaultForUser(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).userAddress.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
    return result.count;
  }
}
