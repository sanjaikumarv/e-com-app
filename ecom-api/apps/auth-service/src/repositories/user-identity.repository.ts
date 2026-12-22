import { Injectable } from '@nestjs/common';
import type {
  AuthProvider,
  Prisma,
  UserIdentity,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class UserIdentityRepository extends BaseRepository<
  UserIdentity,
  Prisma.UserIdentityCreateInput,
  Prisma.UserIdentityUpdateInput,
  Prisma.UserIdentityWhereInput,
  Prisma.UserIdentityWhereUniqueInput,
  Prisma.UserIdentityOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.userIdentity;
  }

  findByProviderAndSubject(
    provider: AuthProvider,
    providerSubject: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity | null> {
    return this.findUnique(
      {
        provider_providerSubject: { provider, providerSubject },
      },
      tx,
    );
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity[]> {
    return this.findMany({ where: { userId } }, tx);
  }
}
