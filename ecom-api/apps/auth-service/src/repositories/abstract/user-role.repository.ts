import type { Prisma, Role, UserRole } from '../../generated/prisma/client.js';
import { BaseRepository } from '../base.repository.js';

export type UserRoleWithRole = UserRole & { role: Role };

export abstract class UserRoleRepository extends BaseRepository<
  UserRole,
  Prisma.UserRoleCreateInput,
  Prisma.UserRoleUpdateInput,
  Prisma.UserRoleWhereInput,
  Prisma.UserRoleWhereUniqueInput,
  Prisma.UserRoleOrderByWithRelationInput
> {
  abstract findByUserIdWithRoles(
    userId: string,
    scopeKey?: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserRoleWithRole[]>;

  abstract assignRole(
    input: {
      userId: string;
      roleId: string;
      scopeType?: Prisma.UserRoleUncheckedCreateInput['scopeType'];
      scopeId?: string | null;
      scopeKey: string;
      assignedBy?: string | null;
    },
    tx?: Prisma.TransactionClient,
  ): Promise<UserRole>;
}
