import { AUTH_API_BASE_URL } from "../../lib/env";

function createServiceEndpoints(baseUrl: string) {
  return {
    ROOT: baseUrl,
    endpoint: (path: string) => `${baseUrl}/api${path}`,
  };
}

const auth = createServiceEndpoints(AUTH_API_BASE_URL);

export const API_ENDPOINTS = {
  AUTH: {
    ROOT: auth.ROOT,
    REGISTER_CUSTOMER: auth.endpoint("/auth/register/customer"),
    REGISTER_SELLER: auth.endpoint("/auth/register/seller"),
    CREATE_SELLER_STAFF: auth.endpoint("/auth/seller/staff"),
    LOGIN: auth.endpoint("/auth/login"),
    REFRESH: auth.endpoint("/auth/refresh"),
    FORGOT_PASSWORD: auth.endpoint("/auth/forgot-password"),
    RESET_PASSWORD: auth.endpoint("/auth/reset-password"),
    LOGOUT: auth.endpoint("/auth/logout"),
    LOGOUT_CURRENT_DEVICE: auth.endpoint("/auth/logout/current-device"),
    LOGOUT_OTHER_DEVICES: auth.endpoint("/auth/logout/other-devices"),
    LOGOUT_ALL_DEVICES: auth.endpoint("/auth/logout/all-devices"),
    SESSIONS: auth.endpoint("/auth/sessions"),
    SESSION_BY_ID: (sessionId: string) =>
      auth.endpoint(`/auth/sessions/${sessionId}`),
  },

  USERS: {
    ROOT: auth.endpoint("/users"),
    ME_PROFILE: auth.endpoint("/users/me/profile"),
    ME_PERMISSIONS: auth.endpoint("/users/me/permissions"),
    USER_PERMISSIONS: (userId: string) =>
      auth.endpoint(`/users/${userId}/permissions`),
  },

  ROLES: {
    ROOT: auth.endpoint("/roles"),
    PERMISSIONS: (roleId: string) =>
      auth.endpoint(`/roles/${roleId}/permissions`),
    REMOVE_PERMISSION: (roleId: string, permissionId: string) =>
      auth.endpoint(`/roles/${roleId}/permissions/${permissionId}`),
  },

  PERMISSIONS: {
    ROOT: auth.endpoint("/permissions"),
    BY_ID: (id: string) => auth.endpoint(`/permissions/${id}`),
  },
} as const;
export const AUTH_SERVICE_ENDPOINTS = {
  REGISTER_CUSTOMER: "/auth/register/customer",
  REGISTER_SELLER: "/auth/register/seller",
  CREATE_SELLER_STAFF: "/auth/seller/staff",
  LOGIN: "/auth/login",
  REFRESH: "/auth/refresh",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  LOGOUT: "/auth/logout",
  LOGOUT_CURRENT_DEVICE: "/auth/logout/current-device",
  LOGOUT_OTHER_DEVICES: "/auth/logout/other-devices",
  LOGOUT_ALL_DEVICES: "/auth/logout/all-devices",
  SESSIONS: "/auth/sessions",
  SESSION_BY_ID: (sessionId: string) => `/auth/sessions/${sessionId}`,
};

export const USERS_ENDPOINTS = {
  ROOT: "/users",
  ME_PROFILE: "/users/me/profile",
  ME_PERMISSIONS: "/users/me/permissions",
  USER_PERMISSIONS: (userId: string) => `/users/${userId}/permissions`,
};

export const ROLES_ENDPOINTS = {
  ROOT: "/roles",
  PERMISSIONS: (roleId: string) => `/roles/${roleId}/permissions`,
  REMOVE_PERMISSION: (roleId: string, permissionId: string) =>
    `/roles/${roleId}/permissions/${permissionId}`,
};

export const PERMISSIONS_ENDPOINTS = {
  ROOT: "/permissions",
  BY_ID: (id: string) => `/permissions/${id}`,
};
