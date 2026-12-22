import { Injectable } from '@nestjs/common';
import type { Prisma, UserProfile } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class UserProfileRepository extends BaseRepository<
  UserProfile,
  Prisma.UserProfileCreateInput,
  Prisma.UserProfileUpdateInput,
  Prisma.UserProfileWhereInput,
  Prisma.UserProfileWhereUniqueInput,
  Prisma.UserProfileOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.userProfile;
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile | null> {
    return this.findUnique({ userId }, tx);
  }

  upsertByUserId(
    userId: string,
    data: Omit<Prisma.UserProfileUncheckedCreateInput, 'userId'>,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile> {
    return this.getClient(tx).userProfile.upsert({
      where: { userId },
      create: { ...data, userId },
      update: data,
    });
  }
}
