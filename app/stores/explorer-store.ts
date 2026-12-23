import { create } from "zustand";

import type { SceneObjectId } from "~/features/planets/types";

export type CameraCommand = "reset" | "zoomIn" | "zoomOut";
export type CameraMode = "overview" | "travel" | "focus";

interface ExplorerState {
  selectedId: SceneObjectId | null;
  hoveredId: SceneObjectId | null;
  cameraMode: CameraMode;
  /** Incremented to signal one-off camera commands to the 3D scene. */
  command: { type: CameraCommand; nonce: number } | null;
  /** Incremented when the user asks to jump back to today's date. */
  resetTimeNonce: number;
  select: (id: SceneObjectId | null) => void;
  hover: (id: SceneObjectId | null) => void;
  setCameraMode: (mode: CameraMode) => void;
  sendCommand: (type: CameraCommand) => void;
  resetTime: () => void;
}

export const useExplorerStore = create<ExplorerState>()((set) => ({
  selectedId: null,
  hoveredId: null,
  cameraMode: "overview",
  command: null,
  resetTimeNonce: 0,
  select: (id) => set({ selectedId: id }),
  hover: (id) => set({ hoveredId: id }),
  setCameraMode: (mode) => set({ cameraMode: mode }),
  sendCommand: (type) =>
    set((state) => ({
      command: { type, nonce: (state.command?.nonce ?? 0) + 1 },
      ...(type === "reset" ? { selectedId: null } : {}),
    })),
  resetTime: () => set((state) => ({ resetTimeNonce: state.resetTimeNonce + 1 })),
}));
