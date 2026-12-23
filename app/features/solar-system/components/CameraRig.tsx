import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import type { SceneObjectId } from "~/features/planets/types";
import { useReducedMotion } from "~/hooks/use-reduced-motion";
import { useExplorerStore } from "~/stores/explorer-store";

import { sceneRegistry } from "../utils/simulation-clock";

interface CameraRigProps {
  controlsRef: RefObject<OrbitControlsImpl | null>;
  defaultPosition: Vector3;
  minDistance: number;
  maxDistance: number;
}

type Phase = "idle" | "travel" | "follow";

const UP = new Vector3(0, 1, 0);

// Camera moves must finish on time even on slow devices, so disable GSAP lag smoothing.
gsap.ticker.lagSmoothing(0);

/**
 * Drives cinematic camera moves. Travel interpolates towards the *current*
 * position of a moving body every frame (so the camera never lags behind an
 * orbiting planet), then follow mode keeps the body centred while the user
 * remains free to orbit and zoom around it.
 */
export function CameraRig({ controlsRef, defaultPosition, minDistance, maxDistance }: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const reducedMotion = useReducedMotion();
  const selectedId = useExplorerStore((state) => state.selectedId);
  const command = useExplorerStore((state) => state.command);

  const rig = useMemo(
    () => ({
      phase: "idle" as Phase,
      targetId: null as SceneObjectId | null,
      progress: { value: 0 },
      startPosition: new Vector3(),
      startTarget: new Vector3(),
      endPosition: new Vector3(),
      endTarget: new Vector3(),
      offset: new Vector3(),
      distance: 10,
      lastTarget: new Vector3(),
      current: new Vector3(),
      tangent: new Vector3(),
      radial: new Vector3(),
      tween: null as gsap.core.Tween | null,
      zoomTween: null as gsap.core.Tween | null,
    }),
    [],
  );
  const firstRun = useRef(true);

  const duration = reducedMotion ? 0.01 : 2.1;

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const setMode = useExplorerStore.getState().setCameraMode;
    rig.tween?.kill();

    if (!selectedId) {
      if (rig.phase !== "idle") {
        rig.phase = "idle";
        controls.minDistance = minDistance;
        setMode("overview");
      }
      return;
    }

    const entry = sceneRegistry.get(selectedId);
    if (!entry) return;

    entry.object.getWorldPosition(rig.current);
    const aspectBoost = camera instanceof PerspectiveCamera && camera.aspect < 1 ? 1.7 : 1;
    rig.distance = Math.max(entry.radius * (selectedId === "sun" ? 4.2 : 5.5), entry.radius + 2.2) * aspectBoost;

    if (rig.current.lengthSq() < 1e-6) {
      rig.offset.copy(camera.position).sub(controls.target).normalize();
      rig.offset.y = Math.max(rig.offset.y, 0.25);
      rig.offset.normalize();
    } else {
      // Three-quarter lit view: between the Sun direction and the orbital tangent.
      rig.radial.copy(rig.current).normalize();
      rig.tangent.crossVectors(UP, rig.radial).normalize();
      rig.offset
        .copy(rig.radial)
        .multiplyScalar(-0.55)
        .addScaledVector(rig.tangent, 0.75)
        .addScaledVector(UP, 0.32)
        .normalize();
    }

    rig.targetId = selectedId;
    rig.phase = "travel";
    rig.startPosition.copy(camera.position);
    rig.startTarget.copy(controls.target);
    rig.progress.value = 0;
    controls.enabled = false;
    setMode("travel");

    rig.tween = gsap.to(rig.progress, {
      value: 1,
      duration: firstRun.current ? Math.max(duration, 0.01) * 1.2 : duration,
      ease: "power3.inOut",
      onComplete: () => {
        rig.phase = "follow";
        entry.object.getWorldPosition(rig.lastTarget);
        controls.minDistance = Math.max(entry.radius * 1.4, 0.4);
        controls.enabled = true;
        setMode("focus");
      },
    });
    firstRun.current = false;
  }, [selectedId, camera, controlsRef, duration, minDistance, rig]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !command) return;
    if (command.type === "reset") {
      rig.tween?.kill();
      rig.targetId = null;
      rig.phase = "travel";
      rig.startPosition.copy(camera.position);
      rig.startTarget.copy(controls.target);
      rig.progress.value = 0;
      controls.enabled = false;
      controls.minDistance = minDistance;
      useExplorerStore.getState().setCameraMode("travel");
      rig.tween = gsap.to(rig.progress, {
        value: 1,
        duration,
        ease: "power3.inOut",
        onComplete: () => {
          rig.phase = "idle";
          controls.enabled = true;
          useExplorerStore.getState().setCameraMode("overview");
        },
      });
      return;
    }
    const factor = command.type === "zoomIn" ? 0.65 : 1.5;
    const offset = camera.position.clone().sub(controls.target);
    const proxy = { length: offset.length() };
    const target = Math.min(Math.max(proxy.length * factor, controls.minDistance), maxDistance);
    rig.zoomTween?.kill();
    rig.zoomTween = gsap.to(proxy, {
      length: target,
      duration: reducedMotion ? 0.01 : 0.6,
      ease: "power2.out",
      onUpdate: () => {
        offset.copy(camera.position).sub(controls.target).setLength(proxy.length);
        camera.position.copy(controls.target).add(offset);
      },
    });
  }, [command, camera, controlsRef, duration, maxDistance, minDistance, reducedMotion, rig]);

  useEffect(
    () => () => {
      rig.tween?.kill();
      rig.zoomTween?.kill();
    },
    [rig],
  );

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (rig.phase === "travel") {
      const entry = rig.targetId ? sceneRegistry.get(rig.targetId) : undefined;
      if (entry) {
        entry.object.getWorldPosition(rig.endTarget);
        rig.endPosition.copy(rig.endTarget).addScaledVector(rig.offset, rig.distance);
      } else {
        rig.endTarget.set(0, 0, 0);
        rig.endPosition.copy(defaultPosition);
      }
      const p = rig.progress.value;
      camera.position.lerpVectors(rig.startPosition, rig.endPosition, p);
      // A gentle arc makes long journeys feel cinematic.
      const arc = Math.sin(Math.PI * p) * Math.min(rig.startPosition.distanceTo(rig.endPosition) * 0.12, 40);
      camera.position.addScaledVector(UP, arc);
      controls.target.lerpVectors(rig.startTarget, rig.endTarget, p);
      camera.lookAt(controls.target);
      return;
    }

    if (rig.phase === "follow" && rig.targetId) {
      const entry = sceneRegistry.get(rig.targetId);
      if (!entry) return;
      entry.object.getWorldPosition(rig.current);
      rig.current.sub(rig.lastTarget);
      camera.position.add(rig.current);
      controls.target.add(rig.current);
      entry.object.getWorldPosition(rig.lastTarget);
    }
  });

  return null;
}
