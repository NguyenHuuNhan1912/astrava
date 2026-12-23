import { InfoIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/tooltip";
import { isMoonId } from "~/features/planets/types";
import { cn } from "~/lib/utils";
import { useExplorerStore } from "~/stores/explorer-store";

export function ModeIndicator() {
  const { t } = useTranslation(["common", "planets"]);
  const mode = useExplorerStore((state) => state.cameraMode);
  const selectedId = useExplorerStore((state) => state.selectedId);
  const name = selectedId
    ? isMoonId(selectedId)
      ? t(`planets:moons.${selectedId}.name`)
      : t(`planets:bodies.${selectedId}.name`)
    : "";

  let label = t("explore.modeOverview");
  if (mode === "travel" && selectedId) label = t("explore.modeTravel", { name });
  else if (mode === "focus" && selectedId) label = t("explore.modeFocus", { name });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="glass flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2.5 text-xs"
        role="status"
        aria-label={t("explore.modeLabel")}
      >
        <span className="relative flex size-2">
          <span
            className={cn(
              "absolute inline-flex size-full rounded-full opacity-60",
              mode === "travel" ? "animate-ping bg-amber-400" : "bg-emerald-400",
            )}
          />
          <span className={cn("relative inline-flex size-2 rounded-full", mode === "travel" ? "bg-amber-400" : "bg-emerald-400")} />
        </span>
        <span className="label-caps tracking-[0.14em]! text-foreground/80!">{label}</span>
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 ring-1 ring-amber-300/25 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <InfoIcon className="size-3" aria-hidden />
            {t("explore.scaleNotice")}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-[280px] leading-relaxed">
          {t("explore.scaleNoticeDetail")}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
