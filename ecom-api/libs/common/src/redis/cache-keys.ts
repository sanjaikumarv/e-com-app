export const CacheKeys = {
  userProfile: (userId: string) => `profile:${userId}`,
  userStatus: (userId: string) => `user-status:${userId}`,

  session: (sessionId: string) => `session:${sessionId}`,
  userActiveSessions: (userId: string) => `sessions:user:${userId}`,

  userPermissions: (userId: string, scopeKey = 'all') =>
    `permissions:user:${userId}:${scopeKey}`,
  userPermissionsPattern: (userId: string) => `permissions:user:${userId}:*`,
  allUserPermissionsPattern: () => 'permissions:user:*',

  permissionsList: () => 'permissions:all',
  permissionById: (id: string) => `permissions:id:${id}`,

  rolesList: () => 'roles:all',
  rolePermissions: (roleId: string) => `roles:id:${roleId}:permissions`,
  allRolePermissionsPattern: () => 'roles:id:*:permissions',
} as const;
