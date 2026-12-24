import { SYSTEM_ROLE_CODES, type SystemRoleCode } from './auth.constants.js';
import {
  ADDRESS_PERMISSION_CODES,
  ATTRIBUTE_PERMISSION_CODES,
  BRAND_PERMISSION_CODES,
  CART_PERMISSION_CODES,
  CATEGORY_PERMISSION_CODES,
  INVENTORY_PERMISSION_CODES,
  ORDER_PERMISSION_CODES,
  PAYMENT_PERMISSION_CODES,
  PERMISSION_CODES,
  PRODUCT_PERMISSION_CODES,
  PROFILE_PERMISSION_CODES,
  RBAC_PERMISSION_CODES,
  REVIEW_PERMISSION_CODES,
  SELLER_STAFF_PERMISSION_CODES,
  STORE_PERMISSION_CODES,
  USER_PERMISSION_CODES,
  type PermissionCode,
} from './permissions.constants.js';

export interface SeedRole {
  code: SystemRoleCode;
  name: string;
  description: string;
  isSystem: boolean;
  isActive: boolean;
}

export interface SeedPermission {
  code: PermissionCode;
  name: string;
  resource: string;
  action: string;
  description: string;
}

export const DEFAULT_ADMIN_USER = {
  email: 'admin@gmail.com',
  password: 'admin',
  firstName: 'Admin',
  lastName: 'User',
} as const;

export const DEFAULT_ROLES: SeedRole[] = [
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
    code: SYSTEM_ROLE_CODES.SELLER_STAFF,
    name: 'Seller Staff',
    description:
      'Store staff role created by a seller for inventory and order operations',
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

function toTitleCase(input: string): string {
  return input
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

const PERMISSION_METADATA_OVERRIDES: Partial<
  Record<PermissionCode, { name: string; description: string }>
> = {
  [RBAC_PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS]: {
    name: 'Manage Role Permissions',
    description: 'Assign or remove permissions from roles',
  },
  [RBAC_PERMISSION_CODES.USERS_READ_PERMISSIONS]: {
    name: 'Read User Permissions',
    description: 'View effective and direct permissions for a user',
  },
  [RBAC_PERMISSION_CODES.USERS_MANAGE_PERMISSIONS]: {
    name: 'Manage User Permissions',
    description: 'Grant or deny direct permissions for a user',
  },
};

function definePermission(code: PermissionCode): SeedPermission {
  const [resource, action] = code.split(':');
  const override = PERMISSION_METADATA_OVERRIDES[code];
  const actionLabel = toTitleCase(action);
  const resourceLabel = toTitleCase(resource);

  return {
    code,
    resource,
    action,
    name: override?.name ?? `${actionLabel} ${resourceLabel}`,
    description:
      override?.description ?? `${actionLabel} ${resourceLabel.toLowerCase()}`,
  };
}

/**
 * Automatically derived from `PERMISSION_CODES` (single source of truth).
 * Adding a new permission to `libs/common/src/constants/permissions.constants.ts`
 * automatically registers it for database seeding and SUPER_ADMIN assignment.
 */
export const DEFAULT_PERMISSIONS: SeedPermission[] = Object.values(
  PERMISSION_CODES,
).map((code) => definePermission(code));

export const ROLE_PERMISSION_CODES: Record<SystemRoleCode, PermissionCode[]> = {
  [SYSTEM_ROLE_CODES.CUSTOMER]: [
    ...Object.values(PROFILE_PERMISSION_CODES),
    ...Object.values(ADDRESS_PERMISSION_CODES),
    STORE_PERMISSION_CODES.READ,
    CATEGORY_PERMISSION_CODES.READ,
    BRAND_PERMISSION_CODES.READ,
    ATTRIBUTE_PERMISSION_CODES.READ,
    PRODUCT_PERMISSION_CODES.READ,
    ...Object.values(CART_PERMISSION_CODES),
    ORDER_PERMISSION_CODES.CREATE,
    ORDER_PERMISSION_CODES.READ,
    ORDER_PERMISSION_CODES.CANCEL,
    PAYMENT_PERMISSION_CODES.CREATE,
    PAYMENT_PERMISSION_CODES.READ,
    ...Object.values(REVIEW_PERMISSION_CODES),
  ],
  [SYSTEM_ROLE_CODES.SELLER]: [
    ...Object.values(PROFILE_PERMISSION_CODES),
    ...Object.values(ADDRESS_PERMISSION_CODES),
    ...Object.values(SELLER_STAFF_PERMISSION_CODES),
    ...Object.values(STORE_PERMISSION_CODES),
    ...Object.values(CATEGORY_PERMISSION_CODES),
    ...Object.values(BRAND_PERMISSION_CODES),
    ...Object.values(ATTRIBUTE_PERMISSION_CODES),
    ...Object.values(PRODUCT_PERMISSION_CODES),
    ...Object.values(INVENTORY_PERMISSION_CODES),
    ORDER_PERMISSION_CODES.READ,
    ORDER_PERMISSION_CODES.UPDATE,
    PAYMENT_PERMISSION_CODES.READ,
    REVIEW_PERMISSION_CODES.READ,
  ],
  [SYSTEM_ROLE_CODES.SELLER_STAFF]: [
    ...Object.values(PROFILE_PERMISSION_CODES),
    STORE_PERMISSION_CODES.READ,
    CATEGORY_PERMISSION_CODES.READ,
    CATEGORY_PERMISSION_CODES.CREATE,
    CATEGORY_PERMISSION_CODES.UPDATE,
    BRAND_PERMISSION_CODES.READ,
    ATTRIBUTE_PERMISSION_CODES.READ,
    PRODUCT_PERMISSION_CODES.READ,
    PRODUCT_PERMISSION_CODES.UPDATE,
    ...Object.values(INVENTORY_PERMISSION_CODES),
    ORDER_PERMISSION_CODES.READ,
    ORDER_PERMISSION_CODES.UPDATE,
    REVIEW_PERMISSION_CODES.READ,
  ],
  [SYSTEM_ROLE_CODES.ADMIN]: [
    RBAC_PERMISSION_CODES.PERMISSIONS_READ,
    RBAC_PERMISSION_CODES.ROLES_READ,
    RBAC_PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS,
    RBAC_PERMISSION_CODES.USERS_READ_PERMISSIONS,
    RBAC_PERMISSION_CODES.USERS_MANAGE_PERMISSIONS,
    ...Object.values(SELLER_STAFF_PERMISSION_CODES),
    ...Object.values(USER_PERMISSION_CODES),
    ...Object.values(PROFILE_PERMISSION_CODES),
    ADDRESS_PERMISSION_CODES.READ,
    ...Object.values(STORE_PERMISSION_CODES),
    ...Object.values(CATEGORY_PERMISSION_CODES),
    ...Object.values(BRAND_PERMISSION_CODES),
    ...Object.values(ATTRIBUTE_PERMISSION_CODES),
    ...Object.values(PRODUCT_PERMISSION_CODES),
    ...Object.values(INVENTORY_PERMISSION_CODES),
    ORDER_PERMISSION_CODES.READ,
    ORDER_PERMISSION_CODES.UPDATE,
    ORDER_PERMISSION_CODES.CANCEL,
    PAYMENT_PERMISSION_CODES.READ,
    PAYMENT_PERMISSION_CODES.REFUND,
    REVIEW_PERMISSION_CODES.READ,
    REVIEW_PERMISSION_CODES.DELETE,
  ],
  [SYSTEM_ROLE_CODES.SUPER_ADMIN]: DEFAULT_PERMISSIONS.map((p) => p.code),
};
