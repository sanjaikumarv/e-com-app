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

export type SystemRoleCode =
  (typeof SYSTEM_ROLE_CODES)[keyof typeof SYSTEM_ROLE_CODES];

export * from './permissions.constants.js';
