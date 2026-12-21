import { Injectable } from '@nestjs/common';
import type { AuthCredential, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthCredentialRepository } from '../abstract/auth-credential.repository.js';
import type { FindManyOptions, PrismaExecutor } from '../base.repository.js';

@Injectable()
export class PrismaAuthCredentialRepository extends AuthCredentialRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential | null> {
    return this.getClient(tx).authCredential.findUnique({ where: { id } });
  }

  findUnique(
    where: Prisma.AuthCredentialWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential | null> {
    return this.getClient(tx).authCredential.findUnique({ where });
  }

  findFirst(
    where: Prisma.AuthCredentialWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential | null> {
    return this.getClient(tx).authCredential.findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<
      Prisma.AuthCredentialWhereInput,
      Prisma.AuthCredentialOrderByWithRelationInput
    >,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential[]> {
    return this.getClient(tx).authCredential.findMany(options);
  }

  create(
    data: Prisma.AuthCredentialCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential> {
    return this.getClient(tx).authCredential.create({ data });
  }

  update(
    where: Prisma.AuthCredentialWhereUniqueInput,
    data: Prisma.AuthCredentialUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential> {
    return this.getClient(tx).authCredential.update({ where, data });
  }

  delete(
    where: Prisma.AuthCredentialWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential> {
    return this.getClient(tx).authCredential.delete({ where });
  }

  count(
    where?: Prisma.AuthCredentialWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getClient(tx).authCredential.count({ where });
  }

  findByUserId(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential | null> {
    return this.getClient(tx).authCredential.findUnique({ where: { userId } });
  }

  upsertPassword(
    userId: string,
    passwordHash: string,
    passwordChangedAt = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<AuthCredential> {
    return this.getClient(tx).authCredential.upsert({
      where: { userId },
      create: { userId, passwordHash, passwordChangedAt },
      update: { passwordHash, passwordChangedAt },
    });
  }
}
