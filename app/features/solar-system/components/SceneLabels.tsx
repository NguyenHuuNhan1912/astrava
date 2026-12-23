import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { getMoon, MOONS } from "~/features/planets/data/moons";
import { BODY_IDS, isMoonId, type SceneObjectId } from "~/features/planets/types";
import { cn } from "~/lib/utils";
import { useExplorerStore } from "~/stores/explorer-store";
import { useSettingsStore } from "~/stores/settings-store";

import { labelRegistry } from "../utils/simulation-clock";

const LABEL_IDS: readonly SceneObjectId[] = [
  ...BODY_IDS,
  ...MOONS.filter((moon) => moon.shownIn3d).map((moon) => moon.id),
];

/** DOM overlay with one label per body; positions are written by LabelProjector. */
export function SceneLabels() {
  const { t } = useTranslation("planets");
  const showLabels = useSettingsStore((state) => state.showLabels);
  const selectedId = useExplorerStore((state) => state.selectedId);
  const hoveredId = useExplorerStore((state) => state.hoveredId);
  const selectedParent = selectedId && isMoonId(selectedId) ? getMoon(selectedId).parent : selectedId;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {LABEL_IDS.map((id) => {
        const moon = isMoonId(id);
        const emphasized = id === selectedId || id === hoveredId;
        const visible = emphasized || (moon ? getMoon(id).parent === selectedParent : showLabels);
        return (
          <Label
            key={id}
            id={id}
            name={moon ? t(`moons.${id}.name`) : t(`bodies.${id}.name`)}
            visible={visible}
            emphasized={emphasized}
            minor={moon}
          />
        );
      })}
    </div>
  );
}

interface LabelProps {
  id: SceneObjectId;
  name: string;
  visible: boolean;
  emphasized: boolean;
  minor: boolean;
}

function Label({ id, name, visible, emphasized, minor }: LabelProps) {
  const ref = useCallback(
    (element: HTMLSpanElement | null) => {
      if (element) labelRegistry.set(id, element);
      else labelRegistry.delete(id);
    },
    [id],
  );
  return (
    <span
      ref={ref}
      style={{ visibility: "hidden" }}
      className="absolute top-0 left-0 will-change-transform"
    >
      <span
        className={cn(
          "block rounded-full px-2 py-0.5 font-display whitespace-nowrap uppercase transition-[opacity,background-color,color] duration-300 select-none",
          minor ? "text-[10px] tracking-[0.12em]" : "text-[11px] tracking-[0.16em]",
          emphasized ? "bg-space-900/80 text-white ring-1 ring-white/25" : "text-white/60",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        {name}
      </span>
    </span>
  );
}
