import { ArrowRight } from 'lucide-react';
import type { IconProps } from './types';

export default function ArrowRightIcon({
  width = 16,
  height = 16,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <ArrowRight
      width={width}
      height={height}
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
