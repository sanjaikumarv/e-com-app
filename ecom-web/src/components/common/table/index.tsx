'use client';

import { memo, useState } from 'react';
import {
  getCoreRowModel,
  getFilteredRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from '@tanstack/react-table/legacy';
import { cn } from '@/src/utils';
import SearchFilter from './SearchFilter';
import TableBody from './TableBody';
import TableHeader from './TableHeader';
import TablePagination, { type PaginationMeta } from './TablePagination';
import TableSkeleton from './TableSkeleton';

export interface DataTableProps<TData extends object> {
  columns: LegacyColumnDef<TData, unknown>[];
  data: TData[];
  columnsLength?: number;
  isLoading?: boolean;
  emptyMessage?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function DataTable<TData extends object>({
  columns,
  data,
  columnsLength = 5,
  isLoading = false,
  emptyMessage = 'No records found.',
  searchable = false,
  searchPlaceholder,
  pagination,
  onPageChange,
  className,
}: DataTableProps<TData>) {
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useLegacyTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
  });

  if (isLoading) {
    return (
      <div className={cn('w-full', className)}>
        <TableSkeleton columns={columns.length || columnsLength} />
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {searchable && (
        <SearchFilter
          globalFilter={globalFilter}
          setGlobalFilter={setGlobalFilter}
          placeholder={searchPlaceholder}
        />
      )}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <TableHeader table={table} />
            <TableBody
              table={table}
              columnsLength={columns.length || columnsLength}
              emptyMessage={emptyMessage}
            />
          </table>
        </div>

        <TablePagination
          pagination={pagination}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
}

export { default as SearchFilter } from './SearchFilter';
export { default as TableBody } from './TableBody';
export { default as TableHeader } from './TableHeader';
export { default as TablePagination } from './TablePagination';
export { default as TableSkeleton } from './TableSkeleton';
export type { SearchFilterProps } from './SearchFilter';
export type { TableBodyProps } from './TableBody';
export type { TableHeaderProps } from './TableHeader';
export type { PaginationMeta, TablePaginationProps } from './TablePagination';
export type { TableSkeletonProps } from './TableSkeleton';
export default memo(DataTable) as typeof DataTable;
