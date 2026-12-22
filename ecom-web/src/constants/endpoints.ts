export const API_ENDPOINTS = {
  AUTH: {
    REGISTER_CUSTOMER: '/auth/register/customer',
    REGISTER_SELLER: '/auth/register/seller',
    CREATE_SELLER_STAFF: '/auth/seller/staff',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    LOGOUT: '/auth/logout',
    LOGOUT_CURRENT_DEVICE: '/auth/logout/current-device',
    LOGOUT_OTHER_DEVICES: '/auth/logout/other-devices',
    LOGOUT_ALL_DEVICES: '/auth/logout/all-devices',
    SESSIONS: '/auth/sessions',
    SESSION_BY_ID: (sessionId: string) => `/auth/sessions/${sessionId}`,
  },
  USERS: {
    ROOT: '/users',
    ME_PROFILE: '/users/me/profile',
    ME_PERMISSIONS: '/users/me/permissions',
    USER_PERMISSIONS: (userId: string) => `/users/${userId}/permissions`,
  },
  ROLES: {
    ROOT: '/roles',
    PERMISSIONS: (roleId: string) => `/roles/${roleId}/permissions`,
    REMOVE_PERMISSION: (roleId: string, permissionId: string) =>
      `/roles/${roleId}/permissions/${permissionId}`,
  },
  PERMISSIONS: {
    ROOT: '/permissions',
    BY_ID: (id: string) => `/permissions/${id}`,
  },
} as const;
