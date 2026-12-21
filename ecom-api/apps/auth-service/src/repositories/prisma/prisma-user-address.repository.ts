import { Injectable } from '@nestjs/common';
import type { Prisma, UserAddress } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UserAddressRepository } from '../abstract/user-address.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaUserAddressRepository extends UserAddressRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress | null> {
    return this.getClient(tx).userAddress.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.UserAddressWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress | null> {
    return this.getClient(tx).userAddress.findUnique({ where });
  }

  findFirst(
    where: Prisma.UserAddressWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress | null> {
    return this.getClient(tx).userAddress.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.UserAddressWhereInput,
      Prisma.UserAddressOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress[]> {
    return this.getClient(tx).userAddress.findMany(options);
  }

  create(
    data: Prisma.UserAddressCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress> {
    return this.getClient(tx).userAddress.create({ data });
  }

  update(
    where: Prisma.UserAddressWhereUniqueInput,
    data: Prisma.UserAddressUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress> {
    return this.getClient(tx).userAddress.update({ where, data });
  }

  delete(
    where: Prisma.UserAddressWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress> {
    return this.getClient(tx).userAddress.delete({ where });
  }

  count(
    where?: Prisma.UserAddressWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).userAddress.count({ where });
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress[]> {
    return this.getClient(tx).userAddress.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  findDefaultByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress | null> {
    return this.getClient(tx).userAddress.findFirst({
      where: { userId, isDefault: true },
    });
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
