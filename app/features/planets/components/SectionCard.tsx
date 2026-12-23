import type { LucideIcon } from "lucide-react";
import type * as React from "react";

import { cn } from "~/lib/utils";

export function SectionCard({
  icon: Icon,
  title,
  children,
  className,
  id,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("rounded-2xl bg-white/[0.025] p-5 ring-1 ring-white/[0.06]", className)}>
      <h2 className="mb-3 flex items-center gap-2 font-display text-base font-semibold text-white">
        <Icon className="size-4 text-stellar" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}
