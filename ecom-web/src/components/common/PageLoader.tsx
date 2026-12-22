import { cn } from '@/src/utils';
import { LoaderIcon } from './icons';

export interface PageLoaderProps {
  label?: string;
  className?: string;
}

export default function PageLoader({
  label = 'Loading...',
  className,
}: PageLoaderProps) {
  return (
    <div
      className={cn(
        'flex min-h-[240px] w-full flex-col items-center justify-center gap-3 text-sm text-zinc-500',
        className,
      )}
    >
      <LoaderIcon className="animate-spin text-zinc-700" width={24} height={24} />
      <span>{label}</span>
    </div>
  );
}
