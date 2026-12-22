'use client';

import { flexRender } from '@tanstack/react-table';
import type { LegacyReactTable } from '@tanstack/react-table/legacy';

export interface TableHeaderProps<TData extends object> {
  table: LegacyReactTable<TData>;
}

export default function TableHeader<TData extends object>({
  table,
}: TableHeaderProps<TData>) {
  return (
    <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      {table.getHeaderGroups().map(function renderHeaderGroup(headerGroup) {
        return (
          <tr key={headerGroup.id}>
            {headerGroup.headers.map(function renderHeader(header) {
              return (
                <th
                  key={header.id}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </th>
              );
            })}
          </tr>
        );
      })}
    </thead>
  );
}
