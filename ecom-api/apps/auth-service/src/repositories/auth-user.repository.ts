import { Injectable } from '@nestjs/common';
import type {
  AuthUser,
  Prisma,
  Role,
  UserAddress,
  UserProfile,
  UserRole,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BaseRepository, type PrismaExecutor } from './base.repository';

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

export type AuthUserListRecord = AuthUser & {
  profile: UserProfile | null;
  userRoles: (UserRole & { role: Role })[];
};

@Injectable()
export class AuthUserRepository extends BaseRepository<
  AuthUser,
  Prisma.AuthUserCreateInput,
  Prisma.AuthUserUpdateInput,
  Prisma.AuthUserWhereInput,
  Prisma.AuthUserWhereUniqueInput,
  Prisma.AuthUserOrderByWithRelationInput
> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected getDelegate(client: PrismaExecutor) {
    return client.authUser;
  }

  findByEmail(
    email: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null> {
    return this.findUnique({ email }, tx);
  }

  findByPhone(
    phone: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null> {
    return this.findUnique({ phone }, tx);
  }

  findByEmailWithCredentialsAndRoles(
    email: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUserWithCredentialsAndRoles | null> {
    return this.getClient(tx).authUser.findUnique({
      where: { email },
      include: {
        credentials: {
          select: {
            id: true,
            userId: true,
            passwordHash: true,
            passwordChangedAt: true,
          },
        },
        profile: true,
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  findByPhoneWithCredentialsAndRoles(
    phone: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUserWithCredentialsAndRoles | null> {
    return this.getClient(tx).authUser.findUnique({
      where: { phone },
      include: {
        credentials: {
          select: {
            id: true,
            userId: true,
            passwordHash: true,
            passwordChangedAt: true,
          },
        },
        profile: true,
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  findByIdWithProfileAndRoles(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUserWithProfileAndRoles | null> {
    return this.getClient(tx).authUser.findUnique({
      where: { id },
      include: {
        profile: true,
        addresses: {
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
        },
        userRoles: {
          include: { role: true },
        },
      },
    });
  }

  async findPaginatedWithProfileAndRoles(
    options: {
      where: Prisma.AuthUserWhereInput;
      orderBy: Prisma.AuthUserOrderByWithRelationInput;
      skip: number;
      take: number;
    },
    tx?: Prisma.TransactionClient,
  ): Promise<{ items: AuthUserListRecord[]; total: number }> {
    const client = this.getClient(tx);
    const [items, total] = await Promise.all([
      client.authUser.findMany({
        where: options.where,
        orderBy: options.orderBy,
        skip: options.skip,
        take: options.take,
        include: {
          profile: true,
          userRoles: {
            include: { role: true },
          },
        },
      }),
      client.authUser.count({ where: options.where }),
    ]);

    return { items, total };
  }
}
