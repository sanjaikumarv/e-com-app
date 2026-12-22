import type { ReactNode } from 'react';
import { GuestShell } from '@/src/components/layout';

export default function GuestLayout({ children }: { children: ReactNode }) {
  return <GuestShell>{children}</GuestShell>;
}
