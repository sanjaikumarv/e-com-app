import { Menu } from 'lucide-react';
import type { IconProps } from './types';

export default function MenuIcon({
  width = 18,
  height = 18,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <Menu
      width={width}
      height={height}
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
