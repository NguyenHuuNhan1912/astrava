import type * as React from "react";

import { cn } from "~/lib/utils";

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-white/[0.07] px-1.5 font-sans text-[10px] font-medium text-muted-foreground ring-1 ring-white/10",
        className,
      )}
      {...props}
    />
  );
}

export { Kbd };
