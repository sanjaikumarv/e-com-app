'use client';

import { memo, useMemo } from 'react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Badge, Button, DataTable } from '@/src/components/common';
import { ShieldIcon } from '@/src/components/common/icons';
import type { Role } from '@/src/types';

export interface RoleListProps {
  data: Role[];
  isLoading: boolean;
  onManagePermissions: (role: Role) => void;
}

function RoleList({ data, isLoading, onManagePermissions }: RoleListProps) {
  const columns = useMemo<LegacyColumnDef<Role, unknown>[]>(
    () => [
      {
        id: 'index',
        header: 'S.No.',
        cell: function IndexCell({ row }) {
          return row.index + 1;
        },
      },
      {
        accessorKey: 'name',
        header: 'Role',
        cell: function NameCell({ row }) {
          return (
            <div className="flex items-center gap-2">
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {row.original.name}
              </span>
              {row.original.isSystem && <Badge variant="info">System</Badge>}
            </div>
          );
        },
      },
      {
        accessorKey: 'code',
        header: 'Code',
        cell: function CodeCell({ row }) {
          return (
            <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
              {row.original.code}
            </span>
          );
        },
      },
      {
        accessorKey: 'isActive',
        header: 'Status',
        cell: function StatusCell({ row }) {
          return (
            <Badge variant={row.original.isActive ? 'success' : 'neutral'}>
              {row.original.isActive ? 'Active' : 'Inactive'}
            </Badge>
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: function ActionsCell({ row }) {
          return (
            <Button
              variant="secondary"
              size="sm"
              onClick={function handleManage() {
                onManagePermissions(row.original);
              }}
            >
              <ShieldIcon width={14} height={14} />
              Permissions
            </Button>
          );
        },
      },
    ],
    [onManagePermissions],
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      emptyMessage="No roles found. Run the auth seeder to populate system roles."
    />
  );
}

export default memo(RoleList);
