import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function MarketingShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative min-h-svh overflow-hidden bg-background", className)}>
      <div className="pointer-events-none absolute inset-0 bg-app-grid" />
      <div className="pointer-events-none absolute inset-0 bg-glow-top" />
      <div className="pointer-events-none absolute -right-32 top-1/3 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 size-80 rounded-full bg-primary/5 blur-3xl" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}