import { Injectable } from '@nestjs/common';
import type { AuthSession, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

@Injectable()
export class AuthSessionRepository extends BaseRepository<
  AuthSession,
  Prisma.AuthSessionCreateInput,
  Prisma.AuthSessionUpdateInput,
  Prisma.AuthSessionWhereInput,
  Prisma.AuthSessionWhereUniqueInput,
  Prisma.AuthSessionOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.authSession;
  }

  findActiveById(
    sessionId: string,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession | null> {
    return this.findFirst(
      {
        id: sessionId,
        revokedAt: null,
        expiresAt: { gt: now },
      },
      tx,
    );
  }

  findActiveByUserId(
    userId: string,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession[]> {
    return this.findMany(
      {
        where: {
          userId,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        orderBy: { createdAt: 'desc' },
      },
      tx,
    );
  }

  async findActivePaginatedByUserId(
    userId: string,
    skip: number,
    take: number,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<[AuthSession[], number]> {
    const where: Prisma.AuthSessionWhereInput = {
      userId,
      revokedAt: null,
      expiresAt: { gt: now },
    };
    return Promise.all([
      this.findMany(
        {
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take,
        },
        tx,
      ),
      this.count(where, tx),
    ]);
  }

  async revokeById(
    sessionId: string,
    revokedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).authSession.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt },
    });
    return result.count;
  }

  async revokeByIdAndUserId(
    sessionId: string,
    userId: string,
    revokedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).authSession.updateMany({
      where: { id: sessionId, userId, revokedAt: null },
      data: { revokedAt },
    });
    return result.count;
  }

  async revokeAllByUserId(
    userId: string,
    revokedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await this.getClient(tx).authSession.updateMany({
      where: { userId, revokedAt: null },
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
    const result = await this.getClient(tx).authSession.updateMany({
      where: {
        userId,
        id: { not: excludeSessionId },
        revokedAt: null,
      },
      data: { revokedAt },
    });
    return result.count;
  }
}
