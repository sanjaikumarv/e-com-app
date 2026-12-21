import type {
  AuthUser,
  Prisma,
  UserAddress,
  UserProfile,
  UserRole,
  Role,
} from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export type AuthUserWithProfileAndRoles = AuthUser & {
  profile: UserProfile | null;
  addresses: UserAddress[];
  userRoles: (UserRole & { role: Role })[];
};

export type AuthUserWithCredentialsAndRoles = AuthUser & {
  credentials: {
    id: string;
    userId: string;
    passwordHash: string;
    passwordChangedAt: Date | null;
  } | null;
  profile: UserProfile | null;
  userRoles: (UserRole & { role: Role })[];
};

export abstract class AuthUserRepository extends BaseRepository<
  AuthUser,
  Prisma.AuthUserCreateInput,
  Prisma.AuthUserUpdateInput,
  Prisma.AuthUserWhereInput,
  Prisma.AuthUserWhereUniqueInput,
  Prisma.AuthUserOrderByWithRelationInput
> {
  abstract findByEmail(
    email: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null>;

  abstract findByPhone(
    phone: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null>;

  abstract findByEmailWithCredentialsAndRoles(
    email: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUserWithCredentialsAndRoles | null>;

  abstract findByPhoneWithCredentialsAndRoles(
    phone: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUserWithCredentialsAndRoles | null>;

  abstract findByIdWithProfileAndRoles(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUserWithProfileAndRoles | null>;
}
