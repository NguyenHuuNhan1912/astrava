import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BoxIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudIcon,
  FlaskConicalIcon,
  MoonIcon,
  MountainIcon,
  RocketIcon,
  SparklesIcon,
  TelescopeIcon,
} from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { data, Link, useNavigate } from "react-router";

import type { Route } from "./+types/body-detail";
import { Footer } from "~/components/layout/Footer";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Switch } from "~/components/ui/switch";
import { WithTooltip } from "~/components/ui/tooltip";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { i18n } from "~/features/internationalization/i18n";
import { MISSIONS_BY_BODY } from "~/features/missions/data/missions";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { SectionCard } from "~/features/planets/components/SectionCard";
import { StatGrid } from "~/features/planets/components/StatGrid";
import { getMoonsOf } from "~/features/planets/data/moons";
import { DATA_SNAPSHOT_DATE, getPlanet } from "~/features/planets/data/planets";
import { BODY_IDS, type BodyId, isBodyId } from "~/features/planets/types";
import { getBodyStats, getMoonStats } from "~/features/planets/utils/body-stats";
import { SceneFallback } from "~/features/solar-system/components/SceneFallback";
import { isEditableTarget } from "~/lib/utils";
import { detectWebGLSupport } from "~/lib/webgl";
import { useExplorerStore } from "~/stores/explorer-store";
import { isModalOpen } from "~/stores/ui-store";

const BodyDetailCanvas = lazy(() =>
  import("~/features/solar-system/components/BodyDetailCanvas").then((module) => ({
    default: module.BodyDetailCanvas,
  })),
);

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const bodyId = params.bodyId;
  if (!isBodyId(bodyId)) {
    throw data("Not found", { status: 404 });
  }
  await i18n.loadNamespaces(["planets", "missions"]);
  return { bodyId };
}

function neighbours(id: BodyId): { previous: BodyId; next: BodyId; index: number } {
  const index = BODY_IDS.indexOf(id);
  const previous = BODY_IDS[(index - 1 + BODY_IDS.length) % BODY_IDS.length];
  const next = BODY_IDS[(index + 1) % BODY_IDS.length];
  return { previous, next, index };
}

