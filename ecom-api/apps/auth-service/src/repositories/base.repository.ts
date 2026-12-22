import type { Prisma, PrismaClient } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';

export type PrismaExecutor = PrismaClient | Prisma.TransactionClient;

export interface FindManyOptions<TWhereInput, TOrderByInput = unknown> {
  where?: TWhereInput;
  orderBy?: TOrderByInput | TOrderByInput[];
  skip?: number;
  take?: number;
}

export interface RepositoryDelegate<
  TEntity,
  TCreateInput,
  TUpdateInput,
  TWhereInput,
  TWhereUniqueInput,
  TOrderByInput = unknown,
> {
  findUnique(args: { where: TWhereUniqueInput }): Promise<TEntity | null>;
  findFirst(args: { where?: TWhereInput }): Promise<TEntity | null>;
  findMany(args?: {
    where?: TWhereInput;
    orderBy?: TOrderByInput | TOrderByInput[];
    skip?: number;
    take?: number;
  }): Promise<TEntity[]>;
  create(args: { data: TCreateInput }): Promise<TEntity>;
  update(args: {
    where: TWhereUniqueInput;
    data: TUpdateInput;
  }): Promise<TEntity>;
  delete(args: { where: TWhereUniqueInput }): Promise<TEntity>;
  count(args?: { where?: TWhereInput }): Promise<number>;
}

export abstract class BaseRepository<
  TEntity,
  TCreateInput,
  TUpdateInput,
  TWhereInput,
  TWhereUniqueInput,
  TOrderByInput = unknown,
> {
  constructor(protected readonly prisma: PrismaService) {}

  protected getClient(tx?: Prisma.TransactionClient): PrismaExecutor {
    return tx ?? this.prisma;
  }

  protected abstract getDelegate(
    client: PrismaExecutor,
  ): RepositoryDelegate<
    TEntity,
    TCreateInput,
    TUpdateInput,
    TWhereInput,
    TWhereUniqueInput,
    TOrderByInput
  >;

  findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null> {
    return this.getDelegate(this.getClient(tx)).findUnique({
      where: { id } as TWhereUniqueInput,
    });
  }

  findUnique(
    where: TWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null> {
    return this.getDelegate(this.getClient(tx)).findUnique({ where });
  }

  findOne(
    where: TWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null> {
    return this.getDelegate(this.getClient(tx)).findFirst({ where });
  }

  findFirst(
    where: TWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null> {
    return this.getDelegate(this.getClient(tx)).findFirst({ where });
  }

  findMany(
    options?: FindManyOptions<TWhereInput, TOrderByInput>,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity[]> {
    return this.getDelegate(this.getClient(tx)).findMany(options);
  }

  create(
    data: TCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity> {
    return this.getDelegate(this.getClient(tx)).create({ data });
  }

  update(
    where: TWhereUniqueInput,
    data: TUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity> {
    return this.getDelegate(this.getClient(tx)).update({ where, data });
  }

  findOneAndUpdate(
    where: TWhereUniqueInput,
    data: TUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity> {
    return this.getDelegate(this.getClient(tx)).update({ where, data });
  }

  findByIdAndUpdate(
    id: string,
    data: TUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity> {
    return this.getDelegate(this.getClient(tx)).update({
      where: { id } as TWhereUniqueInput,
      data,
    });
  }

  delete(
    where: TWhereUniqueInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity> {
    return this.getDelegate(this.getClient(tx)).delete({ where });
  }

  count(
    where?: TWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getDelegate(this.getClient(tx)).count(
      where ? { where } : undefined,
    );
  }
}
