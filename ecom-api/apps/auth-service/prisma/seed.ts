import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import argon2 from 'argon2';
import { config } from 'dotenv';
import { SYSTEM_ROLE_CODES } from '../src/common/constants/auth.constants.js';
import {
  DEFAULT_ADMIN_USER,
  DEFAULT_PERMISSIONS,
  DEFAULT_ROLES,
  ROLE_PERMISSION_CODES,
} from '../src/common/constants/rbac-seed.constants.js';
import {
  AuthProvider,
  PrismaClient,
  RoleScopeType,
  UserStatus,
} from '../src/generated/prisma/client.js';

config({ path: path.resolve(import.meta.dirname, '../.env') });

async function seedRoles(prisma: PrismaClient): Promise<Map<string, string>> {
  const roleIdByCode = new Map<string, string>();
  for (const role of DEFAULT_ROLES) {
    const record = await prisma.role.upsert({
      where: { code: role.code },
      create: role,
      update: {
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        isActive: role.isActive,
      },
    });
    roleIdByCode.set(record.code, record.id);
  }
  return roleIdByCode;
}

async function seedPermissions(
  prisma: PrismaClient,
): Promise<Map<string, string>> {
  const permissionIdByCode = new Map<string, string>();
  for (const permission of DEFAULT_PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { code: permission.code },
      create: permission,
      update: {
        name: permission.name,
        resource: permission.resource,
        action: permission.action,
        description: permission.description,
      },
    });
    permissionIdByCode.set(record.code, record.id);
  }
  return permissionIdByCode;
}

async function seedRolePermissions(
  prisma: PrismaClient,
  roleIdByCode: Map<string, string>,
  permissionIdByCode: Map<string, string>,
): Promise<number> {
  const mappings: Array<{ roleId: string; permissionId: string }> = [];

  for (const [roleCode, permissionCodes] of Object.entries(
    ROLE_PERMISSION_CODES,
  )) {
    const roleId = roleIdByCode.get(roleCode);
    if (!roleId) {
      throw new Error(`Missing seeded role ID for "${roleCode}"`);
    }

    for (const permissionCode of permissionCodes) {
      const permissionId = permissionIdByCode.get(permissionCode);
      if (!permissionId) {
        throw new Error(`Missing seeded permission ID for "${permissionCode}"`);
      }
      mappings.push({ roleId, permissionId });
    }
  }

  const { count } = await prisma.rolePermission.createMany({
    data: mappings,
    skipDuplicates: true,
  });
  return count;
}

async function seedAdminUser(
  prisma: PrismaClient,
  roleIdByCode: Map<string, string>,
): Promise<void> {
  const adminRoleId = roleIdByCode.get(SYSTEM_ROLE_CODES.ADMIN);
  if (!adminRoleId) {
    throw new Error(`Missing seeded role ID for "${SYSTEM_ROLE_CODES.ADMIN}"`);
  }

  const now = new Date();
  const passwordHash = await argon2.hash(DEFAULT_ADMIN_USER.password);

  const adminUser = await prisma.authUser.upsert({
    where: { email: DEFAULT_ADMIN_USER.email },
    create: {
      email: DEFAULT_ADMIN_USER.email,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      emailVerifiedAt: now,
    },
    update: {
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
    },
  });

  await prisma.userProfile.upsert({
    where: { userId: adminUser.id },
    create: {
      userId: adminUser.id,
      firstName: DEFAULT_ADMIN_USER.firstName,
      lastName: DEFAULT_ADMIN_USER.lastName,
    },
    update: {},
  });

  await prisma.authCredential.upsert({
    where: { userId: adminUser.id },
    create: {
      userId: adminUser.id,
      passwordHash,
      passwordChangedAt: now,
    },
    update: {
      passwordHash,
      passwordChangedAt: now,
    },
  });

  await prisma.userIdentity.upsert({
    where: {
      provider_providerSubject: {
        provider: AuthProvider.LOCAL,
        providerSubject: adminUser.id,
      },
    },
    create: {
      userId: adminUser.id,
      provider: AuthProvider.LOCAL,
      providerSubject: adminUser.id,
    },
    update: {},
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId_scopeKey: {
        userId: adminUser.id,
        roleId: adminRoleId,
        scopeKey: 'GLOBAL',
      },
    },
    create: {
      userId: adminUser.id,
      roleId: adminRoleId,
      scopeType: RoleScopeType.GLOBAL,
      scopeKey: 'GLOBAL',
    },
    update: {},
  });
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set in environment or .env');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    const roleIdByCode = await seedRoles(prisma);
    const permissionIdByCode = await seedPermissions(prisma);
    const addedMappings = await seedRolePermissions(
      prisma,
      roleIdByCode,
      permissionIdByCode,
    );
    await seedAdminUser(prisma, roleIdByCode);

    console.log(
      `Auth seed complete: ${roleIdByCode.size} roles, ${permissionIdByCode.size} permissions, ${addedMappings} new role-permission mappings, admin user (${DEFAULT_ADMIN_USER.email}).`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Auth seed failed:', error);
  process.exit(1);
});
