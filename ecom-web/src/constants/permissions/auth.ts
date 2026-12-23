export const RBAC_PERMISSION_CODES = {
  PERMISSIONS_CREATE: "permissions:create",
  PERMISSIONS_READ: "permissions:read",
  PERMISSIONS_UPDATE: "permissions:update",
  ROLES_CREATE: "roles:create",
  ROLES_READ: "roles:read",
  ROLES_MANAGE_PERMISSIONS: "roles:manage_permissions",
  USERS_READ_PERMISSIONS: "users:read_permissions",
  USERS_MANAGE_PERMISSIONS: "users:manage_permissions",
} as const;

export const SELLER_STAFF_PERMISSION_CODES = {
  CREATE: "seller_staff:create",
  READ: "seller_staff:read",
  UPDATE: "seller_staff:update",
  DELETE: "seller_staff:delete",
} as const;

export const USER_PERMISSION_CODES = {
  READ: "users:read",
  UPDATE: "users:update",
} as const;

export const PROFILE_PERMISSION_CODES = {
  READ: "profile:read",
  UPDATE: "profile:update",
} as const;

export const ADDRESS_PERMISSION_CODES = {
  CREATE: "addresses:create",
  READ: "addresses:read",
  UPDATE: "addresses:update",
  DELETE: "addresses:delete",
} as const;
