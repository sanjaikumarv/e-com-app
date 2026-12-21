import { Injectable } from '@nestjs/common';
import type { AuthSession, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthSessionRepository } from '../abstract/auth-session.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaAuthSessionRepository extends AuthSessionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession | null> {
    return this.getClient(tx).authSession.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.AuthSessionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession | null> {
    return this.getClient(tx).authSession.findUnique({ where });
  }

  findFirst(
    where: Prisma.AuthSessionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession | null> {
    return this.getClient(tx).authSession.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.AuthSessionWhereInput,
      Prisma.AuthSessionOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession[]> {
    return this.getClient(tx).authSession.findMany(options);
  }

  create(
    data: Prisma.AuthSessionCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession> {
    return this.getClient(tx).authSession.create({ data });
  }

  update(
    where: Prisma.AuthSessionWhereUniqueInput,
    data: Prisma.AuthSessionUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession> {
    return this.getClient(tx).authSession.update({ where, data });
  }

  delete(
    where: Prisma.AuthSessionWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession> {
    return this.getClient(tx).authSession.delete({ where });
  }

  count(
    where?: Prisma.AuthSessionWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).authSession.count({ where });
  }

  findActiveById(
    sessionId: string,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession | null> {
    return this.getClient(tx).authSession.findFirst({
      where: {
        id: sessionId,
        revokedAt: null,
        expiresAt: { gt: now },
      },
    });
  }

  findActiveByUserId(
    userId: string,
    now = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession[]> {
    return this.getClient(tx).authSession.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: 'desc' },
    });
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
}
