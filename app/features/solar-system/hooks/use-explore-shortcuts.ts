import { useEffect } from "react";

import { BODY_IDS } from "~/features/planets/types";
import { isEditableTarget } from "~/lib/utils";
import { useExplorerStore } from "~/stores/explorer-store";
import { useSettingsStore } from "~/stores/settings-store";
import { isModalOpen } from "~/stores/ui-store";

/** Keyboard control of the 3D explorer (only active on the explore page). */
export function useExploreShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isEditableTarget(event.target)) return;
      if (isModalOpen()) return;
      const explorer = useExplorerStore.getState();
      const settings = useSettingsStore.getState();
      const key = event.key;

      if (key === "Escape") {
        if (explorer.selectedId) explorer.select(null);
        return;
      }
      if (/^[0-8]$/.test(key)) {
        const id = BODY_IDS[Number(key)];
        if (id) explorer.select(id);
        return;
      }
      switch (key.toLowerCase()) {
        case "r":
          explorer.sendCommand("reset");
          break;
        case " ":
          event.preventDefault();
          settings.toggle("paused");
          break;
        case "+":
        case "=":
          explorer.sendCommand("zoomIn");
          break;
        case "-":
        case "_":
          explorer.sendCommand("zoomOut");
          break;
        case "l":
          settings.toggle("showLabels");
          break;
        case "o":
          settings.toggle("showOrbits");
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
