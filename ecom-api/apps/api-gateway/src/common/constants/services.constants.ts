export const AUTH_SERVICE_CLIENT = 'AUTH_SERVICE_CLIENT';

export const AUTH_RPC_PATTERNS = {
  VALIDATE_ACCESS_TOKEN: { cmd: 'auth.validate_access_token' },
  CHECK_PERMISSIONS: { cmd: 'auth.check_permissions' },
} as const;
