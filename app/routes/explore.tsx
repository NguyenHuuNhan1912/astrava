import { lazy, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { LoadingScreen } from "~/components/common/LoadingScreen";
import { i18n } from "~/features/internationalization/i18n";
import { InfoPanel } from "~/features/planets/components/InfoPanel";
import { isSceneObjectId } from "~/features/planets/types";
import { BodyStrip } from "~/features/solar-system/components/hud/BodyStrip";
import { ExploreHint } from "~/features/solar-system/components/hud/ExploreHint";
import { ModeIndicator } from "~/features/solar-system/components/hud/ModeIndicator";
import { SceneControls } from "~/features/solar-system/components/hud/SceneControls";
import { SimulationDate } from "~/features/solar-system/components/hud/SimulationDate";
import { SceneLabels } from "~/features/solar-system/components/SceneLabels";
import { SceneFallback } from "~/features/solar-system/components/SceneFallback";
import { useExploreShortcuts } from "~/features/solar-system/hooks/use-explore-shortcuts";
import { detectWebGLSupport } from "~/lib/webgl";
import { useExplorerStore } from "~/stores/explorer-store";

// The 3D engine (three.js, R3F, postprocessing) is split into its own chunk.
const SolarSystemCanvas = lazy(() =>
  import("~/features/solar-system/components/SolarSystemCanvas").then((module) => ({
    default: module.SolarSystemCanvas,
  })),
);

export async function clientLoader() {
  await i18n.loadNamespaces(["planets"]);
  return null;
}

export default function Explore() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [webgl] = useState(detectWebGLSupport);
  const [contextLost, setContextLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  useExploreShortcuts();

  // Deep links: /?focus=saturn
  useEffect(() => {
    const focus = params.get("focus");
    if (focus && isSceneObjectId(focus)) {
      useExplorerStore.getState().select(focus);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const retry = () => {
    setContextLost(false);
    setCanvasKey((key) => key + 1);
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-space-950">
      <title>{`${t("nav.explore")} · ${t("brand.name")}`}</title>
      {webgl && !contextLost ? (
        <Suspense fallback={<LoadingScreen className="absolute z-10" label={t("explore.loadingScene")} />}>
          <SolarSystemCanvas key={canvasKey} onContextLost={() => setContextLost(true)} />
          <SceneLabels />
        </Suspense>
      ) : (
        <SceneFallback reason={webgl ? "contextLost" : "unsupported"} onRetry={webgl ? retry : undefined} />
      )}

      <div className="pointer-events-none absolute inset-0 z-10">
        <div className="pointer-events-auto absolute top-20 left-4 sm:left-6">
          <ModeIndicator />
        </div>
        <div className="pointer-events-auto absolute top-1/2 left-4 hidden -translate-y-1/2 sm:left-6 md:block">
          <SceneControls />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <ExploreHint />
          <div className="pointer-events-auto flex w-full max-w-full flex-col items-center gap-2 md:w-auto">
            <BodyStrip />
            <div className="flex items-center gap-2">
              <div className="md:hidden">
                <SceneControls />
              </div>
              <SimulationDate />
            </div>
          </div>
        </div>
        <div className="pointer-events-auto">
          <InfoPanel />
        </div>
      </div>
    </div>
  );
}
