export const AUTH_SERVICE_CLIENT = 'AUTH_SERVICE_CLIENT';

export const AUTH_PATTERNS = {
  // Auth
  REGISTER_CUSTOMER: { cmd: 'auth.register_customer' },
  REGISTER_SELLER: { cmd: 'auth.register_seller' },
  CREATE_SELLER_STAFF: { cmd: 'auth.create_seller_staff' },
  LOGIN: { cmd: 'auth.login' },
  REFRESH: { cmd: 'auth.refresh' },
  FORGOT_PASSWORD: { cmd: 'auth.forgot_password' },
  RESET_PASSWORD: { cmd: 'auth.reset_password' },
  LOGOUT: { cmd: 'auth.logout' },
  LOGOUT_CURRENT_DEVICE: { cmd: 'auth.logout_current_device' },
  LOGOUT_OTHER_DEVICES: { cmd: 'auth.logout_other_devices' },
  LOGOUT_ALL_DEVICES: { cmd: 'auth.logout_all_devices' },
  LIST_SESSIONS: { cmd: 'auth.list_sessions' },
  REVOKE_SESSION: { cmd: 'auth.revoke_session' },

  // Token & RBAC verification
  VALIDATE_ACCESS_TOKEN: { cmd: 'auth.validate_access_token' },
  CHECK_PERMISSIONS: { cmd: 'auth.check_permissions' },

  // Users
  USERS_LIST: { cmd: 'users.list' },
  USERS_GET_PROFILE: { cmd: 'users.get_profile' },
  USERS_UPDATE_PROFILE: { cmd: 'users.update_profile' },
  USERS_GET_PERMISSIONS: { cmd: 'users.get_permissions' },
  USERS_ASSIGN_PERMISSION: { cmd: 'users.assign_permission' },
  USERS_FILTER_LIST: { cmd: 'users.filter_list' },

  // Roles
  ROLES_CREATE: { cmd: 'roles.create' },
  ROLES_LIST: { cmd: 'roles.list' },
  ROLES_ADD_PERMISSIONS: { cmd: 'roles.add_permissions' },
  ROLES_GET_PERMISSIONS: { cmd: 'roles.get_permissions' },
  ROLES_REMOVE_PERMISSION: { cmd: 'roles.remove_permission' },

  // Permissions
  PERMISSIONS_CREATE: { cmd: 'permissions.create' },
  PERMISSIONS_LIST: { cmd: 'permissions.list' },
  PERMISSIONS_GET_BY_ID: { cmd: 'permissions.get_by_id' },
  PERMISSIONS_UPDATE: { cmd: 'permissions.update' },
} as const;
