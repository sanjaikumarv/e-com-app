import { Injectable } from '@nestjs/common';
import type {
  AuthProvider,
  Prisma,
  UserIdentity,
} from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UserIdentityRepository } from '../abstract/user-identity.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaUserIdentityRepository extends UserIdentityRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity | null> {
    return this.getClient(tx).userIdentity.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.UserIdentityWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity | null> {
    return this.getClient(tx).userIdentity.findUnique({ where });
  }

  findFirst(
    where: Prisma.UserIdentityWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity | null> {
    return this.getClient(tx).userIdentity.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.UserIdentityWhereInput,
      Prisma.UserIdentityOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity[]> {
    return this.getClient(tx).userIdentity.findMany(options);
  }

  create(
    data: Prisma.UserIdentityCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity> {
    return this.getClient(tx).userIdentity.create({ data });
  }

  update(
    where: Prisma.UserIdentityWhereUniqueInput,
    data: Prisma.UserIdentityUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity> {
    return this.getClient(tx).userIdentity.update({ where, data });
  }

  delete(
    where: Prisma.UserIdentityWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity> {
    return this.getClient(tx).userIdentity.delete({ where });
  }

  count(
    where?: Prisma.UserIdentityWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).userIdentity.count({ where });
  }

  findByProviderAndSubject(
    provider: AuthProvider,
    providerSubject: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity | null> {
    return this.getClient(tx).userIdentity.findUnique({
      where: {
        provider_providerSubject: { provider, providerSubject },
      },
    });
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity[]> {
    return this.getClient(tx).userIdentity.findMany({ where: { userId } });
  }
}
