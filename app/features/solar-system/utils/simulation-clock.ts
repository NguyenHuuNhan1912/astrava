import type { Object3D } from "three";

import type { SceneObjectId } from "~/features/planets/types";

import { daysSinceJ2000 } from "./orbits";

/**
 * Mutable simulation state shared by 3D components. Kept outside React so the
 * render loop can advance it every frame without triggering re-renders.
 */
export const simulationClock = {
  days: daysSinceJ2000(new Date()),
  elapsed: 0,
  resetToNow() {
    this.days = daysSinceJ2000(new Date());
  },
};

export interface RegisteredObject {
  object: Object3D;
  radius: number;
}

/** Scene objects the camera rig can focus on. */
export const sceneRegistry = new Map<SceneObjectId, RegisteredObject>();

/** DOM label elements keyed by scene object, positioned by the LabelProjector. */
export const labelRegistry = new Map<SceneObjectId, HTMLElement>();
