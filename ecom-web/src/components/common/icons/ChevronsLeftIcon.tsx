import { ChevronsLeft } from 'lucide-react';
import type { IconProps } from './types';

export default function ChevronsLeftIcon({
  width = 14,
  height = 14,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <ChevronsLeft
      width={width}
      height={height}
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
