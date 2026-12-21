import type { Prisma, UserAddress } from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export abstract class UserAddressRepository extends BaseRepository<
  UserAddress,
  Prisma.UserAddressCreateInput,
  Prisma.UserAddressUpdateInput,
  Prisma.UserAddressWhereInput,
  Prisma.UserAddressWhereUniqueInput,
  Prisma.UserAddressOrderByWithRelationInput
> {
  abstract findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress[]>;

  abstract findDefaultByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserAddress | null>;

  abstract clearDefaultForUser(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;
}
