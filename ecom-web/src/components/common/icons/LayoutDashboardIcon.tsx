import { LayoutDashboard } from 'lucide-react';
import type { IconProps } from './types';

export default function LayoutDashboardIcon({
  width = 18,
  height = 18,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <LayoutDashboard
      width={width}
      height={height}
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
