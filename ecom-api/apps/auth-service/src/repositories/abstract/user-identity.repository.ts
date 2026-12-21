import type {
  AuthProvider,
  Prisma,
  UserIdentity,
} from '../../generated/prisma/client';
import { BaseRepository } from '../base.repository';

export abstract class UserIdentityRepository extends BaseRepository<
  UserIdentity,
  Prisma.UserIdentityCreateInput,
  Prisma.UserIdentityUpdateInput,
  Prisma.UserIdentityWhereInput,
  Prisma.UserIdentityWhereUniqueInput,
  Prisma.UserIdentityOrderByWithRelationInput
> {
  abstract findByProviderAndSubject(
    provider: AuthProvider,
    providerSubject: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity | null>;

  abstract findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserIdentity[]>;
}
