import { useEffect } from "react";

import { ambientSound } from "~/lib/sound";
import { useSettingsStore } from "~/stores/settings-store";

/**
 * Browsers only allow audio after a user gesture. If sound was enabled in a
 * previous visit, resume it on the first interaction.
 */
export function useAmbientSoundSync() {
  useEffect(() => {
    if (!useSettingsStore.getState().soundEnabled) return;
    const resume = () => {
      if (useSettingsStore.getState().soundEnabled) {
        ambientSound.start().catch(() => undefined);
      }
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, []);
}
