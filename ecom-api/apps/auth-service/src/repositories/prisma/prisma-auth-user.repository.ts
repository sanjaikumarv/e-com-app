import { Injectable } from '@nestjs/common';
import type { AuthUser, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  AuthUserRepository,
  type AuthUserWithCredentialsAndRoles,
  type AuthUserWithProfileAndRoles,
} from '../abstract/auth-user.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaAuthUserRepository extends AuthUserRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null> {
    return this.getClient(tx).authUser.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.AuthUserWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null> {
    return this.getClient(tx).authUser.findUnique({ where });
  }

  findFirst(
    where: Prisma.AuthUserWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null> {
    return this.getClient(tx).authUser.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.AuthUserWhereInput,
      Prisma.AuthUserOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser[]> {
    return this.getClient(tx).authUser.findMany(options);
  }

  create(
    data: Prisma.AuthUserCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser> {
    return this.getClient(tx).authUser.create({ data });
  }

  update(
    where: Prisma.AuthUserWhereUniqueInput,
    data: Prisma.AuthUserUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser> {
    return this.getClient(tx).authUser.update({ where, data });
  }

  delete(
    where: Prisma.AuthUserWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser> {
    return this.getClient(tx).authUser.delete({ where });
  }

  count(
    where?: Prisma.AuthUserWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).authUser.count({ where });
  }

  findByEmail(
    email: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null> {
    return this.getClient(tx).authUser.findUnique({ where: { email } });
  }

  findByPhone(
    phone: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthUser | null> {
    return this.getClient(tx).authUser.findUnique({ where: { phone } });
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
}
