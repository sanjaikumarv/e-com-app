import type { ReactNode } from 'react';
import Link from 'next/link';
import { Card } from '@/src/components/common';

export interface DashboardActionCardProps {
  href: string;
  title: string;
  description: string;
  icon: ReactNode;
}

export default function DashboardActionCard({
  href,
  title,
  description,
  icon,
}: DashboardActionCardProps) {
  return (
    <Link href={href} className="group">
      <Card className="h-full transition-colors group-hover:border-zinc-400">
        <div className="mb-3 text-zinc-700 dark:text-zinc-300">{icon}</div>
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
          {title}
        </h2>
        <p className="mt-1 text-sm text-zinc-500">{description}</p>
      </Card>
    </Link>
  );
}
