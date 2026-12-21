import { Injectable } from '@nestjs/common';
import type { Prisma, RefreshToken } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  RefreshTokenRepository,
  type RefreshTokenWithSession,
} from '../abstract/refresh-token.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaRefreshTokenRepository extends RefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken | null> {
    return this.getClient(tx).refreshToken.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.RefreshTokenWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken | null> {
    return this.getClient(tx).refreshToken.findUnique({ where });
  }

  findFirst(
    where: Prisma.RefreshTokenWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken | null> {
    return this.getClient(tx).refreshToken.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.RefreshTokenWhereInput,
      Prisma.RefreshTokenOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken[]> {
    return this.getClient(tx).refreshToken.findMany(options);
  }

  create(
    data: Prisma.RefreshTokenCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken> {
    return this.getClient(tx).refreshToken.create({ data });
  }

  update(
    where: Prisma.RefreshTokenWhereUniqueInput,
    data: Prisma.RefreshTokenUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken> {
    return this.getClient(tx).refreshToken.update({ where, data });
  }

  delete(
    where: Prisma.RefreshTokenWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken> {
    return this.getClient(tx).refreshToken.delete({ where });
  }

  count(
    where?: Prisma.RefreshTokenWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).refreshToken.count({ where });
  }

  findByTokenHash(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken | null> {
    return this.getClient(tx).refreshToken.findUnique({ where: { tokenHash } });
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
    return this.getClient(tx).refreshToken.update({
      where: { id: tokenId },
      data: {
        revokedAt,
        replacedBy: { connect: { id: replacedByTokenId } },
      },
    });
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
}
