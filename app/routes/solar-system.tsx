import { ArrowUpRightIcon, BoxIcon, ChartColumnIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { PageHeader } from "~/components/common/PageHeader";
import { PageShell } from "~/components/common/PageShell";
import { Reveal } from "~/components/common/Reveal";
import { Button } from "~/components/ui/button";
import { SizeComparison } from "~/features/comparison/components/SizeComparison";
import { SolarSystemTabs } from "~/features/comparison/components/SolarSystemTabs";
import { FactCard } from "~/features/facts/components/FactCard";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { i18n } from "~/features/internationalization/i18n";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { getPlanet, SUN } from "~/features/planets/data/planets";
import { BODY_IDS, type BodyId, PLANET_IDS } from "~/features/planets/types";

export async function clientLoader() {
  await i18n.loadNamespaces(["planets", "facts"]);
  return null;
}

function BodyCard({ id }: { id: BodyId }) {
  const { t } = useTranslation("planets");
  const f = useFormatters();
  const planet = id === "sun" ? null : getPlanet(id);
  const classification = planet ? planet.classification : "star";
  const secondary = planet
    ? { label: t("stats.distance"), value: f.au(planet.orbit.semiMajorAxisAu) }
    : { label: t("stats.age"), value: f.yearsText(SUN.ageBillionYears * 1e9) };
  const diameter = planet ? planet.diameterKm : SUN.diameterKm;

  return (
    <Link
      to={`/solar-system/${id}`}
      className="group relative flex h-full flex-col gap-5 overflow-hidden rounded-3xl bg-white/[0.03] p-6 ring-1 ring-white/[0.07] transition duration-300 outline-none hover:-translate-y-1 hover:bg-white/[0.05] hover:ring-white/15 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-4">
        <PlanetThumb id={id} className="size-16 transition duration-500 group-hover:scale-110 group-hover:rotate-6" />
        <ArrowUpRightIcon className="size-5 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" aria-hidden />
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="label-caps">{t(`classification.${classification}`)}</p>
        <h2 className="font-display text-2xl font-semibold text-white">{t(`bodies.${id}.name`)}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{t(`bodies.${id}.tagline`)}</p>
      </div>
      <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-4 text-xs">
        <div>
          <dt className="text-muted-foreground">{t("stats.diameter")}</dt>
          <dd className="mt-0.5 font-medium text-foreground/90 tabular-nums">{f.length(diameter)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{secondary.label}</dt>
          <dd className="mt-0.5 font-medium text-foreground/90 tabular-nums">{secondary.value}</dd>
        </div>
      </dl>
    </Link>
  );
}

export default function SolarSystemOverview() {
  const { t } = useTranslation(["planets", "common"]);

  return (
    <PageShell>
      <title>{`${t("overview.title")} · ${t("common:brand.name")}`}</title>
      <PageHeader eyebrow={t("overview.eyebrow")} title={t("overview.title")} intro={t("overview.intro")}>
        <Button asChild>
          <Link to="/">
            <BoxIcon />
            {t("overview.openExplorer")}
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/solar-system/compare">
            <ChartColumnIcon />
            {t("overview.compareCta")}
          </Link>
        </Button>
      </PageHeader>

      <SolarSystemTabs className="mb-8" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BODY_IDS.map((id, index) => (
          <Reveal key={id} delay={Math.min(index, 5) * 0.05}>
            <BodyCard id={id} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-20">
        <section className="flex flex-col gap-6 rounded-3xl bg-white/[0.02] p-6 ring-1 ring-white/[0.06] sm:p-8">
          <div className="flex max-w-2xl flex-col gap-2">
            <h2 className="font-display text-2xl font-semibold text-white">{t("overview.sizeTitle")}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{t("overview.sizeIntro")}</p>
          </div>
          <SizeComparison ids={PLANET_IDS} showSun maxSize={140} />
        </section>
      </Reveal>

      <Reveal className="mt-10">
        <FactCard />
      </Reveal>
    </PageShell>
  );
}
