import { Lock } from 'lucide-react';
import type { IconProps } from './types';

export default function LockIcon({
  width = 16,
  height = 16,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <Lock
      width={width}
      height={height}
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
