import type { Permission, Prisma } from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export abstract class PermissionRepository extends BaseRepository<
  Permission,
  Prisma.PermissionCreateInput,
  Prisma.PermissionUpdateInput,
  Prisma.PermissionWhereInput,
  Prisma.PermissionWhereUniqueInput,
  Prisma.PermissionOrderByWithRelationInput
> {
  abstract findByCode(
    code: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Permission | null>;

  abstract findByIds(
    ids: string[],
    tx?: Prisma.TransactionClient,
  ): Promise<Permission[]>;
}
