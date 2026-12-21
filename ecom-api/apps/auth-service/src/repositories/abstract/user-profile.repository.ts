import type { Prisma, UserProfile } from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export abstract class UserProfileRepository extends BaseRepository<
  UserProfile,
  Prisma.UserProfileCreateInput,
  Prisma.UserProfileUpdateInput,
  Prisma.UserProfileWhereInput,
  Prisma.UserProfileWhereUniqueInput,
  Prisma.UserProfileOrderByWithRelationInput
> {
  abstract findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile | null>;

  abstract upsertByUserId(
    userId: string,
    data: Omit<Prisma.UserProfileUncheckedCreateInput, 'userId'>,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile>;
}
