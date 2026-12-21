import type {
  AuthCredential,
  Prisma,
} from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export abstract class AuthCredentialRepository extends BaseRepository<
  AuthCredential,
  Prisma.AuthCredentialCreateInput,
  Prisma.AuthCredentialUpdateInput,
  Prisma.AuthCredentialWhereInput,
  Prisma.AuthCredentialWhereUniqueInput,
  Prisma.AuthCredentialOrderByWithRelationInput
> {
  abstract findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential | null>;

  abstract upsertPassword(
    userId: string,
    passwordHash: string,
    passwordChangedAt?: Date,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential>;
}
