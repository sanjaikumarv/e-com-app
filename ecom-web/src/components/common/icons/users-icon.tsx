import { Users } from 'lucide-react';
import type { IconProps } from './types';

export default function UsersIcon({
  width = 18,
  height = 18,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <Users
      width={width}
      height={height}
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
