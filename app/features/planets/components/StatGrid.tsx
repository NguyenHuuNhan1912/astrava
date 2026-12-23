import { useTranslation } from "react-i18next";

import { cn } from "~/lib/utils";

import type { BodyStat } from "../utils/body-stats";

interface StatGridProps {
  stats: BodyStat[];
  className?: string;
  columns?: 2 | 3;
}

export function StatGrid({ stats, className, columns = 2 }: StatGridProps) {
  const { t } = useTranslation("planets");
  return (
    <dl className={cn("grid gap-px overflow-hidden rounded-xl bg-white/[0.06]", columns === 3 ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-2", className)}>
      {stats.map((stat) => (
        <div key={stat.key} className="flex flex-col gap-1 bg-space-900/90 px-3.5 py-3">
          <dt className="label-caps text-[10px]!">{t(`stats.${stat.key}`)}</dt>
          <dd className="text-sm leading-snug font-medium text-white tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
