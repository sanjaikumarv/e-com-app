import type {
  AuthSession,
  Prisma,
  RefreshToken,
} from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export type RefreshTokenWithSession = RefreshToken & {
  session: AuthSession;
};

export abstract class RefreshTokenRepository extends BaseRepository<
  RefreshToken,
  Prisma.RefreshTokenCreateInput,
  Prisma.RefreshTokenUpdateInput,
  Prisma.RefreshTokenWhereInput,
  Prisma.RefreshTokenWhereUniqueInput,
  Prisma.RefreshTokenOrderByWithRelationInput
> {
  abstract findByTokenHash(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken | null>;

  abstract findByTokenHashWithSession(
    tokenHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshTokenWithSession | null>;

  abstract markReplaced(
    tokenId: string,
    replacedByTokenId: string,
    revokedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken>;

  abstract revokeAllBySessionId(
    sessionId: string,
    revokedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;

  abstract revokeAllByUserId(
    userId: string,
    revokedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;
}
