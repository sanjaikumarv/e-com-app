export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';
export const PERMISSIONS_KEY = 'permissions';
export const RESPONSE_MESSAGE_KEY = 'responseMessage';

export const AUTH_SERVICE_CLIENT = 'AUTH_SERVICE';

export const AUTH_PATTERNS = {
  VALIDATE_ACCESS_TOKEN: { cmd: 'auth.validate_access_token' },
  CHECK_PERMISSIONS: { cmd: 'auth.check_permissions' },
} as const;
