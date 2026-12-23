import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "~/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-white/[0.06] text-foreground/85 ring-1 ring-white/10",
        active: "bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/25",
        completed: "bg-slate-400/10 text-slate-300 ring-1 ring-slate-400/20",
        accent: "bg-electric/15 text-sky-200 ring-1 ring-electric/30",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
