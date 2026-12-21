import { Injectable } from '@nestjs/common';
import type { Prisma, UserProfile } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UserProfileRepository } from '../abstract/user-profile.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaUserProfileRepository extends UserProfileRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile | null> {
    return this.getClient(tx).userProfile.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.UserProfileWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile | null> {
    return this.getClient(tx).userProfile.findUnique({ where });
  }

  findFirst(
    where: Prisma.UserProfileWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile | null> {
    return this.getClient(tx).userProfile.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.UserProfileWhereInput,
      Prisma.UserProfileOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile[]> {
    return this.getClient(tx).userProfile.findMany(options);
  }

  create(
    data: Prisma.UserProfileCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile> {
    return this.getClient(tx).userProfile.create({ data });
  }

  update(
    where: Prisma.UserProfileWhereUniqueInput,
    data: Prisma.UserProfileUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile> {
    return this.getClient(tx).userProfile.update({ where, data });
  }

  delete(
    where: Prisma.UserProfileWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile> {
    return this.getClient(tx).userProfile.delete({ where });
  }

  count(
    where?: Prisma.UserProfileWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).userProfile.count({ where });
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserProfile | null> {
    return this.getClient(tx).userProfile.findUnique({ where: { userId } });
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
