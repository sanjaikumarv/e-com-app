import { Injectable } from '@nestjs/common';
import type {
  AuthToken,
  AuthTokenType,
  Prisma,
} from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthTokenRepository } from '../abstract/auth-token.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaAuthTokenRepository extends AuthTokenRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null> {
    return this.getClient(tx).authToken.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.AuthTokenWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null> {
    return this.getClient(tx).authToken.findUnique({ where });
  }

  findFirst(
    where: Prisma.AuthTokenWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null> {
    return this.getClient(tx).authToken.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.AuthTokenWhereInput,
      Prisma.AuthTokenOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken[]> {
    return this.getClient(tx).authToken.findMany(options);
  }

  create(
    data: Prisma.AuthTokenCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken> {
    return this.getClient(tx).authToken.create({ data });
  }

  update(
    where: Prisma.AuthTokenWhereUniqueInput,
    data: Prisma.AuthTokenUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken> {
    return this.getClient(tx).authToken.update({ where, data });
  }

  delete(
    where: Prisma.AuthTokenWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken> {
    return this.getClient(tx).authToken.delete({ where });
  }

  count(
    where?: Prisma.AuthTokenWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).authToken.count({ where });
  }

  findByTokenHash(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null> {
    return this.getClient(tx).authToken.findUnique({ where: { tokenHash } });
  }

  findValidToken(
    tokenHash: string,
    type: AuthTokenType,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null> {
    return this.getClient(tx).authToken.findFirst({
      where: {
        tokenHash,
        type,
        usedAt: null,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
    });
  }

  markUsed(
    id: string,
    usedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken> {
    return this.getClient(tx).authToken.update({
      where: { id },
      data: { usedAt },
    });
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
