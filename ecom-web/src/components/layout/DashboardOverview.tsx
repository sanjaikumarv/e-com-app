'use client';

import Link from 'next/link';
import { Badge, Card } from '@/src/components/common';
import {
  LaptopIcon,
  ShieldIcon,
  UserIcon,
} from '@/src/components/common/icons';
import { useAuth } from '@/src/contexts';
import {
  canAccessRbac,
  formatUserDisplayName,
  getRoleBasePath,
} from '@/src/utils';

export default function DashboardOverview() {
  const { user, sessionId } = useAuth();
  const basePath = getRoleBasePath(user?.roles);
  const showRbac = canAccessRbac(user?.roles);
  const displayName = formatUserDisplayName(
    user?.firstName,
    user?.lastName,
    user?.email,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Welcome back, {displayName}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Your access token is rotated strictly in memory via your HttpOnly
          refresh cookie.
        </p>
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link href={`${basePath}/sessions`} className="group">
          <Card className="h-full transition-colors group-hover:border-zinc-400">
            <LaptopIcon
              width={20}
              height={20}
              className="mb-3 text-zinc-700 dark:text-zinc-300"
            />
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
              Active Sessions
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              View devices, revoke a single device session, or sign out other
              devices.
            </p>
          </Card>
        </Link>

        <Link href={`${basePath}/profile`} className="group">
          <Card className="h-full transition-colors group-hover:border-zinc-400">
            <UserIcon
              width={20}
              height={20}
              className="mb-3 text-zinc-700 dark:text-zinc-300"
            />
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
              My Profile
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Update profile information and inspect your effective permissions.
            </p>
          </Card>
        </Link>

        {showRbac && (
          <Link href={`${basePath}/rbac`} className="group">
            <Card className="h-full transition-colors group-hover:border-zinc-400">
              <ShieldIcon
                width={20}
                height={20}
                className="mb-3 text-zinc-700 dark:text-zinc-300"
              />
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
                Roles & Permissions
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Create custom roles and toggle grouped permissions per resource.
              </p>
            </Card>
          </Link>
        )}
      </div>
    </div>
  );
}
