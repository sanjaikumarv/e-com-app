'use client';

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export default function TableSkeleton({
  rows = 5,
  columns = 4,
}: TableSkeletonProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="animate-pulse">
        <table className="w-full min-w-[600px] border-collapse text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
            <tr>
              {Array.from({ length: columns }).map(
                function renderHeadSkeleton(_item, index) {
                  return (
                    <th key={index} className="px-4 py-3 text-left">
                      <div className="h-3.5 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                    </th>
                  );
                },
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {Array.from({ length: rows }).map(
              function renderRowSkeleton(_row, rowIndex) {
                return (
                  <tr key={rowIndex}>
                    {Array.from({ length: columns }).map(
                      function renderCellSkeleton(_cell, colIndex) {
                        return (
                          <td key={colIndex} className="px-4 py-3.5">
                            <div className="h-4 w-3/4 rounded bg-zinc-100 dark:bg-zinc-800/70" />
                          </td>
                        );
                      },
                    )}
                  </tr>
                );
              },
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
