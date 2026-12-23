import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowRightIcon, SparklesIcon, XIcon } from "lucide-react";
import { Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { getMoon } from "~/features/planets/data/moons";
import { DATA_SNAPSHOT_DATE, getPlanet } from "~/features/planets/data/planets";
import { type BodyId, isMoonId, type MoonId, type SceneObjectId } from "~/features/planets/types";
import { useMediaQuery } from "~/hooks/use-media-query";
import { useExplorerStore } from "~/stores/explorer-store";

import { getBodyStats, getMoonStats } from "../utils/body-stats";
import { PlanetThumb } from "./PlanetThumb";
import { StatGrid } from "./StatGrid";

export function InfoPanel() {
  const selectedId = useExplorerStore((state) => state.selectedId);
  const select = useExplorerStore((state) => state.select);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const close = () => select(null);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 600) close();
  };

  return (
    <AnimatePresence>
      {selectedId &&
        (isDesktop ? (
          <motion.aside
            key="panel"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 28 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass absolute top-20 right-4 bottom-28 z-20 flex w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl lg:right-6"
          >
            <Suspense fallback={<PanelSkeleton />}>
              <PanelContent id={selectedId} onClose={close} />
            </Suspense>
          </motion.aside>
        ) : (
          <motion.aside
            key="sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
            className="glass absolute inset-x-0 bottom-0 z-30 flex max-h-[58dvh] flex-col overflow-hidden rounded-t-3xl pb-[env(safe-area-inset-bottom)]"
          >
            <div className="flex justify-center pt-2.5 pb-1" aria-hidden>
              <span className="h-1 w-10 rounded-full bg-white/25" />
            </div>
            <Suspense fallback={<PanelSkeleton />}>
              <PanelContent id={selectedId} onClose={close} />
            </Suspense>
          </motion.aside>
        ))}
    </AnimatePresence>
  );
}

function PanelSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-36" />
        </div>
      </div>
      <Skeleton className="h-16 w-full" />
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-14" />
        ))}
      </div>
    </div>
  );
}

function PanelContent({ id, onClose }: { id: SceneObjectId; onClose: () => void }) {
  return isMoonId(id) ? <MoonContent id={id} onClose={onClose} /> : <BodyContent id={id} onClose={onClose} />;
}

function PanelHeader({ id, eyebrow, title, onClose }: { id: SceneObjectId; eyebrow: string; title: string; onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-4 px-5 pt-4 pb-3 md:pt-5">
      <PlanetThumb id={id} className="size-14" />
      <div className="min-w-0 flex-1">
        <p className="label-caps truncate">{eyebrow}</p>
        <h2 className="truncate font-display text-2xl font-semibold text-white">{title}</h2>
      </div>
      <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("actions.close")}>
        <XIcon />
      </Button>
    </div>
  );
}

function BodyContent({ id, onClose }: { id: BodyId; onClose: () => void }) {
  const { t } = useTranslation(["planets", "common"]);
  const f = useFormatters();
  const classification = id === "sun" ? "star" : getPlanet(id).classification;
  const facts = t(`bodies.${id}.facts`, { returnObjects: true });

  return (
    <>
      <PanelHeader
        id={id}
        eyebrow={t(`classification.${classification}`)}
        title={t(`bodies.${id}.name`)}
        onClose={onClose}
      />
      <div className="flex-1 space-y-5 overflow-y-auto px-5 pb-4 scrollbar-thin">
        <p className="text-sm leading-relaxed text-foreground/80">{t(`bodies.${id}.description`)}</p>
        <StatGrid stats={getBodyStats(id, f, false)} />
        <section>
          <h3 className="label-caps mb-2 flex items-center gap-1.5">
            <SparklesIcon className="size-3 text-stellar" aria-hidden />
            {t("sections.facts")}
          </h3>
          <ul className="space-y-2">
            {facts.map((fact) => (
              <li key={fact} className="rounded-lg bg-white/[0.03] px-3 py-2 text-[13px] leading-relaxed text-foreground/80">
                {fact}
              </li>
            ))}
          </ul>
        </section>
        {id !== "sun" && (
          <p className="text-[11px] text-muted-foreground">
            {t("panel.moonCountNote", { date: f.monthYear(DATA_SNAPSHOT_DATE) })}
          </p>
        )}
      </div>
      <div className="border-t border-white/[0.06] p-4">
        <Button asChild className="w-full">
          <Link to={`/solar-system/${id}`}>
            {t(id === "sun" ? "common:actions.exploreDetail" : "common:actions.explorePlanet")}
            <ArrowRightIcon />
          </Link>
        </Button>
      </div>
    </>
  );
}

function MoonContent({ id, onClose }: { id: MoonId; onClose: () => void }) {
  const { t } = useTranslation(["planets", "common"]);
  const f = useFormatters();
  const moon = getMoon(id);
  const parentName = t(`bodies.${moon.parent}.name`);
  const discovery = moon.discovery;

  return (
    <>
      <PanelHeader id={id} eyebrow={t("panel.moonOf", { planet: parentName })} title={t(`moons.${id}.name`)} onClose={onClose} />
      <div className="flex-1 space-y-5 overflow-y-auto px-5 pb-4 scrollbar-thin">
        <p className="text-sm leading-relaxed text-foreground/80">{t(`moons.${id}.description`)}</p>
        <StatGrid stats={getMoonStats(id, f)} />
        <dl className="rounded-xl bg-white/[0.03] px-3.5 py-3">
          <dt className="label-caps text-[10px]!">{t("stats.discovered")}</dt>
          <dd className="mt-1 text-sm font-medium">
            {discovery ? t("stats.discoveredBy", { year: discovery.year, name: discovery.by }) : t("stats.prehistoric")}
          </dd>
        </dl>
      </div>
      <div className="border-t border-white/[0.06] p-4">
        <Button asChild variant="secondary" className="w-full">
          <Link to={`/solar-system/${moon.parent}`}>
            {t("panel.exploreParent", { planet: parentName })}
            <ArrowRightIcon />
          </Link>
        </Button>
      </div>
    </>
  );
}
