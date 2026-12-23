import { useEffect } from "react";

import { toggleFullscreen, isFullscreenSupported } from "~/lib/fullscreen";
import { isEditableTarget } from "~/lib/utils";
import { useUiStore } from "~/stores/ui-store";

/** Ctrl/Cmd+K search, "?" help and "F" fullscreen — available on every page. */
export function useGlobalShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const ui = useUiStore.getState();
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        ui.setSearchOpen(!ui.searchOpen);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isEditableTarget(event.target)) return;
      if (ui.searchOpen || ui.shortcutsOpen) return;
      if (event.key === "?") {
        event.preventDefault();
        ui.setShortcutsOpen(true);
      } else if (event.key.toLowerCase() === "f" && isFullscreenSupported()) {
        toggleFullscreen().catch(() => undefined);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
