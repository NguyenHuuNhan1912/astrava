import type * as React from "react";

import { Footer } from "~/components/layout/Footer";
import { cn } from "~/lib/utils";

/** Scrollable content page with the static starry backdrop and footer. */
export function PageShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="page-backdrop flex min-h-dvh flex-col">
      <div className={cn("mx-auto w-full max-w-6xl flex-1 px-5 pt-28 pb-20 sm:px-8", className)}>{children}</div>
      <Footer />
    </div>
  );
}
