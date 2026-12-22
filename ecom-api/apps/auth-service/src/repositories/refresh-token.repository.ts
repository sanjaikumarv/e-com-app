import { Injectable } from '@nestjs/common';
import type {
  AuthSession,
  Prisma,
  RefreshToken,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

export type RefreshTokenWithSession = RefreshToken & {
  session: AuthSession;
};

@Injectable()
export class RefreshTokenRepository extends BaseRepository<
  RefreshToken,
  Prisma.RefreshTokenCreateInput,
  Prisma.RefreshTokenUpdateInput,
  Prisma.RefreshTokenWhereInput,
  Prisma.RefreshTokenWhereUniqueInput,
  Prisma.RefreshTokenOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.refreshToken;
  }

  findByTokenHash(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken | null> {
    return this.findUnique({ tokenHash }, tx);
  }

  findByTokenHashWithSession(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshTokenWithSession | null> {
    return this.getClient(tx).refreshToken.findUnique({
      where: { tokenHash },
      include: { session: true },
    });
  }

  markReplaced(
    tokenId: string,
    replacedByTokenId: string,
    revokedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken> {
    return this.update(
      { id: tokenId },
      {
        revokedAt,
        replacedBy: { connect: { id: replacedByTokenId } },
      },
      tx,
    );
  }

  async revokeAllBySessionId(
    sessionId: string,
    revokedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).refreshToken.updateMany({
      where: { sessionId, revokedAt: null },
      data: { revokedAt },
    });
    return result.count;
  }

  async revokeAllByUserId(
    userId: string,
    revokedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).refreshToken.updateMany({
      where: {
        revokedAt: null,
        session: { userId },
      },
      data: { revokedAt },
    });
    return result.count;
  }

  async revokeAllByUserIdExceptSessionId(
    userId: string,
    excludeSessionId: string,
    revokedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).refreshToken.updateMany({
      where: {
        revokedAt: null,
        session: {
          userId,
          id: { not: excludeSessionId },
        },
      },
      data: { revokedAt },
    });
    return result.count;
  }
}
