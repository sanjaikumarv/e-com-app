import type { ReactNode } from 'react';
import { cn } from '@/src/utils';

export type AlertVariant = 'error' | 'success' | 'info';

export interface AlertProps {
  children: ReactNode;
  variant?: AlertVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-blue-200 bg-blue-50 text-blue-800',
};

export default function Alert({
  children,
  variant = 'info',
  className,
}: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg border px-3.5 py-2.5 text-sm',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}
