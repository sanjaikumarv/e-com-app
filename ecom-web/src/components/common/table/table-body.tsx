'use client';

import { flexRender } from '@tanstack/react-table';
import type { LegacyReactTable } from '@tanstack/react-table/legacy';

export interface TableBodyProps<TData extends object> {
  table: LegacyReactTable<TData>;
  columnsLength: number;
  emptyMessage?: string;
}

export default function TableBody<TData extends object>({
  table,
  columnsLength,
  emptyMessage = 'No records found.',
}: TableBodyProps<TData>) {
  const rows = table.getRowModel().rows;
  const colSpan = Math.max(columnsLength, 1);

  return (
    <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
      {rows.length === 0 ? (
        <tr>
          <td
            colSpan={colSpan}
            className="px-4 py-10 text-center text-sm text-zinc-500"
          >
            {emptyMessage}
          </td>
        </tr>
      ) : (
        rows.map(function renderRow(row) {
          return (
            <tr
              key={row.id}
              className="transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            >
              {row.getVisibleCells().map(function renderCell(cell) {
                return (
                  <td
                    key={cell.id}
                    className="whitespace-nowrap px-4 py-3.5 text-sm text-zinc-800 dark:text-zinc-200"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                );
              })}
            </tr>
          );
        })
      )}
    </tbody>
  );
}
