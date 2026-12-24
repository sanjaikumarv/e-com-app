export const QUERY_KEYS = {
  AUTH: {
    SESSIONS: ["auth", "sessions"] as const,
    SESSIONS_LIST: (encodedQuery: string) =>
      ["auth", "sessions", encodedQuery] as const,
  },
  USERS: {
    LIST: (encodedQuery: string) => ["users", "list", encodedQuery] as const,
    ME_PROFILE: ["users", "me", "profile"] as const,
    ME_PERMISSIONS: (scopeType: string, scopeId?: string) =>
      ["users", "me", "permissions", scopeType, scopeId ?? "GLOBAL"] as const,
    USER_PERMISSIONS: (userId: string, scopeType: string, scopeId?: string) =>
      ["users", userId, "permissions", scopeType, scopeId ?? "GLOBAL"] as const,
  },
  ROLES: {
    LIST: ["roles", "list"] as const,
    PERMISSIONS: (roleId: string) => ["roles", roleId, "permissions"] as const,
  },
  PERMISSIONS: {
    LIST: ["permissions", "list"] as const,
    DETAIL: (id: string) => ["permissions", "detail", id] as const,
  },
} as const;
