export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';
export const PERMISSIONS_KEY = 'permissions';
export const RESPONSE_MESSAGE_KEY = 'responseMessage';

export const REFRESH_TOKEN_COOKIE_NAME = 'refreshToken';

export const SYSTEM_ROLE_CODES = {
  CUSTOMER: 'CUSTOMER',
  SELLER: 'SELLER',
  SELLER_STAFF: 'SELLER_STAFF',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export const PERMISSION_CODES = {
  PERMISSIONS_CREATE: 'permissions:create',
  PERMISSIONS_READ: 'permissions:read',
  PERMISSIONS_UPDATE: 'permissions:update',
  ROLES_CREATE: 'roles:create',
  ROLES_READ: 'roles:read',
  ROLES_MANAGE_PERMISSIONS: 'roles:manage_permissions',
  USERS_READ_PERMISSIONS: 'users:read_permissions',
  USERS_MANAGE_PERMISSIONS: 'users:manage_permissions',
  SELLER_STAFF_CREATE: 'seller_staff:create',
  USERS_READ: 'users:read',
  PRODUCTS_READ: 'products:read',
} as const;

export const USER_PERMISSION_CODES = {
  READ: 'users:read',
  UPDATE: 'users:update',
} as const;
