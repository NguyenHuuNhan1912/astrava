import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";

import type { SceneObjectId } from "~/features/planets/types";
import { ambientSound } from "~/lib/sound";
import { useExplorerStore } from "~/stores/explorer-store";

/** Pointer handlers and highlight state for a clickable scene object. */
export function useSelectable(id: SceneObjectId) {
  const highlightRef = useRef(0);
  const isSelected = useExplorerStore((state) => state.selectedId === id);
  const isHovered = useExplorerStore((state) => state.hoveredId === id);

  useEffect(() => {
    highlightRef.current = isSelected ? 1 : isHovered ? 0.6 : 0;
  }, [isSelected, isHovered]);

  useEffect(
    () => () => {
      if (useExplorerStore.getState().hoveredId === id) {
        useExplorerStore.getState().hover(null);
        document.body.style.cursor = "";
      }
    },
    [id],
  );

  const handlers = useMemo(
    () => ({
      onClick: (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        // Ignore clicks that were really camera drags.
        if (event.delta > 6) return;
        useExplorerStore.getState().select(id);
        ambientSound.blip();
      },
      onPointerOver: (event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        useExplorerStore.getState().hover(id);
        document.body.style.cursor = "pointer";
      },
      onPointerOut: () => {
        if (useExplorerStore.getState().hoveredId === id) {
          useExplorerStore.getState().hover(null);
        }
        document.body.style.cursor = "";
      },
    }),
    [id],
  );

  return { handlers, highlightRef, isSelected, isHovered };
}
