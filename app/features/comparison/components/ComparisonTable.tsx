import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { getPlanet } from "~/features/planets/data/planets";
import type { PlanetId } from "~/features/planets/types";

import { METRICS } from "../data/metrics";

/** Accessible table view of every compared value. */
export function ComparisonTable({ ids }: { ids: readonly PlanetId[] }) {
  const { t } = useTranslation("planets");
  const f = useFormatters();
  return (
    <div className="scrollbar-thin overflow-x-auto rounded-2xl ring-1 ring-white/[0.06]">
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-white/[0.04]">
            <th scope="col" className="sticky left-0 z-10 bg-space-900 px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("compare.property")}
            </th>
            {ids.map((id) => (
              <th key={id} scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                <Link to={`/solar-system/${id}`} className="inline-flex items-center gap-2 text-white hover:text-stellar">
                  <PlanetThumb id={id} className="size-5" />
                  {t(`bodies.${id}.name`)}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRICS.map((metric) => (
            <tr key={metric.key} className="border-t border-white/[0.05] hover:bg-white/[0.02]">
              <th scope="row" className="sticky left-0 z-10 bg-space-900 px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground">
                {t(`stats.${metric.key}`)}
              </th>
              {ids.map((id) => (
                <td key={id} className="px-4 py-3 text-foreground/90 tabular-nums">
                  {metric.format(getPlanet(id), f)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
