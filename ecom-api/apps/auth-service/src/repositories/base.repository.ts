import type { Prisma, PrismaClient } from '../generated/prisma/client.js';

export type PrismaExecutor = PrismaClient | Prisma.TransactionClient;

export interface FindManyOptions<TWhereInput, TOrderByInput = unknown> {
  where?: TWhereInput;
  orderBy?: TOrderByInput | TOrderByInput[];
  skip?: number;
  take?: number;
}

export abstract class BaseRepository<
  TEntity,
  TCreateInput,
  TUpdateInput,
  TWhereInput,
  TWhereUniqueInput,
  TOrderByInput = unknown,
> {
  abstract findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null>;

  abstract findUnique(
    where: TWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null>;

  abstract findFirst(
    where: TWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null>;

  abstract findMany(
    options?: FindManyOptions<TWhereInput, TOrderByInput>,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity[]>;

  abstract create(
    data: TCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity>;

  abstract update(
    where: TWhereUniqueInput,
    data: TUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity>;

  abstract delete(
    where: TWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity>;

  abstract count(
    where?: TWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number>;
  abstract findOneAndUpdate(
    where: TWhereUniqueInput,
    data: TUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity>;

  abstract findByIdAndUpdate(
    id: string,
    data: TUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity>;
}
