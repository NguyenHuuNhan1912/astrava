import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type QualitySetting = "auto" | "high" | "medium" | "low";
export type UnitSystem = "metric" | "imperial";

export interface SettingsState {
  soundEnabled: boolean;
  units: UnitSystem;
  showOrbits: boolean;
  showLabels: boolean;
  showAsteroids: boolean;
  /** Simulated days per real second. */
  timeScale: number;
  paused: boolean;
  distanceScale: number;
  sizeScale: number;
  quality: QualitySetting;
}

interface SettingsActions {
  set: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void;
  toggle: (key: "soundEnabled" | "showOrbits" | "showLabels" | "showAsteroids" | "paused") => void;
  resetScene: () => void;
}

export const SCENE_DEFAULTS = {
  showOrbits: true,
  showLabels: true,
  showAsteroids: true,
  timeScale: 8,
  paused: false,
  distanceScale: 1,
  sizeScale: 1,
  quality: "auto",
} satisfies Partial<SettingsState>;

export const TIME_SCALE_RANGE = { min: 0.5, max: 60 } as const;

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      soundEnabled: false,
      units: "metric",
      ...SCENE_DEFAULTS,
      set: (key, value) => set({ [key]: value }),
      toggle: (key) => set((state) => ({ [key]: !state[key] })),
      resetScene: () => set({ ...SCENE_DEFAULTS }),
    }),
    {
      name: "space-explorer.settings",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ set: _set, toggle: _toggle, resetScene: _reset, paused: _paused, ...rest }) => rest,
    },
  ),
);
