import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { PerspectiveCamera, Vector3 } from "three";

import { labelRegistry, sceneRegistry } from "../utils/simulation-clock";

/**
 * Projects registered scene objects to screen space every frame and moves the
 * matching DOM labels with a transform (no React re-render, no extra roots).
 */
export function LabelProjector() {
  const temp = useMemo(() => ({ world: new Vector3(), view: new Vector3() }), []);

  useFrame(({ camera, size }) => {
    const tanHalfFov =
      camera instanceof PerspectiveCamera ? Math.tan((camera.fov * Math.PI) / 360) : 1;
    for (const [id, element] of labelRegistry) {
      const entry = sceneRegistry.get(id);
      if (!entry) {
        element.style.visibility = "hidden";
        continue;
      }
      entry.object.getWorldPosition(temp.world);
      const distance = temp.view.copy(temp.world).sub(camera.position).length();
      temp.world.project(camera);
      if (temp.world.z > 1 || temp.world.z < -1) {
        element.style.visibility = "hidden";
        continue;
      }
      const radiusPx = (entry.radius / (distance * tanHalfFov)) * (size.height / 2);
      const x = (temp.world.x * 0.5 + 0.5) * size.width;
      const y = (-temp.world.y * 0.5 + 0.5) * size.height - radiusPx - 12;
      element.style.visibility = "visible";
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  });

  return null;
}
