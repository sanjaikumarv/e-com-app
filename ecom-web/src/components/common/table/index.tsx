'use client';

import { memo, useState } from 'react';
import {
  getCoreRowModel,
  getFilteredRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from '@tanstack/react-table/legacy';
import { cn } from '@/src/utils';
import SearchFilter from './search-filter';
import TableBody from './table-body';
import TableHeader from './table-header';
import TablePagination, { type PaginationMeta } from './table-pagination';
import TableSkeleton from './table-skeleton';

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

export { default as SearchFilter } from './search-filter';
export { default as TableBody } from './table-body';
export { default as TableHeader } from './table-header';
export { default as TablePagination } from './table-pagination';
export { default as TableSkeleton } from './table-skeleton';
export type { SearchFilterProps } from './search-filter';
export type { TableBodyProps } from './table-body';
export type { TableHeaderProps } from './table-header';
export type { PaginationMeta, TablePaginationProps } from './table-pagination';
export type { TableSkeletonProps } from './table-skeleton';
export default memo(DataTable) as typeof DataTable;
