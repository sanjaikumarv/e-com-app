'use client';

import { memo, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/src/utils';

export interface IconWrapperProps {
  children: ReactNode;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  position?: 'left' | 'right';
  tooltip?: boolean;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
  type?: 'button' | 'submit' | 'reset';
}

export function IconWrapper({
  children,
  onClick,
  position = 'right',
  className,
  disabled = false,
  tooltip = false,
  ariaLabel,
  type = 'button',
}: IconWrapperProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        position === 'left'
          ? 'flex items-center'
          : 'flex items-center justify-end',
        'rounded text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        tooltip && 'group relative',
        className,
      )}
    >
      {children}
    </button>
  );
}

export default memo(IconWrapper);
