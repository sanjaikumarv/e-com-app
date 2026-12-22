import { Loader2 } from "lucide-react";
import type { IconProps } from "./types";

export default function LoaderIcon({
  width = 16,
  height = 16,
  className,
  strokeWidth = 2,
}: IconProps) {
  return (
    <div className="flex justify-center h-screen items-center">
      <Loader2
        width={width}
        height={height}
        className={className}
        strokeWidth={strokeWidth}
        aria-hidden="true"
      />
    </div>
  );
}
