import type { AuthSession, Prisma } from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export abstract class AuthSessionRepository extends BaseRepository<
  AuthSession,
  Prisma.AuthSessionCreateInput,
  Prisma.AuthSessionUpdateInput,
  Prisma.AuthSessionWhereInput,
  Prisma.AuthSessionWhereUniqueInput,
  Prisma.AuthSessionOrderByWithRelationInput
> {
  abstract findActiveById(
    sessionId: string,
    now?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession | null>;

  abstract findActiveByUserId(
    userId: string,
    now?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthSession[]>;

  abstract revokeById(
    sessionId: string,
    revokedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;

  abstract revokeByIdAndUserId(
    sessionId: string,
    userId: string,
    revokedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;

  abstract revokeAllByUserId(
    userId: string,
    revokedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;
}
