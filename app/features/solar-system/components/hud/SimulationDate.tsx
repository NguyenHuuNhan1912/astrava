import { CalendarClockIcon, PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { WithTooltip } from "~/components/ui/tooltip";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { useExplorerStore } from "~/stores/explorer-store";
import { useSettingsStore } from "~/stores/settings-store";

import { dateFromJ2000Days } from "../../utils/orbits";
import { simulationClock } from "../../utils/simulation-clock";

/** Polls the mutable simulation clock a few times a second (no per-frame re-render). */
function useSimulatedDate(): Date {
  const [date, setDate] = useState(() => dateFromJ2000Days(simulationClock.days));
  useEffect(() => {
    const interval = window.setInterval(() => setDate(dateFromJ2000Days(simulationClock.days)), 250);
    return () => window.clearInterval(interval);
  }, []);
  return date;
}

export function SimulationDate() {
  const { t } = useTranslation();
  const f = useFormatters();
  const date = useSimulatedDate();
  const paused = useSettingsStore((state) => state.paused);
  const timeScale = useSettingsStore((state) => state.timeScale);
  const toggle = useSettingsStore((state) => state.toggle);
  const resetTime = useExplorerStore((state) => state.resetTime);

  return (
    <div className="glass flex items-center gap-1 rounded-full py-1 pr-1 pl-3.5">
      <CalendarClockIcon className="size-3.5 text-muted-foreground" aria-hidden />
      <div className="mr-1 ml-1.5 flex flex-col leading-tight">
        <span className="label-caps text-[9px]!">{t("explore.simulatedDate")}</span>
        <span className="text-xs font-medium tabular-nums">{f.dateTime(date)}</span>
      </div>
      <span className="hidden px-1 text-[11px] text-muted-foreground tabular-nums sm:inline">
        {paused ? t("explore.paused") : t("explore.speedValue", { value: f.number(timeScale, 1) })}
      </span>
      <WithTooltip label={paused ? t("actions.resume") : t("actions.pause")}>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => toggle("paused")}
          aria-label={paused ? t("actions.resume") : t("actions.pause")}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </Button>
      </WithTooltip>
      <WithTooltip label={t("actions.jumpToToday")}>
        <Button variant="ghost" size="icon-sm" onClick={resetTime} aria-label={t("actions.jumpToToday")}>
          <RotateCcwIcon />
        </Button>
      </WithTooltip>
    </div>
  );
}
