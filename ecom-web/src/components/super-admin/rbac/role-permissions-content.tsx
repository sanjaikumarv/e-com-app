'use client';

import { PageLoader } from '@/src/components/common';
import type { Permission, Role } from '@/src/types';
import PermissionAccordion from './permission-accordion';

export interface RolePermissionsContentProps {
  role: Role | null;
  groupedPermissions: Record<string, Permission[]>;
  assignedPermissionIds: Set<string>;
  activeResource: string | null;
  isLoading: boolean;
  isUpdating: boolean;
  onSelectResource: (resource: string | null) => void;
  onTogglePermission: (permissionId: string, checked: boolean) => void;
}

export default function RolePermissionsContent({
  role,
  groupedPermissions,
  assignedPermissionIds,
  activeResource,
  isLoading,
  isUpdating,
  onSelectResource,
  onTogglePermission,
}: RolePermissionsContentProps) {
  const resources = Object.keys(groupedPermissions).sort();

  return (
    <div className="space-y-4">
      <div className="border-b border-zinc-100 pr-8 pb-3 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          {role ? `Permissions — ${role.name}` : 'Permissions'}
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500">
          Toggle resource permissions assigned to this role.
        </p>
      </div>

      {isLoading ? (
        <PageLoader label="Loading role permissions..." />
      ) : (
        <div className="divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {resources.map(function renderGroup(resource) {
            return (
              <PermissionAccordion
                key={resource}
                resource={resource}
                permissions={groupedPermissions[resource] ?? []}
                assignedIds={assignedPermissionIds}
                isActive={activeResource === resource}
                disabled={isUpdating}
                onToggleActive={function toggle() {
                  onSelectResource(
                    activeResource === resource ? null : resource,
                  );
                }}
                onPermissionToggle={onTogglePermission}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
