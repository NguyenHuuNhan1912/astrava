import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import { PLANETS, SUN } from "~/features/planets/data/planets";
import { useExplorerStore } from "~/stores/explorer-store";
import { useSettingsStore } from "~/stores/settings-store";

import type { QualityProfile } from "../data/quality";
import { simulationClock } from "../utils/simulation-clock";
import { SUN_VISUAL_RADIUS, visualPlanetRadius } from "../utils/scale";
import { AsteroidBelt } from "./AsteroidBelt";
import { CameraRig } from "./CameraRig";
import { LabelProjector } from "./LabelProjector";
import { OrbitingPlanet } from "./OrbitingPlanet";
import { Starfield } from "./Starfield";
import { Sun } from "./Sun";

export const DEFAULT_CAMERA_POSITION = new Vector3(0, 78, 165);
const SUN_POSITION = new Vector3(0, 0, 0);
const MIN_DISTANCE = 6;
const MAX_DISTANCE = 420;

/** Advances simulated time; kept separate so nothing else re-renders per frame. */
function SimulationTicker() {
  const resetTimeNonce = useExplorerStore((state) => state.resetTimeNonce);
  useEffect(() => {
    if (resetTimeNonce > 0) simulationClock.resetToNow();
  }, [resetTimeNonce]);

  useFrame((_, delta) => {
    const { paused, timeScale } = useSettingsStore.getState();
    // Clamp delta so returning to a background tab does not jump the planets.
    const step = Math.min(delta, 0.1);
    simulationClock.elapsed += step;
    if (!paused) simulationClock.days += timeScale * step;
  });
  return null;
}

interface SolarSystemSceneProps {
  quality: QualityProfile;
  defaultCameraPosition: Vector3;
}

export function SolarSystemScene({ quality, defaultCameraPosition }: SolarSystemSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const distanceScale = useSettingsStore((state) => state.distanceScale);
  const sizeScale = useSettingsStore((state) => state.sizeScale);
  const showOrbits = useSettingsStore((state) => state.showOrbits);
  const showAsteroids = useSettingsStore((state) => state.showAsteroids);

  const planetRadii = useMemo(
    () => new Map(PLANETS.map((planet) => [planet.id, visualPlanetRadius(planet.diameterKm, sizeScale)])),
    [sizeScale],
  );

  return (
    <>
      <SimulationTicker />
      <ambientLight intensity={0.06} />
      <pointLight position={SUN_POSITION} intensity={2.4} decay={0} color="#fff3e0" />

      <Starfield count={quality.starCount} />
      <Sun radius={SUN_VISUAL_RADIUS} segments={quality.segments} bloom={quality.bloom} />

      {PLANETS.map((planet) => (
        <OrbitingPlanet
          key={planet.id}
          planet={planet}
          radius={planetRadii.get(planet.id) ?? 1}
          distanceScale={distanceScale}
          segments={quality.segments}
          showOrbit={showOrbits}
          sunPosition={SUN_POSITION}
        />
      ))}

      {showAsteroids && <AsteroidBelt count={quality.asteroidCount} distanceScale={distanceScale} />}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.55}
        zoomSpeed={0.8}
        panSpeed={0.7}
        minDistance={MIN_DISTANCE}
        maxDistance={MAX_DISTANCE}
        maxPolarAngle={Math.PI * 0.92}
      />
      <LabelProjector />
      <CameraRig
        controlsRef={controlsRef}
        defaultPosition={defaultCameraPosition}
        minDistance={MIN_DISTANCE}
        maxDistance={MAX_DISTANCE}
      />
    </>
  );
}

export { SUN as SUN_DATA };
