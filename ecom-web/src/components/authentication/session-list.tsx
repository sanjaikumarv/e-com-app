'use client';

import { memo, useMemo } from 'react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import {
  Badge,
  Button,
  DataTable,
  type PaginationMeta,
} from '@/src/components/common';
import { LaptopIcon, LogOutIcon } from '@/src/components/common/icons';
import type { ActiveSession } from '@/src/types';
import { formatDateTime } from '@/src/utils';

export interface SessionListProps {
  sessions: ActiveSession[];
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  currentSessionId: string | null;
  isLoading: boolean;
  revokingId: string | null;
  onRevoke: (sessionId: string) => void;
}

function SessionList({
  sessions,
  pagination,
  onPageChange,
  currentSessionId,
  isLoading,
  revokingId,
  onRevoke,
}: SessionListProps) {
  const columns = useMemo<LegacyColumnDef<ActiveSession, unknown>[]>(
    () => [
      {
        id: 'device',
        header: 'Device',
        cell: function DeviceCell({ row }) {
          const isCurrent = row.original.id === currentSessionId;
          return (
            <div className="flex items-center gap-2.5">
              <LaptopIcon
                width={16}
                height={16}
                className="shrink-0 text-zinc-500"
              />
              <div>
                <div className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
                  <span>{row.original.deviceName ?? 'Unknown Device'}</span>
                  {isCurrent && <Badge variant="success">Current</Badge>}
                </div>
                <p className="text-xs text-zinc-500">
                  {row.original.deviceId ?? row.original.id.slice(0, 8)}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'ipAddress',
        header: 'IP Address',
        cell: function IpCell({ row }) {
          return (
            <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
              {row.original.ipAddress ?? '—'}
            </span>
          );
        },
      },
      {
        accessorKey: 'createdAt',
        header: 'Signed In',
        cell: function CreatedCell({ row }) {
          return formatDateTime(row.original.createdAt);
        },
      },
      {
        accessorKey: 'expiresAt',
        header: 'Expires',
        cell: function ExpiresCell({ row }) {
          return formatDateTime(row.original.expiresAt);
        },
      },
      {
        id: 'actions',
        header: 'Action',
        cell: function ActionCell({ row }) {
          const isCurrent = row.original.id === currentSessionId;
          const isRevoking = revokingId === row.original.id;
          return (
            <Button
              variant={isCurrent ? 'secondary' : 'danger'}
              size="sm"
              loading={isRevoking}
              onClick={function handleClick() {
                onRevoke(row.original.id);
              }}
            >
              <LogOutIcon width={14} height={14} />
              {isCurrent ? 'Sign out' : 'Revoke'}
            </Button>
          );
        },
      },
    ],
    [currentSessionId, onRevoke, revokingId],
  );

  return (
    <DataTable
      columns={columns}
      data={sessions}
      isLoading={isLoading}
      pagination={pagination}
      onPageChange={onPageChange}
      emptyMessage="No active sessions found."
    />
  );
}

export default memo(SessionList);
