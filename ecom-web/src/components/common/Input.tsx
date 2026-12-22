import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/src/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  rightSlot?: ReactNode;
  containerClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

export default function Input({
  label,
  error,
  hint,
  rightSlot,
  className,
  containerClassName,
  id,
  name,
  ref,
  ...props
}: InputProps) {
  const inputId = id ?? name;

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          name={name}
          aria-invalid={Boolean(error)}
          className={cn(
            'block h-10 w-full rounded-lg border bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 dark:bg-zinc-950 dark:text-zinc-100',
            error
              ? 'border-red-500 focus:ring-red-200'
              : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-200 dark:border-zinc-700 dark:focus:border-zinc-400',
            rightSlot && 'pr-10',
            className,
          )}
          {...props}
        />
        {rightSlot && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2.5">
            {rightSlot}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
