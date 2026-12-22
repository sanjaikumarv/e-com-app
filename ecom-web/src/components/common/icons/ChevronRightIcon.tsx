import { ChevronRight } from 'lucide-react';
import type { IconProps } from './types';

export default function ChevronRightIcon({
  width = 16,
  height = 16,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <ChevronRight
      width={width}
      height={height}
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
