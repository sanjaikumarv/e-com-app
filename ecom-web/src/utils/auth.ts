import {
  APP_ROUTES,
  DEFAULT_ROUTES,
  LOGIN_REDIRECT_ROUTES,
  ROLE_CODES,
  ROLE_PRIORITY,
  USER_ROLE_REDIRECT,
  type RoleCode,
} from '@/src/constants';

export function resolvePrimaryRole(
  roles: string[] | undefined,
): RoleCode | null {
  if (!roles || roles.length === 0) {
    return null;
  }
  for (const candidate of ROLE_PRIORITY) {
    if (roles.includes(candidate)) {
      return candidate;
    }
  }
  return null;
}

export function getRoleBasePath(roles: string[] | undefined): string {
  const role = resolvePrimaryRole(roles);
  return role ? USER_ROLE_REDIRECT[role] : '';
}

export function getRoleHomeRoute(roles: string[] | undefined): string {
  const role = resolvePrimaryRole(roles);
  return role ? LOGIN_REDIRECT_ROUTES[role] : APP_ROUTES.LOGIN;
}

export function isPublicPathname(pathname: string): boolean {
  return DEFAULT_ROUTES.some((route) => {
    if (route === APP_ROUTES.HOME) {
      return pathname === route;
    }
    return pathname === route || pathname.startsWith(`${route}/`);
  });
}

export function isPathInsideRole(pathname: string, roleBasePath: string): boolean {
  if (!roleBasePath) {
    return false;
  }
  return pathname === roleBasePath || pathname.startsWith(`${roleBasePath}/`);
}

export function canAccessRbac(roles: string[] | undefined): boolean {
  const role = resolvePrimaryRole(roles);
  return role === ROLE_CODES.ADMIN || role === ROLE_CODES.SUPER_ADMIN;
}

export function canManageSellerStaff(roles: string[] | undefined): boolean {
  const role = resolvePrimaryRole(roles);
  return (
    role === ROLE_CODES.SELLER ||
    role === ROLE_CODES.ADMIN ||
    role === ROLE_CODES.SUPER_ADMIN
  );
}

export function buildPermissionCode(subject: string, action: string): string {
  return `${subject.trim().toLowerCase()}:${action.trim().toLowerCase()}`;
}
