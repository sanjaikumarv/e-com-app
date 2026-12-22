import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { config } from 'dotenv';
import {
  PERMISSION_CODES,
  SYSTEM_ROLE_CODES,
} from '../src/common/constants/auth.constants.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

config({ path: path.resolve(import.meta.dirname, '../.env') });

interface SeedRole {
  code: string;
  name: string;
  description: string;
  isSystem: boolean;
  isActive: boolean;
}

interface SeedPermission {
  code: string;
  name: string;
  resource: string;
  action: string;
  description: string;
}

const DEFAULT_ROLES: SeedRole[] = [
  {
    code: SYSTEM_ROLE_CODES.CUSTOMER,
    name: 'Customer',
    description: 'Default system customer role for browsing and ordering',
    isSystem: true,
    isActive: true,
  },
  {
    code: SYSTEM_ROLE_CODES.SELLER,
    name: 'Seller',
    description: 'Default system seller role for managing stores and products',
    isSystem: true,
    isActive: true,
  },
  {
    code: SYSTEM_ROLE_CODES.ADMIN,
    name: 'Admin',
    description: 'Administrator role for platform and catalog management',
    isSystem: true,
    isActive: true,
  },
  {
    code: SYSTEM_ROLE_CODES.SUPER_ADMIN,
    name: 'Super Admin',
    description: 'Full system access across all resources and RBAC settings',
    isSystem: true,
    isActive: true,
  },
];

const DEFAULT_PERMISSIONS: SeedPermission[] = [
  // RBAC management (matches PERMISSION_CODES)
  {
    code: PERMISSION_CODES.PERMISSIONS_CREATE,
    name: 'Create Permissions',
    resource: 'permissions',
    action: 'create',
    description: 'Create new permission definitions',
  },
  {
    code: PERMISSION_CODES.PERMISSIONS_READ,
    name: 'Read Permissions',
    resource: 'permissions',
    action: 'read',
    description: 'View permission definitions',
  },
  {
    code: PERMISSION_CODES.PERMISSIONS_UPDATE,
    name: 'Update Permissions',
    resource: 'permissions',
    action: 'update',
    description: 'Update existing permission definitions',
  },
  {
    code: PERMISSION_CODES.ROLES_CREATE,
    name: 'Create Roles',
    resource: 'roles',
    action: 'create',
    description: 'Create new roles',
  },
  {
    code: PERMISSION_CODES.ROLES_READ,
    name: 'Read Roles',
    resource: 'roles',
    action: 'read',
    description: 'View roles and their assigned permissions',
  },
  {
    code: PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS,
    name: 'Manage Role Permissions',
    resource: 'roles',
    action: 'manage_permissions',
    description: 'Assign or remove permissions from roles',
  },
  {
    code: PERMISSION_CODES.USERS_READ_PERMISSIONS,
    name: 'Read User Permissions',
    resource: 'users',
    action: 'read_permissions',
    description: 'View effective and direct permissions for a user',
  },
  {
    code: PERMISSION_CODES.USERS_MANAGE_PERMISSIONS,
    name: 'Manage User Permissions',
    resource: 'users',
    action: 'manage_permissions',
    description: 'Grant or deny direct permissions for a user',
  },

  // Users & profile
  {
    code: 'users:read',
    name: 'Read Users',
    resource: 'users',
    action: 'read',
    description: 'View user accounts',
  },
  {
    code: 'users:update',
    name: 'Update Users',
    resource: 'users',
    action: 'update',
    description: 'Update user accounts and status',
  },
  {
    code: 'profile:read',
    name: 'Read Profile',
    resource: 'profile',
    action: 'read',
    description: 'View own user profile',
  },
  {
    code: 'profile:update',
    name: 'Update Profile',
    resource: 'profile',
    action: 'update',
    description: 'Update own user profile',
  },

  // Addresses
  {
    code: 'addresses:create',
    name: 'Create Address',
    resource: 'addresses',
    action: 'create',
    description: 'Add a shipping/billing address',
  },
  {
    code: 'addresses:read',
    name: 'Read Addresses',
    resource: 'addresses',
    action: 'read',
    description: 'View own saved addresses',
  },
  {
    code: 'addresses:update',
    name: 'Update Address',
    resource: 'addresses',
    action: 'update',
    description: 'Update own saved address',
  },
  {
    code: 'addresses:delete',
    name: 'Delete Address',
    resource: 'addresses',
    action: 'delete',
    description: 'Delete own saved address',
  },

  // Stores
  {
    code: 'stores:create',
    name: 'Create Store',
    resource: 'stores',
    action: 'create',
    description: 'Create a seller store',
  },
  {
    code: 'stores:read',
    name: 'Read Stores',
    resource: 'stores',
    action: 'read',
    description: 'View store details',
  },
  {
    code: 'stores:update',
    name: 'Update Store',
    resource: 'stores',
    action: 'update',
    description: 'Update store details',
  },
  {
    code: 'stores:delete',
    name: 'Delete Store',
    resource: 'stores',
    action: 'delete',
    description: 'Delete or deactivate a store',
  },

  // Categories
  {
    code: 'categories:create',
    name: 'Create Category',
    resource: 'categories',
    action: 'create',
    description: 'Create product categories',
  },
  {
    code: 'categories:read',
    name: 'Read Categories',
    resource: 'categories',
    action: 'read',
    description: 'Browse product categories',
  },
  {
    code: 'categories:update',
    name: 'Update Category',
    resource: 'categories',
    action: 'update',
    description: 'Update product categories',
  },
  {
    code: 'categories:delete',
    name: 'Delete Category',
    resource: 'categories',
    action: 'delete',
    description: 'Delete product categories',
  },

  // Products
  {
    code: 'products:create',
    name: 'Create Product',
    resource: 'products',
    action: 'create',
    description: 'Create new product listings',
  },
  {
    code: 'products:read',
    name: 'Read Products',
    resource: 'products',
    action: 'read',
    description: 'Browse and view products',
  },
  {
    code: 'products:update',
    name: 'Update Product',
    resource: 'products',
    action: 'update',
    description: 'Update product details',
  },
  {
    code: 'products:delete',
    name: 'Delete Product',
    resource: 'products',
    action: 'delete',
    description: 'Delete product listings',
  },

  // Inventory
  {
    code: 'inventory:read',
    name: 'Read Inventory',
    resource: 'inventory',
    action: 'read',
    description: 'View stock and inventory levels',
  },
  {
    code: 'inventory:update',
    name: 'Update Inventory',
    resource: 'inventory',
    action: 'update',
    description: 'Adjust product stock quantities',
  },

  // Cart
  {
    code: 'cart:read',
    name: 'Read Cart',
    resource: 'cart',
    action: 'read',
    description: 'View shopping cart items',
  },
  {
    code: 'cart:update',
    name: 'Update Cart',
    resource: 'cart',
    action: 'update',
    description: 'Add, update, or remove shopping cart items',
  },

  // Orders
  {
    code: 'orders:create',
    name: 'Create Order',
    resource: 'orders',
    action: 'create',
    description: 'Place new orders',
  },
  {
    code: 'orders:read',
    name: 'Read Orders',
    resource: 'orders',
    action: 'read',
    description: 'View orders',
  },
  {
    code: 'orders:update',
    name: 'Update Order',
    resource: 'orders',
    action: 'update',
    description: 'Update order status and fulfillment details',
  },
  {
    code: 'orders:cancel',
    name: 'Cancel Order',
    resource: 'orders',
    action: 'cancel',
    description: 'Cancel orders',
  },

  // Payments
  {
    code: 'payments:create',
    name: 'Create Payment',
    resource: 'payments',
    action: 'create',
    description: 'Initiate order payments',
  },
  {
    code: 'payments:read',
    name: 'Read Payments',
    resource: 'payments',
    action: 'read',
    description: 'View payment transactions',
  },
  {
    code: 'payments:refund',
    name: 'Refund Payment',
    resource: 'payments',
    action: 'refund',
    description: 'Issue payment refunds',
  },

  // Reviews
  {
    code: 'reviews:create',
    name: 'Create Review',
    resource: 'reviews',
    action: 'create',
    description: 'Write product reviews',
  },
  {
    code: 'reviews:read',
    name: 'Read Reviews',
    resource: 'reviews',
    action: 'read',
    description: 'View product reviews',
  },
  {
    code: 'reviews:update',
    name: 'Update Review',
    resource: 'reviews',
    action: 'update',
    description: 'Edit own product reviews',
  },
  {
    code: 'reviews:delete',
    name: 'Delete Review',
    resource: 'reviews',
    action: 'delete',
    description: 'Delete product reviews',
  },
];

