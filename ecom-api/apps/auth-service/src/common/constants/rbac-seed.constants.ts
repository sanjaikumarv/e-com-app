import {
  SYSTEM_ROLE_CODES,
  type SystemRoleCode,
} from './auth.constants.js';
import {
  ADDRESS_PERMISSION_CODES,
  ATTRIBUTE_PERMISSION_CODES,
  BRAND_PERMISSION_CODES,
  CART_PERMISSION_CODES,
  CATEGORY_PERMISSION_CODES,
  INVENTORY_PERMISSION_CODES,
  ORDER_PERMISSION_CODES,
  PAYMENT_PERMISSION_CODES,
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

function definePermission(
  code: PermissionCode,
  name: string,
  description: string,
): SeedPermission {
  const [resource, action] = code.split(':');
  return { code, name, resource, action, description };
}

export const DEFAULT_PERMISSIONS: SeedPermission[] = [
  definePermission(
    RBAC_PERMISSION_CODES.PERMISSIONS_CREATE,
    'Create Permissions',
    'Create new permission definitions',
  ),
  definePermission(
    RBAC_PERMISSION_CODES.PERMISSIONS_READ,
    'Read Permissions',
    'View permission definitions',
  ),
  definePermission(
    RBAC_PERMISSION_CODES.PERMISSIONS_UPDATE,
    'Update Permissions',
    'Update existing permission definitions',
  ),
  definePermission(
    RBAC_PERMISSION_CODES.ROLES_CREATE,
    'Create Roles',
    'Create new roles',
  ),
  definePermission(
    RBAC_PERMISSION_CODES.ROLES_READ,
    'Read Roles',
    'View roles and their assigned permissions',
  ),
  definePermission(
    RBAC_PERMISSION_CODES.ROLES_MANAGE_PERMISSIONS,
    'Manage Role Permissions',
    'Assign or remove permissions from roles',
  ),
  definePermission(
    RBAC_PERMISSION_CODES.USERS_READ_PERMISSIONS,
    'Read User Permissions',
    'View effective and direct permissions for a user',
  ),
  definePermission(
    RBAC_PERMISSION_CODES.USERS_MANAGE_PERMISSIONS,
    'Manage User Permissions',
    'Grant or deny direct permissions for a user',
  ),
  definePermission(
    SELLER_STAFF_PERMISSION_CODES.CREATE,
    'Create Seller Staff',
    'Create staff accounts for a seller store',
  ),
  definePermission(
    SELLER_STAFF_PERMISSION_CODES.READ,
    'Read Seller Staff',
    'View staff accounts belonging to a seller store',
  ),
  definePermission(
    SELLER_STAFF_PERMISSION_CODES.UPDATE,
    'Update Seller Staff',
    'Update staff accounts belonging to a seller store',
  ),
  definePermission(
    SELLER_STAFF_PERMISSION_CODES.DELETE,
    'Delete Seller Staff',
    'Remove or deactivate staff accounts for a seller store',
  ),
  definePermission(
    USER_PERMISSION_CODES.READ,
    'Read Users',
    'View user accounts',
  ),
  definePermission(
    USER_PERMISSION_CODES.UPDATE,
    'Update Users',
    'Update user accounts and status',
  ),
  definePermission(
    PROFILE_PERMISSION_CODES.READ,
    'Read Profile',
    'View own user profile',
  ),
  definePermission(
    PROFILE_PERMISSION_CODES.UPDATE,
    'Update Profile',
    'Update own user profile',
  ),
  definePermission(
    ADDRESS_PERMISSION_CODES.CREATE,
    'Create Address',
    'Add a shipping/billing address',
  ),
  definePermission(
    ADDRESS_PERMISSION_CODES.READ,
    'Read Addresses',
    'View own saved addresses',
  ),
  definePermission(
    ADDRESS_PERMISSION_CODES.UPDATE,
    'Update Address',
    'Update own saved address',
  ),
  definePermission(
    ADDRESS_PERMISSION_CODES.DELETE,
    'Delete Address',
    'Delete own saved address',
  ),
  definePermission(
    STORE_PERMISSION_CODES.CREATE,
    'Create Store',
    'Create a seller store',
  ),
  definePermission(
    STORE_PERMISSION_CODES.READ,
    'Read Stores',
    'View store details',
  ),
  definePermission(
    STORE_PERMISSION_CODES.UPDATE,
    'Update Store',
    'Update store details',
  ),
  definePermission(
    STORE_PERMISSION_CODES.DELETE,
    'Delete Store',
    'Delete or deactivate a store',
  ),
  definePermission(
    CATEGORY_PERMISSION_CODES.CREATE,
    'Create Category',
    'Create product categories',
  ),
  definePermission(
    CATEGORY_PERMISSION_CODES.READ,
    'Read Categories',
    'Browse product categories',
  ),
  definePermission(
    CATEGORY_PERMISSION_CODES.UPDATE,
    'Update Category',
    'Update product categories',
  ),
  definePermission(
    CATEGORY_PERMISSION_CODES.DELETE,
    'Delete Category',
    'Delete product categories',
  ),
  definePermission(
    BRAND_PERMISSION_CODES.CREATE,
    'Create Brand',
    'Create product brands',
  ),
  definePermission(
    BRAND_PERMISSION_CODES.READ,
    'Read Brands',
    'Browse product brands',
  ),
  definePermission(
    BRAND_PERMISSION_CODES.UPDATE,
    'Update Brand',
    'Update product brands',
  ),
  definePermission(
    BRAND_PERMISSION_CODES.DELETE,
    'Delete Brand',
    'Delete product brands',
  ),
  definePermission(
    ATTRIBUTE_PERMISSION_CODES.CREATE,
    'Create Attribute',
    'Create product attributes',
  ),
  definePermission(
    ATTRIBUTE_PERMISSION_CODES.READ,
    'Read Attributes',
    'Browse product attributes',
  ),
  definePermission(
    ATTRIBUTE_PERMISSION_CODES.UPDATE,
    'Update Attribute',
    'Update product attributes',
  ),
  definePermission(
    ATTRIBUTE_PERMISSION_CODES.DELETE,
    'Delete Attribute',
    'Delete product attributes',
  ),
  definePermission(
    PRODUCT_PERMISSION_CODES.CREATE,
    'Create Product',
    'Create new product listings',
  ),
  definePermission(
    PRODUCT_PERMISSION_CODES.READ,
    'Read Products',
    'Browse and view products',
  ),
  definePermission(
    PRODUCT_PERMISSION_CODES.UPDATE,
    'Update Product',
    'Update product details',
  ),
  definePermission(
    PRODUCT_PERMISSION_CODES.DELETE,
    'Delete Product',
    'Delete product listings',
  ),
  definePermission(
    INVENTORY_PERMISSION_CODES.READ,
    'Read Inventory',
    'View stock and inventory levels',
  ),
  definePermission(
    INVENTORY_PERMISSION_CODES.UPDATE,
    'Update Inventory',
    'Adjust product stock quantities',
  ),
  definePermission(
    CART_PERMISSION_CODES.READ,
    'Read Cart',
    'View shopping cart items',
  ),
  definePermission(
    CART_PERMISSION_CODES.UPDATE,
    'Update Cart',
    'Add, update, or remove shopping cart items',
  ),
  definePermission(
    ORDER_PERMISSION_CODES.CREATE,
    'Create Order',
    'Place new orders',
  ),
  definePermission(ORDER_PERMISSION_CODES.READ, 'Read Orders', 'View orders'),
  definePermission(
    ORDER_PERMISSION_CODES.UPDATE,
    'Update Order',
    'Update order status and fulfillment details',
  ),
  definePermission(
    ORDER_PERMISSION_CODES.CANCEL,
    'Cancel Order',
    'Cancel orders',
  ),
  definePermission(
    PAYMENT_PERMISSION_CODES.CREATE,
    'Create Payment',
    'Initiate order payments',
  ),
  definePermission(
    PAYMENT_PERMISSION_CODES.READ,
    'Read Payments',
    'View payment transactions',
  ),
  definePermission(
    PAYMENT_PERMISSION_CODES.REFUND,
    'Refund Payment',
    'Issue payment refunds',
  ),
  definePermission(
    REVIEW_PERMISSION_CODES.CREATE,
    'Create Review',
    'Write product reviews',
  ),
  definePermission(
    REVIEW_PERMISSION_CODES.READ,
    'Read Reviews',
    'View product reviews',
  ),
  definePermission(
    REVIEW_PERMISSION_CODES.UPDATE,
    'Update Review',
    'Edit own product reviews',
  ),
  definePermission(
    REVIEW_PERMISSION_CODES.DELETE,
    'Delete Review',
    'Delete product reviews',
  ),
];

export const ROLE_PERMISSION_CODES: Record<SystemRoleCode, PermissionCode[]> = {
  [SYSTEM_ROLE_CODES.CUSTOMER]: [
    ...Object.values(PROFILE_PERMISSION_CODES),
    ...Object.values(ADDRESS_PERMISSION_CODES),
    STORE_PERMISSION_CODES.READ,
    CATEGORY_PERMISSION_CODES.READ,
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
    STORE_PERMISSION_CODES.CREATE,
    STORE_PERMISSION_CODES.READ,
    STORE_PERMISSION_CODES.UPDATE,
    CATEGORY_PERMISSION_CODES.READ,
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