export default function BodyDetail({ loaderData }: Route.ComponentProps) {
  const { bodyId } = loaderData;
  const { t } = useTranslation(["planets", "common", "missions"]);
  const f = useFormatters();
  const navigate = useNavigate();
  const [showMoons, setShowMoons] = useState(true);
  const [webgl] = useState(detectWebGLSupport);
  const [contextLost, setContextLost] = useState(false);
  const { previous, next, index } = neighbours(bodyId);

  const planet = bodyId === "sun" ? null : getPlanet(bodyId);
  const classification = planet ? planet.classification : "star";
  const moons = planet ? getMoonsOf(planet.id) : [];
  const missions = MISSIONS_BY_BODY[bodyId] ?? [];
  const facts = t(`bodies.${bodyId}.facts`, { returnObjects: true });
  const exploration = t(`bodies.${bodyId}.exploration`, { returnObjects: true });
  const name = t(`bodies.${bodyId}.name`);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || isModalOpen()) return;
      if (event.key === "ArrowLeft") navigate(`/solar-system/${previous}`);
      if (event.key === "ArrowRight") navigate(`/solar-system/${next}`);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, previous, next]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [bodyId]);

  const viewIn3d = () => {
    useExplorerStore.getState().select(bodyId);
    navigate("/");
  };

  return (
    <div className="page-backdrop min-h-dvh">
      <title>{`${name} · ${t("common:brand.name")}`}</title>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(440px,0.9fr)]">
        {/* 3D stage */}
        <div className="relative h-[56dvh] overflow-hidden bg-space-950 lg:sticky lg:top-0 lg:h-dvh">
          {webgl && !contextLost ? (
            <Suspense fallback={null}>
              <BodyDetailCanvas bodyId={bodyId} showMoons={showMoons} onContextLost={() => setContextLost(true)} />
            </Suspense>
          ) : (
            <SceneFallback reason={webgl ? "contextLost" : "unsupported"} onRetry={webgl ? () => setContextLost(false) : undefined} />
          )}
          <div className="pointer-events-none absolute inset-x-0 top-16 flex items-start justify-between gap-3 p-4 sm:p-6">
            <Button asChild variant="glass" size="sm" className="pointer-events-auto">
              <Link to="/solar-system">
                <ArrowLeftIcon />
                {t("detail.backToSystem")}
              </Link>
            </Button>
            {moons.some((moon) => moon.shownIn3d) && (
              <label className="glass pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-full py-1.5 pr-2 pl-3.5 text-xs">
                {t("detail.showMoons")}
                <Switch checked={showMoons} onCheckedChange={setShowMoons} />
              </label>
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-space-950/90 to-transparent p-4 sm:p-6">
            <div className="text-[11px] text-white/55">
              <p>{t("detail.dragHint")}</p>
              {moons.some((moon) => moon.shownIn3d) && <p className="mt-0.5">{t("detail.scaleNote")}</p>}
            </div>
            <nav aria-label={t("detail.planetNav")} className="pointer-events-auto flex items-center gap-1">
              <WithTooltip label={t(`bodies.${previous}.name`)}>
                <Button asChild variant="glass" size="icon-sm">
                  <Link to={`/solar-system/${previous}`} aria-label={t("common:actions.previous")}>
                    <ChevronLeftIcon />
                  </Link>
                </Button>
              </WithTooltip>
              <span className="px-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                {t("detail.position", { index: index + 1, total: BODY_IDS.length })}
              </span>
              <WithTooltip label={t(`bodies.${next}.name`)}>
                <Button asChild variant="glass" size="icon-sm">
                  <Link to={`/solar-system/${next}`} aria-label={t("common:actions.next")}>
                    <ChevronRightIcon />
                  </Link>
                </Button>
              </WithTooltip>
            </nav>
          </div>
        </div>

        {/* Information */}
        <motion.article
          key={bodyId}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 px-5 pt-10 pb-16 sm:px-8 lg:pt-28 lg:pr-12"
        >
          <header className="flex flex-col gap-3">
            <p className="label-caps text-stellar!">{t(`classification.${classification}`)}</p>
            <h1 className="font-display text-5xl font-semibold tracking-tight text-white sm:text-7xl">{name}</h1>
            <p className="text-lg text-foreground/70">{t(`bodies.${bodyId}.tagline`)}</p>
          </header>
          <p className="leading-relaxed text-foreground/80">{t(`bodies.${bodyId}.description`)}</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={viewIn3d}>
              <BoxIcon />
              {t("common:actions.viewIn3d")}
            </Button>
            {planet && (
              <Button asChild variant="secondary">
                <Link to={`/solar-system/compare?p=earth,${planet.id === "earth" ? "mars" : planet.id}`}>
                  {t("overview.compareCta")}
                </Link>
              </Button>
            )}
          </div>

          <section aria-labelledby="stats-heading">
            <h2 id="stats-heading" className="label-caps mb-3">
              {t("sections.keyStats")}
            </h2>
            <StatGrid stats={getBodyStats(bodyId, f, true)} columns={3} />
            {planet && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                {t("panel.moonCountNote", { date: f.monthYear(DATA_SNAPSHOT_DATE) })}
              </p>
            )}
          </section>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <SectionCard icon={FlaskConicalIcon} title={t("sections.composition")}>
              <p className="text-sm leading-relaxed text-foreground/75">{t(`bodies.${bodyId}.composition`)}</p>
            </SectionCard>
            <SectionCard icon={CloudIcon} title={t("sections.atmosphere")}>
              <p className="text-sm leading-relaxed text-foreground/75">{t(`bodies.${bodyId}.atmosphere`)}</p>
            </SectionCard>
            <SectionCard icon={MountainIcon} title={t("sections.surface")} className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
              <p className="text-sm leading-relaxed text-foreground/75">{t(`bodies.${bodyId}.surface`)}</p>
            </SectionCard>
          </div>

          {planet && (
            <SectionCard icon={MoonIcon} title={t("sections.moons")} id="moons">
              {moons.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("sections.noMoons", { name })}</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {moons.map((moon) => (
                    <li key={moon.id} className="flex gap-3 rounded-xl bg-white/[0.03] p-3">
                      <PlanetThumb id={moon.id} className="mt-0.5 size-9" />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-white">{t(`moons.${moon.id}.name`)}</h3>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-foreground/70">
                          {t(`moons.${moon.id}.description`)}
                        </p>
                        <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                          {getMoonStats(moon.id, f).map((stat) => (
                            <span key={stat.key}>
                              {t(`stats.${stat.key}`)}: <span className="text-foreground/80">{stat.value}</span>
                            </span>
                          ))}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          )}

          <SectionCard icon={SparklesIcon} title={t("sections.facts")}>
            <ul className="flex flex-col gap-2">
              {facts.map((fact) => (
                <li key={fact} className="flex gap-2.5 text-sm leading-relaxed text-foreground/80">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-stellar" aria-hidden />
                  {fact}
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard icon={TelescopeIcon} title={t("sections.exploration")}>
            <ul className="flex flex-col gap-2">
              {exploration.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-foreground/80">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-cosmic" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            {missions.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="label-caps mr-1">{t("sections.missions")}</span>
                {missions.map((missionId) => (
                  <Link key={missionId} to={`/missions?mission=${missionId}`} className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Badge variant="accent" className="transition hover:bg-electric/25">
                      <RocketIcon className="size-3" aria-hidden />
                      {t(`missions:items.${missionId}.name`)}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>

          <nav aria-label={t("detail.planetNav")} className="grid grid-cols-2 gap-3 pt-2">
            <Link
              to={`/solar-system/${previous}`}
              className="group flex items-center gap-3 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06] transition hover:bg-white/[0.06]"
            >
              <ArrowLeftIcon className="size-4 text-muted-foreground transition group-hover:-translate-x-0.5" aria-hidden />
              <PlanetThumb id={previous} className="size-8" />
              <span className="min-w-0">
                <span className="label-caps block text-[10px]!">{t("common:actions.previous")}</span>
                <span className="block truncate font-medium">{t(`bodies.${previous}.name`)}</span>
              </span>
            </Link>
            <Link
              to={`/solar-system/${next}`}
              className="group flex items-center justify-end gap-3 rounded-2xl bg-white/[0.03] p-4 text-right ring-1 ring-white/[0.06] transition hover:bg-white/[0.06]"
            >
              <span className="min-w-0">
                <span className="label-caps block text-[10px]!">{t("common:actions.next")}</span>
                <span className="block truncate font-medium">{t(`bodies.${next}.name`)}</span>
              </span>
              <PlanetThumb id={next} className="size-8" />
              <ArrowRightIcon className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </nav>
        </motion.article>
      </div>
      <Footer />
    </div>
  );
}
