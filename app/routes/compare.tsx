import { CheckIcon, InfoIcon } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { PageHeader } from "~/components/common/PageHeader";
import { PageShell } from "~/components/common/PageShell";
import { Reveal } from "~/components/common/Reveal";
import { Switch } from "~/components/ui/switch";
import { ComparisonTable } from "~/features/comparison/components/ComparisonTable";
import { MetricChart } from "~/features/comparison/components/MetricChart";
import { SizeComparison } from "~/features/comparison/components/SizeComparison";
import { SolarSystemTabs } from "~/features/comparison/components/SolarSystemTabs";
import { METRICS, type MetricKey } from "~/features/comparison/data/metrics";
import { i18n } from "~/features/internationalization/i18n";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { isPlanetId, PLANET_IDS, type PlanetId } from "~/features/planets/types";
import { cn } from "~/lib/utils";

export async function clientLoader() {
  await i18n.loadNamespaces(["planets"]);
  return null;
}

const DEFAULT_SELECTION: readonly PlanetId[] = ["earth", "mars", "jupiter"];
const CHART_NOTES: Partial<Record<MetricKey, "temperatureNote" | "rotationNote">> = {
  temperature: "temperatureNote",
  rotationPeriod: "rotationNote",
};

function parseSelection(param: string | null): PlanetId[] {
  if (param === null) return [...DEFAULT_SELECTION];
  const requested = new Set(param.split(",").filter(isPlanetId));
  return PLANET_IDS.filter((id) => requested.has(id));
}

export default function Compare() {
  const { t } = useTranslation(["planets", "common"]);
  const [searchParams, setSearchParams] = useSearchParams();
  const selected = useMemo(() => parseSelection(searchParams.get("p")), [searchParams]);
  const logScale = searchParams.get("scale") === "log";

  const update = (next: { ids?: PlanetId[]; log?: boolean }) => {
    setSearchParams(
      (params) => {
        if (next.ids) params.set("p", next.ids.join(","));
        if (next.log !== undefined) {
          if (next.log) params.set("scale", "log");
          else params.delete("scale");
        }
        return params;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  const toggle = (id: PlanetId) => {
    const next = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
    update({ ids: PLANET_IDS.filter((planetId) => next.includes(planetId)) });
  };

  const enough = selected.length >= 2;

  return (
    <PageShell>
      <title>{`${t("compare.title")} · ${t("common:brand.name")}`}</title>
      <PageHeader eyebrow={t("compare.eyebrow")} title={t("compare.title")} intro={t("compare.intro")} />
      <SolarSystemTabs className="mb-8" />

      <section className="glass z-20 lg:sticky lg:top-20 mb-10 flex flex-col gap-4 rounded-3xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <h2 className="label-caps">{t("compare.select")}</h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {t("compare.selectedCount", { count: selected.length })}
            </span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("compare.select")}>
            {PLANET_IDS.map((id) => {
              const active = selected.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(id)}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-full pr-3.5 pl-1.5 text-sm font-medium ring-1 transition outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-white/[0.12] text-white ring-white/25"
                      : "bg-white/[0.02] text-muted-foreground ring-white/[0.08] hover:bg-white/[0.06] hover:text-foreground",
                  )}
                >
                  <PlanetThumb id={id} className={cn("size-6 transition", !active && "opacity-60 grayscale-[40%]")} />
                  {t(`bodies.${id}.name`)}
                  {active && <CheckIcon className="size-3.5 text-stellar" aria-hidden />}
                </button>
              );
            })}
          </div>
        </div>
        <label className="flex max-w-xs cursor-pointer items-start gap-3">
          <Switch checked={logScale} onCheckedChange={(checked) => update({ log: checked })} className="mt-0.5" />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-white">{t("compare.logScale")}</span>
            <span className="text-xs leading-snug text-muted-foreground">{t("compare.logScaleHint")}</span>
          </span>
        </label>
      </section>

      {!enough ? (
        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.03] p-6 text-sm text-muted-foreground ring-1 ring-white/[0.06]" role="status">
          <InfoIcon className="size-5 shrink-0 text-stellar" aria-hidden />
          {t("compare.minimum")}
        </div>
      ) : (
        <div className="flex flex-col gap-14">
          <Reveal>
            <section className="flex flex-col gap-5">
              <h2 className="font-display text-2xl font-semibold text-white">{t("compare.sizeTitle")}</h2>
              <div className="rounded-3xl bg-white/[0.02] p-6 ring-1 ring-white/[0.06]">
                <SizeComparison ids={selected} maxSize={160} />
              </div>
            </section>
          </Reveal>

          <section className="flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-white">{t("compare.chartsTitle")}</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {METRICS.filter((metric) => metric.charted).map((metric, index) => {
                const note = CHART_NOTES[metric.key];
                return (
                  <Reveal key={metric.key} delay={(index % 2) * 0.06}>
                    <MetricChart metric={metric} ids={selected} logScale={logScale} note={note ? t(`compare.${note}`) : undefined} />
                  </Reveal>
                );
              })}
            </div>
          </section>

          <Reveal>
            <section className="flex flex-col gap-5">
              <h2 className="font-display text-2xl font-semibold text-white">{t("compare.tableTitle")}</h2>
              <ComparisonTable ids={selected} />
            </section>
          </Reveal>
        </div>
      )}
    </PageShell>
  );
}
