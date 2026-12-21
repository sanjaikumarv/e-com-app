import type {
  AuthToken,
  AuthTokenType,
  Prisma,
} from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export abstract class AuthTokenRepository extends BaseRepository<
  AuthToken,
  Prisma.AuthTokenCreateInput,
  Prisma.AuthTokenUpdateInput,
  Prisma.AuthTokenWhereInput,
  Prisma.AuthTokenWhereUniqueInput,
  Prisma.AuthTokenOrderByWithRelationInput
> {
  abstract findByTokenHash(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null>;

  abstract findValidToken(
    tokenHash: string,
    type: AuthTokenType,
    now?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken | null>;

  abstract markUsed(
    id: string,
    usedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthToken>;

  abstract invalidateUnusedByUserAndType(
    userId: string,
    type: AuthTokenType,
    usedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;
}
