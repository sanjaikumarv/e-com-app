'use client';

import { Badge } from '@/src/components/common';
import { useAuth } from '@/src/contexts';
import { formatUserDisplayName } from '@/src/utils';

export interface DashboardHeaderProps {
  label: string;
  description: string;
}

export default function DashboardHeader({
  label,
  description,
}: DashboardHeaderProps) {
  const { user, sessionId } = useAuth();
  const displayName = formatUserDisplayName(
    user?.firstName,
    user?.lastName,
    user?.email,
  );

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          {label}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Welcome back, {displayName}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(user?.roles ?? []).map(function renderRole(role) {
          return (
            <Badge key={role} variant="info">
              {role}
            </Badge>
          );
        })}
        {sessionId && (
          <Badge variant="neutral">Session: {sessionId.slice(0, 8)}...</Badge>
        )}
      </div>
    </div>
  );
}
