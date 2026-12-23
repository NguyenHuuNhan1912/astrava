import { useTranslation } from "react-i18next";

import { WithTooltip } from "~/components/ui/tooltip";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { getMoon } from "~/features/planets/data/moons";
import { BODY_IDS, isMoonId } from "~/features/planets/types";
import { cn } from "~/lib/utils";
import { useExplorerStore } from "~/stores/explorer-store";

export function BodyStrip() {
  const { t } = useTranslation(["planets", "common"]);
  const selectedId = useExplorerStore((state) => state.selectedId);
  const select = useExplorerStore((state) => state.select);
  const activeBody = selectedId && isMoonId(selectedId) ? getMoon(selectedId).parent : selectedId;

  return (
    <nav aria-label={t("common:explore.bodyStrip")} className="glass max-w-full rounded-full p-1">
      <ul className="no-scrollbar flex items-center gap-0.5 overflow-x-auto">
        {BODY_IDS.map((id, index) => {
          const name = t(`bodies.${id}.name`);
          const active = activeBody === id;
          return (
            <li key={id}>
              <WithTooltip label={`${name} · ${index}`}>
                <button
                  type="button"
                  onClick={() => select(id)}
                  aria-pressed={active}
                  aria-label={name}
                  className={cn(
                    "flex items-center gap-2 rounded-full p-1.5 transition outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-3",
                    active ? "bg-white/[0.1] text-white" : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground",
                  )}
                >
                  <PlanetThumb id={id} className={cn("size-6 transition-transform", active && "scale-110")} />
                  <span className={cn("hidden text-xs font-medium lg:inline", active && "inline")}>{name}</span>
                </button>
              </WithTooltip>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
