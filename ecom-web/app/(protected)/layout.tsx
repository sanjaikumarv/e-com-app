import type { ReactNode } from "react";
import { ProtectedShell } from "@/src/components/layout";

export const instant = false;

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <ProtectedShell>{children}</ProtectedShell>;
}
