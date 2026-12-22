'use client';

import { memo, useEffect, useMemo, type ComponentType, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { PageLoader } from '@/src/components/common';
import { BASE_ROUTES, LOGIN_REDIRECT_ROUTES } from '@/src/constants';
import { useAuth } from '@/src/contexts';
import { isUserMarkedLoggedIn, tokenStorage } from '@/src/lib';
import {
  getRoleBasePath,
  isPathInsideRole,
  isPublicPathname,
  resolvePrimaryRole,
} from '@/src/utils';

export interface RedirectGuardProps {
  children: ReactNode;
}

function RedirectGuard({ children }: RedirectGuardProps) {
  const { user, isAuthenticated, isBootstrapping } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isLoggedIn = !isBootstrapping && isUserMarkedLoggedIn();
  const accessToken = tokenStorage.getToken();
  const hasActiveSession = isLoggedIn && isAuthenticated && Boolean(accessToken);

  const primaryRole = useMemo(
    () => resolvePrimaryRole(user?.roles),
    [user?.roles],
  );

  const currentUserProtectedRoute = useMemo(
    () => getRoleBasePath(user?.roles),
    [user?.roles],
  );

  const isPublicRoute = useMemo(
    () => isPublicPathname(pathname),
    [pathname],
  );

  const isAllowedRoleRoute = useMemo(
    () => isPathInsideRole(pathname, currentUserProtectedRoute),
    [pathname, currentUserProtectedRoute],
  );

  useEffect(() => {
    if (isBootstrapping) {
      return;
    }

    if (!hasActiveSession) {
      if (!isPublicRoute) {
        router.replace(BASE_ROUTES.LOGIN);
      }
      return;
    }

    if (primaryRole && currentUserProtectedRoute && !isAllowedRoleRoute) {
      const targetRoute = LOGIN_REDIRECT_ROUTES[primaryRole];
      if (targetRoute) {
        router.replace(targetRoute);
      }
    }
  }, [
    isBootstrapping,
    hasActiveSession,
    isPublicRoute,
    primaryRole,
    currentUserProtectedRoute,
    isAllowedRoleRoute,
    router,
  ]);

  if (isBootstrapping && !isPublicRoute) {
    return <PageLoader label="Verifying session..." className="min-h-screen" />;
  }

  if (!isBootstrapping && !hasActiveSession && !isPublicRoute) {
    return null;
  }

  if (
    hasActiveSession &&
    primaryRole &&
    currentUserProtectedRoute &&
    !isAllowedRoleRoute
  ) {
    return <PageLoader label="Redirecting..." className="min-h-screen" />;
  }

  return children;
}

export function withRedirectGuard<P extends object>(
  WrappedComponent: ComponentType<P>,
) {
  function GuardedComponent(props: P) {
    return (
      <RedirectGuard>
        <WrappedComponent {...props} />
      </RedirectGuard>
    );
  }

  const displayName =
    WrappedComponent.displayName ?? WrappedComponent.name ?? 'Component';
  GuardedComponent.displayName = `withRedirectGuard(${displayName})`;

  return GuardedComponent;
}

export default memo(RedirectGuard);
