import { MonitorXIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { BODY_IDS } from "~/features/planets/types";
import { useExplorerStore } from "~/stores/explorer-store";

interface SceneFallbackProps {
  reason: "unsupported" | "contextLost";
  onRetry?: () => void;
}

/** Shown when WebGL is unavailable: the data and info panel remain usable. */
export function SceneFallback({ reason, onRetry }: SceneFallbackProps) {
  const { t } = useTranslation(["common", "planets"]);
  const select = useExplorerStore((state) => state.select);
  return (
    <div className="page-backdrop absolute inset-0 flex items-center justify-center overflow-y-auto px-6 pt-24 pb-32">
      <div className="flex max-w-2xl flex-col items-center gap-6 text-center">
        <MonitorXIcon className="size-10 text-amber-300" aria-hidden />
        <div>
          <h1 className="font-display text-2xl font-semibold">
            {reason === "unsupported" ? t("explore.webglUnavailable") : t("explore.contextLost")}
          </h1>
          {reason === "unsupported" && <p className="mt-2 text-muted-foreground">{t("explore.webglUnavailableDetail")}</p>}
        </div>
        {onRetry && <Button onClick={onRetry}>{t("actions.retry")}</Button>}
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {BODY_IDS.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => select(id)}
                className="flex w-full flex-col items-center gap-2 rounded-2xl p-3 transition hover:bg-white/[0.05]"
              >
                <PlanetThumb id={id} className="size-12" />
                <span className="text-xs">{t(`planets:bodies.${id}.name`)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
