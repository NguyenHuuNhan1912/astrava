import { motion } from "framer-motion";
import { ArrowRightIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Badge } from "~/components/ui/badge";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { cn } from "~/lib/utils";

import type { MissionData } from "../data/missions";

interface MissionTimelineItemProps {
  mission: MissionData;
  onOpen: () => void;
  side: "left" | "right";
}

export function MissionTimelineItem({ mission, onOpen, side }: MissionTimelineItemProps) {
  const { t } = useTranslation(["missions", "common"]);
  const f = useFormatters();
  const year = mission.launchDate.slice(0, 4);

  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative grid gap-4 pl-10 md:grid-cols-2 md:gap-14 md:pl-0"
    >
      <span
        aria-hidden
        className="absolute top-6 left-[11px] size-3 rounded-full ring-4 ring-space-950 md:left-1/2 md:-translate-x-1/2"
        style={{ backgroundColor: mission.accent, boxShadow: `0 0 16px ${mission.accent}` }}
      />
      <div className={cn("hidden items-start pt-3 md:flex", side === "left" ? "md:order-2" : "justify-end")}>
        <span className="font-display text-5xl font-semibold text-white/10 tabular-nums">{year}</span>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "group flex flex-col gap-3 rounded-2xl bg-white/[0.03] p-5 text-left ring-1 ring-white/[0.07] transition duration-300 outline-none hover:bg-white/[0.05] hover:ring-white/15 focus-visible:ring-2 focus-visible:ring-ring",
          side === "left" && "md:order-1",
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={mission.status}>{t(`status.${mission.status}`)}</Badge>
          {mission.agencies.map((agency) => (
            <Badge key={agency} variant="default">
              {t(`agencies.${agency}.short`)}
            </Badge>
          ))}
          <span className="ml-auto font-display text-sm text-muted-foreground tabular-nums md:hidden">{year}</span>
        </div>
        <h2 className="font-display text-xl font-semibold text-white">{t(`items.${mission.id}.name`)}</h2>
        <p className="line-clamp-3 text-sm leading-relaxed text-foreground/70">{t(`items.${mission.id}.summary`)}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <time dateTime={mission.launchDate}>{f.date(mission.launchDate)}</time>
          <span>{t("fields.launchedAgo", { time: f.relative(mission.launchDate) })}</span>
          <span>{t(`destinations.${mission.destination}`)}</span>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-stellar">
          {t("common:actions.viewDetails")}
          <ArrowRightIcon className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden />
        </span>
      </button>
    </motion.li>
  );
}
