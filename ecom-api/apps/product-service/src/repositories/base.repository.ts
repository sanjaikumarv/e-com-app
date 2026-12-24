import type { Prisma, PrismaClient } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';

export type PrismaExecutor = PrismaClient | Prisma.TransactionClient;

export interface FindManyOptions<
  TWhereInput,
  TOrderByInput = unknown,
  TInclude = unknown,
> {
  where?: TWhereInput;
  include?: TInclude;
  orderBy?: TOrderByInput | TOrderByInput[];
  skip?: number;
  take?: number;
}

export interface FindUniqueOptions<TInclude = unknown> {
  include?: TInclude;
}

export interface RepositoryDelegate<
  TEntity,
  TCreateInput,
  TUpdateInput,
  TWhereInput,
  TWhereUniqueInput,
  TOrderByInput = unknown,
  TInclude = unknown,
> {
  findUnique(args: {
    where: TWhereUniqueInput;
    include?: TInclude;
  }): Promise<TEntity | null>;
  findFirst(args: {
    where?: TWhereInput;
    include?: TInclude;
  }): Promise<TEntity | null>;
  findMany(args?: {
    where?: TWhereInput;
    include?: TInclude;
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
  TInclude = unknown,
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
    TOrderByInput,
    TInclude
  >;

  findById(
    id: string,
    options?: FindUniqueOptions<TInclude>,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null> {
    return this.getDelegate(this.getClient(tx)).findUnique({
      where: { id } as TWhereUniqueInput,
      ...(options?.include ? { include: options.include } : {}),
    });
  }

  findUnique(
    where: TWhereUniqueInput,
    options?: FindUniqueOptions<TInclude>,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null> {
    return this.getDelegate(this.getClient(tx)).findUnique({
      where,
      ...(options?.include ? { include: options.include } : {}),
    });
  }

  findOne(
    where: TWhereInput,
    options?: FindUniqueOptions<TInclude>,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity | null> {
    return this.getDelegate(this.getClient(tx)).findFirst({
      where,
      ...(options?.include ? { include: options.include } : {}),
    });
  }

  findMany(
    options: FindManyOptions<TWhereInput, TOrderByInput, TInclude> = {},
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

  updateById(
    id: string,
    data: TUpdateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity> {
    return this.getDelegate(this.getClient(tx)).update({
      where: { id } as TWhereUniqueInput,
      data,
    });
  }

  deleteById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<TEntity> {
    return this.getDelegate(this.getClient(tx)).delete({
      where: { id } as TWhereUniqueInput,
    });
  }

  count(
    where?: TWhereInput,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    return this.getDelegate(this.getClient(tx)).count({ where });
  }
}