const ROLE_PERMISSION_CODES: Record<string, string[]> = {
  [SYSTEM_ROLE_CODES.CUSTOMER]: [
    'profile:read',
    'profile:update',
    'addresses:create',
    'addresses:read',
    'addresses:update',
    'addresses:delete',
    'stores:read',
    'categories:read',
    'products:read',
    'cart:read',
    'cart:update',
    'orders:create',
    'orders:read',
    'orders:cancel',
    'payments:create',
    'payments:read',
    'reviews:create',
    'reviews:read',
    'reviews:update',
    'reviews:delete',
  ],
  [SYSTEM_ROLE_CODES.SELLER]: [
    'profile:read',
    'profile:update',
    'addresses:create',
    'addresses:read',
    'addresses:update',
    'addresses:delete',
    'stores:create',
    'stores:read',
    'stores:update',
    'categories:read',
    'products:create',
    'products:read',
    'products:update',
    'products:delete',
    'inventory:read',
    'inventory:update',
    'orders:read',
    'orders:update',
    'payments:read',
    'reviews:read',
  ],
  [SYSTEM_ROLE_CODES.ADMIN]: [
    PERMISSION_CODES.PERMISSIONS_READ,
    PERMISSION_CODES.ROLES_READ,
    PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS,
    PERMISSION_CODES.USERS_READ_PERMISSIONS,
    PERMISSION_CODES.USERS_MANAGE_PERMISSIONS,
    'users:read',
    'users:update',
    'profile:read',
    'profile:update',
    'addresses:read',
    'stores:create',
    'stores:read',
    'stores:update',
    'stores:delete',
    'categories:create',
    'categories:read',
    'categories:update',
    'categories:delete',
    'products:create',
    'products:read',
    'products:update',
    'products:delete',
    'inventory:read',
    'inventory:update',
    'orders:read',
    'orders:update',
    'orders:cancel',
    'payments:read',
    'payments:refund',
    'reviews:read',
    'reviews:delete',
  ],
  [SYSTEM_ROLE_CODES.SUPER_ADMIN]: DEFAULT_PERMISSIONS.map((p) => p.code),
};

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set in environment or .env');
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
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
          throw new Error(
            `Missing seeded permission ID for "${permissionCode}"`,
          );
        }
        mappings.push({ roleId, permissionId });
      }
    }

    const { count: addedMappings } = await prisma.rolePermission.createMany({
      data: mappings,
      skipDuplicates: true,
    });

    console.log(
      `Auth seed complete: ${roleIdByCode.size} roles, ${permissionIdByCode.size} permissions, ${addedMappings} new role-permission mappings.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Auth seed failed:', error);
  process.exit(1);
});
