import { Injectable } from '@nestjs/common';
import type {
  AuthToken,
  AuthTokenType,
  Prisma,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class AuthTokenRepository extends BaseRepository<
  AuthToken,
  Prisma.AuthTokenCreateInput,
  Prisma.AuthTokenUpdateInput,
  Prisma.AuthTokenWhereInput,
  Prisma.AuthTokenWhereUniqueInput,
  Prisma.AuthTokenOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.authToken;
  }

  findByTokenHash(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null> {
    return this.findUnique({ tokenHash }, tx);
  }

  findValidToken(
    tokenHash: string,
    type: AuthTokenType,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null> {
    return this.findFirst(
      {
        tokenHash,
        type,
        usedAt: null,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      tx,
    );
  }

  markUsed(
    id: string,
    usedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken> {
    return this.findByIdAndUpdate(id, { usedAt }, tx);
  }

  async invalidateUnusedByUserAndType(
    userId: string,
    type: AuthTokenType,
    usedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).authToken.updateMany({
      where: { userId, type, usedAt: null },
      data: { usedAt },
    });
    return result.count;
  }
}
