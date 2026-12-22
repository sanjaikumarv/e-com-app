'use client';

import type { ComponentType, ReactNode } from 'react';
import { useMyPermissions } from '@/src/components/profile/api';
import { useAuth } from '@/src/contexts';
import type { ScopeQuery } from '@/src/types';
import { buildPermissionCode } from '@/src/utils';

export interface CheckAccessProps {
  action: string;
  subject: string;
  children: ReactNode;
  scope?: ScopeQuery;
  fallback?: ReactNode;
  loadingFallback?: ReactNode;
}

export default function CheckAccess({
  action,
  subject,
  children,
  scope,
  fallback = null,
  loadingFallback = null,
}: CheckAccessProps) {
  const { isAuthenticated } = useAuth();
  const permissionsQuery = useMyPermissions(scope, isAuthenticated);

  if (!isAuthenticated) {
    return fallback;
  }

  if (permissionsQuery.isLoading) {
    return loadingFallback;
  }

  const requiredCode = buildPermissionCode(subject, action);
  const effectiveCodes = permissionsQuery.data?.data?.permissions ?? [];
  const hasAccess = effectiveCodes.includes(requiredCode);

  if (!hasAccess) {
    return fallback;
  }

  return children;
}

export interface WithCheckAccessOptions {
  action: string;
  subject: string;
  scope?: ScopeQuery;
  fallback?: ReactNode;
  loadingFallback?: ReactNode;
}

export function withCheckAccess<P extends object>(
  WrappedComponent: ComponentType<P>,
  options: WithCheckAccessOptions,
) {
  function AccessCheckedComponent(props: P) {
    return (
      <CheckAccess
        action={options.action}
        subject={options.subject}
        scope={options.scope}
        fallback={options.fallback}
        loadingFallback={options.loadingFallback}
      >
        <WrappedComponent {...props} />
      </CheckAccess>
    );
  }

  const displayName =
    WrappedComponent.displayName ?? WrappedComponent.name ?? 'Component';
  AccessCheckedComponent.displayName = `withCheckAccess(${displayName})`;

  return AccessCheckedComponent;
}
