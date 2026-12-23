import { CalendarIcon, CheckCircle2Icon, FlagIcon, InfoIcon, MapPinIcon, TargetIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";

import type { MissionData } from "../data/missions";

interface MissionDialogProps {
  mission: MissionData | undefined;
  onClose: () => void;
}

export function MissionDialog({ mission, onClose }: MissionDialogProps) {
  const { t } = useTranslation(["missions", "planets"]);
  const f = useFormatters();

  return (
    <Dialog open={mission !== undefined} onOpenChange={(open) => !open && onClose()}>
      {mission && (
        <DialogContent className="max-w-2xl gap-6">
          <DialogHeader className="gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={mission.status}>{t(`status.${mission.status}`)}</Badge>
              <span className="text-[11px] text-muted-foreground">
                {t("fields.statusAsOf", { date: f.date(mission.statusAsOf) })}
              </span>
            </div>
            <DialogTitle className="font-display text-3xl font-semibold text-white">{t(`items.${mission.id}.name`)}</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-foreground/80">
              {t(`items.${mission.id}.summary`)}
            </DialogDescription>
          </DialogHeader>

          <dl className="grid gap-px overflow-hidden rounded-xl bg-white/[0.06] sm:grid-cols-3">
            <div className="bg-space-900/90 px-4 py-3">
              <dt className="label-caps flex items-center gap-1.5 text-[10px]!">
                <FlagIcon className="size-3" aria-hidden />
                {t("fields.agency")}
              </dt>
              <dd className="mt-1 flex flex-col gap-0.5 text-sm text-white">
                {mission.agencies.map((agency) => (
                  <abbr key={agency} title={t(`agencies.${agency}.name`)} className="no-underline">
                    {t(`agencies.${agency}.short`)}
                  </abbr>
                ))}
              </dd>
            </div>
            <div className="bg-space-900/90 px-4 py-3">
              <dt className="label-caps flex items-center gap-1.5 text-[10px]!">
                <CalendarIcon className="size-3" aria-hidden />
                {t("fields.launchDate")}
              </dt>
              <dd className="mt-1 text-sm text-white">
                <time dateTime={mission.launchDate}>{f.date(mission.launchDate)}</time>
                {mission.endDate && (
                  <span className="block text-xs text-muted-foreground">
                    {t("fields.ended", { date: f.date(mission.endDate) })}
                  </span>
                )}
              </dd>
            </div>
            <div className="bg-space-900/90 px-4 py-3">
              <dt className="label-caps flex items-center gap-1.5 text-[10px]!">
                <MapPinIcon className="size-3" aria-hidden />
                {t("fields.destination")}
              </dt>
              <dd className="mt-1 text-sm text-white">{t(`destinations.${mission.destination}`)}</dd>
            </div>
          </dl>

          <div className="grid gap-6 sm:grid-cols-2">
            <section className="flex flex-col gap-3">
              <h3 className="label-caps flex items-center gap-1.5">
                <TargetIcon className="size-3.5" aria-hidden />
                {t("fields.objectives")}
              </h3>
              <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/80">
                {t(`items.${mission.id}.objectives`, { returnObjects: true }).map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-stellar" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <section className="flex flex-col gap-3">
              <h3 className="label-caps flex items-center gap-1.5">
                <CheckCircle2Icon className="size-3.5" aria-hidden />
                {t("fields.highlights")}
              </h3>
              <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/80">
                {t(`items.${mission.id}.highlights`, { returnObjects: true }).map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-cosmic" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {mission.hasNote && mission.id === "artemis" && (
            <p className="flex gap-2 rounded-xl bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-100 ring-1 ring-amber-300/20">
              <InfoIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              {t("notes.artemis", { date: f.date(mission.statusAsOf) })}
            </p>
          )}

          {mission.destination === "moon" ? (
            // The Moon is a selectable object in the 3D explorer.
            <Button asChild variant="secondary" className="self-start">
              <Link to="/?focus=moon">
                <PlanetThumb id="moon" className="size-5" />
                {t("exploreDestination")} · {t(`planets:moons.moon.name`)}
              </Link>
            </Button>
          ) : (
            mission.relatedBody && (
              <Button asChild variant="secondary" className="self-start">
                <Link to={`/solar-system/${mission.relatedBody}`}>
                  <PlanetThumb id={mission.relatedBody} className="size-5" />
                  {t("exploreDestination")} · {t(`planets:bodies.${mission.relatedBody}.name`)}
                </Link>
              </Button>
            )
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
