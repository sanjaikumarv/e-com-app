export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';
export const PERMISSIONS_KEY = 'permissions';
export const RESPONSE_MESSAGE_KEY = 'responseMessage';

export const REFRESH_TOKEN_COOKIE_NAME = 'refreshToken';

export const SYSTEM_ROLE_CODES = {
  CUSTOMER: 'CUSTOMER',
  SELLER: 'SELLER',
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
} as const;
