const AUTH_SERVICE_PREFIX = '/v1/auth-service';

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER_CUSTOMER: `${AUTH_SERVICE_PREFIX}/auth/register/customer`,
    REGISTER_SELLER: `${AUTH_SERVICE_PREFIX}/auth/register/seller`,
    CREATE_SELLER_STAFF: `${AUTH_SERVICE_PREFIX}/auth/seller/staff`,
    LOGIN: `${AUTH_SERVICE_PREFIX}/auth/login`,
    REFRESH: `${AUTH_SERVICE_PREFIX}/auth/refresh`,
    FORGOT_PASSWORD: `${AUTH_SERVICE_PREFIX}/auth/forgot-password`,
    RESET_PASSWORD: `${AUTH_SERVICE_PREFIX}/auth/reset-password`,
    LOGOUT: `${AUTH_SERVICE_PREFIX}/auth/logout`,
    LOGOUT_CURRENT_DEVICE: `${AUTH_SERVICE_PREFIX}/auth/logout/current-device`,
    LOGOUT_OTHER_DEVICES: `${AUTH_SERVICE_PREFIX}/auth/logout/other-devices`,
    LOGOUT_ALL_DEVICES: `${AUTH_SERVICE_PREFIX}/auth/logout/all-devices`,
    SESSIONS: `${AUTH_SERVICE_PREFIX}/auth/sessions`,
    SESSION_BY_ID: (sessionId: string) =>
      `${AUTH_SERVICE_PREFIX}/auth/sessions/${sessionId}`,
  },
  USERS: {
    ROOT: `${AUTH_SERVICE_PREFIX}/users`,
    ME_PROFILE: `${AUTH_SERVICE_PREFIX}/users/me/profile`,
    ME_PERMISSIONS: `${AUTH_SERVICE_PREFIX}/users/me/permissions`,
    USER_PERMISSIONS: (userId: string) =>
      `${AUTH_SERVICE_PREFIX}/users/${userId}/permissions`,
  },
  ROLES: {
    ROOT: `${AUTH_SERVICE_PREFIX}/roles`,
    PERMISSIONS: (roleId: string) =>
      `${AUTH_SERVICE_PREFIX}/roles/${roleId}/permissions`,
    REMOVE_PERMISSION: (roleId: string, permissionId: string) =>
      `${AUTH_SERVICE_PREFIX}/roles/${roleId}/permissions/${permissionId}`,
  },
  PERMISSIONS: {
    ROOT: `${AUTH_SERVICE_PREFIX}/permissions`,
    BY_ID: (id: string) => `${AUTH_SERVICE_PREFIX}/permissions/${id}`,
  },
} as const;
