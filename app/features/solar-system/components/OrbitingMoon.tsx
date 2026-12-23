import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { Group, Vector3 } from "three";

import type { MoonData, SurfaceAppearance } from "~/features/planets/types";
import { useSettingsStore } from "~/stores/settings-store";

import { PROCEDURAL_PREFIX } from "../hooks/use-managed-texture";
import { useSelectable } from "../hooks/use-selectable";
import { sceneRegistry } from "../utils/simulation-clock";
import { softCapAngularSpeed } from "../utils/scale";
import { CircleOrbit } from "./OrbitPath";
import { PlanetBody } from "./PlanetBody";
import { SelectionHalo } from "./SelectionHalo";

export function moonAppearance(moon: MoonData): SurfaceAppearance {
  return {
    uiColor: moon.appearance.color,
    texture: moon.appearance.texture ?? `${PROCEDURAL_PREFIX}${moon.id}`,
    fallback: { style: moon.appearance.style, palette: moon.appearance.palette },
  };
}

interface OrbitingMoonProps {
  moon: MoonData;
  radius: number;
  orbitRadius: number;
  sunPosition: Vector3;
  segments: number;
  showOrbit: boolean;
  orbitColor: string;
  interactive?: boolean;
  /** Fixed simulated days/second (detail view); otherwise uses the global time scale. */
  fixedTimeScale?: number;
}

export function OrbitingMoon({
  moon,
  radius,
  orbitRadius,
  sunPosition,
  segments,
  showOrbit,
  orbitColor,
  interactive = true,
  fixedTimeScale,
}: OrbitingMoonProps) {
  const groupRef = useRef<Group>(null);
  const angle = useRef(Math.random() * Math.PI * 2);
  const appearance = useMemo(() => moonAppearance(moon), [moon]);
  const { handlers, highlightRef, isSelected } = useSelectable(moon.id);
  const direction = moon.retrograde ? -1 : 1;

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group || !interactive) return;
    sceneRegistry.set(moon.id, { object: group, radius });
    return () => {
      sceneRegistry.delete(moon.id);
    };
  }, [moon.id, radius, interactive]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const { paused, timeScale } = useSettingsStore.getState();
    const scale = fixedTimeScale ?? (paused ? 0 : timeScale);
    const omega = softCapAngularSpeed(((Math.PI * 2) / moon.orbitalPeriodDays) * scale, 0.9);
    angle.current += omega * direction * Math.min(delta, 0.1);
    group.position.set(Math.cos(angle.current) * orbitRadius, 0, -Math.sin(angle.current) * orbitRadius);
  });

  return (
    <>
      {showOrbit && <CircleOrbit radius={orbitRadius} color={orbitColor} opacity={isSelected ? 0.7 : 0.22} />}
      <group ref={groupRef}>
        <PlanetBody
          appearance={appearance}
          radius={radius}
          obliquityDeg={0}
          spinSpeed={0.15}
          sunPosition={sunPosition}
          segments={segments}
          highlightRef={highlightRef}
          alwaysSpin={fixedTimeScale !== undefined}
        />
        {interactive && (
          <>
            <mesh {...handlers}>
              <sphereGeometry args={[Math.max(radius * 2, 0.35), 12, 8]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
            </mesh>
            {isSelected && <SelectionHalo radius={radius} color={appearance.uiColor} />}
          </>
        )}
      </group>
    </>
  );
}
