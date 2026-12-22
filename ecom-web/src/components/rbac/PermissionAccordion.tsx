'use client';

import { memo } from 'react';
import { ChevronRightIcon } from '@/src/components/common/icons';
import type { Permission } from '@/src/types';
import { cn } from '@/src/utils';

export interface PermissionAccordionProps {
  resource: string;
  permissions: Permission[];
  assignedIds: Set<string>;
  isActive: boolean;
  disabled?: boolean;
  onToggleActive: () => void;
  onPermissionToggle: (permissionId: string, checked: boolean) => void;
}

function PermissionAccordion({
  resource,
  permissions,
  assignedIds,
  isActive,
  disabled = false,
  onToggleActive,
  onPermissionToggle,
}: PermissionAccordionProps) {
  const selectedCount = permissions.filter((p) => assignedIds.has(p.id)).length;

  return (
    <div className="bg-white dark:bg-zinc-900">
      <button
        type="button"
        onClick={onToggleActive}
        className={cn(
          'flex w-full items-center justify-between px-4 py-3 text-left transition-colors',
          isActive
            ? 'bg-zinc-50 dark:bg-zinc-800/80'
            : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40',
        )}
      >
        <div className="flex items-center gap-2.5">
          <ChevronRightIcon
            width={16}
            height={16}
            className={cn(
              'text-zinc-500 transition-transform',
              isActive && 'rotate-90 text-zinc-900 dark:text-zinc-100',
            )}
          />
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-800 dark:text-zinc-200">
            {resource}
          </span>
        </div>
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {selectedCount} / {permissions.length}
        </span>
      </button>

      {isActive && (
        <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 p-4 sm:grid-cols-2 dark:border-zinc-800">
          {permissions.map(function renderPermission(permission) {
            return (
              <label
                key={permission.id}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
              >
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={assignedIds.has(permission.id)}
                  onChange={function handleChange(event) {
                    onPermissionToggle(permission.id, event.target.checked);
                  }}
                  className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
                />
                <span>{permission.action}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default memo(PermissionAccordion);
