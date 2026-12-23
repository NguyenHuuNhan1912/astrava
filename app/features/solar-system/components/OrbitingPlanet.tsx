import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { type Group, Vector3 } from "three";

import { getMoonsOf } from "~/features/planets/data/moons";
import type { PlanetData } from "~/features/planets/types";
import { useExplorerStore } from "~/stores/explorer-store";

import { useSelectable } from "../hooks/use-selectable";
import { heliocentricPosition } from "../utils/orbits";
import { compressPosition, visualMoonRadius, visualSpinSpeed } from "../utils/scale";
import { sceneRegistry, simulationClock } from "../utils/simulation-clock";
import { OrbitingMoon } from "./OrbitingMoon";
import { OrbitPath } from "./OrbitPath";
import { PlanetBody } from "./PlanetBody";
import { SelectionHalo } from "./SelectionHalo";

interface OrbitingPlanetProps {
  planet: PlanetData;
  radius: number;
  distanceScale: number;
  segments: number;
  showOrbit: boolean;
  sunPosition: Vector3;
}

export function OrbitingPlanet({
  planet,
  radius,
  distanceScale,
  segments,
  showOrbit,
  sunPosition,
}: OrbitingPlanetProps) {
  const groupRef = useRef<Group>(null);
  const position = useMemo(() => new Vector3(), []);
  const { handlers, highlightRef, isSelected } = useSelectable(planet.id);
  const moons = useMemo(() => getMoonsOf(planet.id).filter((moon) => moon.shownIn3d), [planet.id]);
  const selectedId = useExplorerStore((state) => state.selectedId);
  const familySelected = isSelected || moons.some((moon) => moon.id === selectedId);
  const appearance = planet.appearance;
  const ringOuter = appearance.rings ? appearance.rings.outerRadius : 1;

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    sceneRegistry.set(planet.id, { object: group, radius: radius * (appearance.rings ? 1.6 : 1) });
    return () => {
      sceneRegistry.delete(planet.id);
    };
  }, [planet.id, radius, appearance.rings]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    heliocentricPosition(planet.orbit, simulationClock.days, position);
    compressPosition(position, distanceScale);
    group.position.copy(position);
  });

  return (
    <>
      {showOrbit && (
        <OrbitPath
          elements={planet.orbit}
          distanceScale={distanceScale}
          color={appearance.uiColor}
          active={familySelected}
        />
      )}
      <group ref={groupRef}>
        <PlanetBody
          appearance={appearance}
          radius={radius}
          obliquityDeg={planet.obliquityDeg}
          spinSpeed={visualSpinSpeed(planet.rotationPeriodHours)}
          sunPosition={sunPosition}
          segments={segments}
          highlightRef={highlightRef}
        >
          {moons.map((moon, index) => {
            const moonRadius = visualMoonRadius(moon.diameterKm, planet.diameterKm, radius);
            const orbitRadius = radius * ringOuter * 1.25 + radius * 0.9 + index * (radius * 0.85 + 0.5);
            return (
              <OrbitingMoon
                key={moon.id}
                moon={moon}
                radius={moonRadius}
                orbitRadius={orbitRadius}
                sunPosition={sunPosition}
                segments={Math.max(24, segments / 2)}
                showOrbit={familySelected && showOrbit}
                orbitColor={appearance.uiColor}
              />
            );
          })}
        </PlanetBody>
        <mesh {...handlers}>
          <sphereGeometry args={[Math.max(radius * 1.5, 1.4), 16, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
        {isSelected && <SelectionHalo radius={radius * (appearance.rings ? ringOuter * 0.75 : 1)} color={appearance.uiColor} />}
      </group>
    </>
  );
}
