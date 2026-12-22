import { Injectable } from '@nestjs/common';
import type { AuthCredential, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class AuthCredentialRepository extends BaseRepository<
  AuthCredential,
  Prisma.AuthCredentialCreateInput,
  Prisma.AuthCredentialUpdateInput,
  Prisma.AuthCredentialWhereInput,
  Prisma.AuthCredentialWhereUniqueInput,
  Prisma.AuthCredentialOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.authCredential;
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential | null> {
    return this.findUnique({ userId }, tx);
  }

  upsertPassword(
    userId: string,
    passwordHash: string,
    passwordChangedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential> {
    return this.getClient(tx).authCredential.upsert({
      where: { userId },
      create: { userId, passwordHash, passwordChangedAt },
      update: { passwordHash, passwordChangedAt },
    });
  }
}
