import type { ReactNode } from 'react';

export interface GuestShellProps {
  children: ReactNode;
}

export default function GuestShell({ children }: GuestShellProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      {children}
    </div>
  );
}
