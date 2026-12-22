'use client';

import { memo, useMemo } from 'react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Badge, DataTable, type PaginationMeta } from '@/src/components/common';
import type { AdminUserListItem } from '@/src/types';
import { formatDateTime, formatUserDisplayName } from '@/src/utils';

export interface UsersListProps {
  data: AdminUserListItem[];
  isLoading: boolean;
  pagination?: PaginationMeta;
  onPageChange: (page: number) => void;
}

function getStatusVariant(status: AdminUserListItem['status']) {
  switch (status) {
    case 'ACTIVE':
      return 'success' as const;
    case 'SUSPENDED':
      return 'warning' as const;
    case 'BLOCKED':
    case 'DELETED':
      return 'danger' as const;
  }
}

function UsersList({
  data,
  isLoading,
  pagination,
  onPageChange,
}: UsersListProps) {
  const columns = useMemo<LegacyColumnDef<AdminUserListItem, unknown>[]>(
    () => [
      {
        id: 'user',
        header: 'User',
        cell: function UserCell({ row }) {
          const item = row.original;
          return (
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                {formatUserDisplayName(
                  item.firstName,
                  item.lastName,
                  item.email,
                )}
              </p>
              <p className="text-xs text-zinc-500">{item.email ?? '—'}</p>
            </div>
          );
        },
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: function PhoneCell({ row }) {
          return (
            <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
              {row.original.phone ?? '—'}
            </span>
          );
        },
      },
      {
        id: 'roles',
        header: 'Roles',
        cell: function RolesCell({ row }) {
          return (
            <div className="flex flex-wrap gap-1">
              {row.original.roles.length === 0 ? (
                <span className="text-xs text-zinc-400">None</span>
              ) : (
                row.original.roles.map(function renderRole(roleCode) {
                  return (
                    <Badge key={roleCode} variant="info">
                      {roleCode.replace(/_/g, ' ')}
                    </Badge>
                  );
                })
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: function StatusCell({ row }) {
          return (
            <Badge variant={getStatusVariant(row.original.status)}>
              {row.original.status}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'isEmailVerified',
        header: 'Verified',
        cell: function VerifiedCell({ row }) {
          return (
            <Badge variant={row.original.isEmailVerified ? 'success' : 'neutral'}>
              {row.original.isEmailVerified ? 'Verified' : 'Pending'}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'createdAt',
        header: 'Joined',
        cell: function JoinedCell({ row }) {
          return formatDateTime(row.original.createdAt);
        },
      },
    ],
    [],
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      pagination={pagination}
      onPageChange={onPageChange}
      emptyMessage="No users match the selected filters."
    />
  );
}

export default memo(UsersList);
