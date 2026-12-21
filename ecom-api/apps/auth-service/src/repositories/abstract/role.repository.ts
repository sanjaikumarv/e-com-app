import type { Prisma, Role } from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export abstract class RoleRepository extends BaseRepository<
  Role,
  Prisma.RoleCreateInput,
  Prisma.RoleUpdateInput,
  Prisma.RoleWhereInput,
  Prisma.RoleWhereUniqueInput,
  Prisma.RoleOrderByWithRelationInput
> {
  abstract findByCode(
    code: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Role | null>;

  abstract upsertByCode(
    data: Prisma.RoleCreateInput,
    tx?: Prisma.TransactionClient,
  ): Promise<Role>;
}
