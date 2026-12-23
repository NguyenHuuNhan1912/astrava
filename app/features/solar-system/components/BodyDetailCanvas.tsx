import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import gsap from "gsap";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ACESFilmicToneMapping, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import { getMoonsOf } from "~/features/planets/data/moons";
import { getPlanet } from "~/features/planets/data/planets";
import type { BodyId, PlanetData } from "~/features/planets/types";
import { usePageVisible } from "~/hooks/use-page-visible";
import { useReducedMotion } from "~/hooks/use-reduced-motion";
import { detectInitialQuality } from "~/lib/webgl";
import { useSettingsStore } from "~/stores/settings-store";

import { QUALITY_PROFILES } from "../data/quality";
import { visualSpinSpeed } from "../utils/scale";
import { OrbitingMoon } from "./OrbitingMoon";
import { PlanetBody } from "./PlanetBody";
import { Starfield } from "./Starfield";
import { Sun } from "./Sun";

const DETAIL_SUN_POSITION = new Vector3(-90, 18, 60);
const BODY_RADIUS = 2;

interface BodyDetailCanvasProps {
  bodyId: BodyId;
  showMoons: boolean;
  onContextLost: () => void;
}

const CAMERA_FOV = 40;
const CAMERA_DIRECTION = new Vector3(0.5, 0.36, 1).normalize();

/** Radius (scene units) that must stay in frame: rings and corona included. */
function framingExtent(bodyId: BodyId): number {
  if (bodyId === "sun") return BODY_RADIUS * 1.3;
  const rings = getPlanet(bodyId).appearance.rings;
  return BODY_RADIUS * (rings ? rings.outerRadius * 1.05 : 1.8);
}

/** Camera distance that fits `extent` in both directions of the viewport. */
function fitDistance(extent: number, aspect: number): number {
  const halfVertical = Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180);
  return extent / (halfVertical * Math.min(1, aspect));
}

/** Detail view moon size: closer to true proportions than the overview scene. */
function detailMoonRadius(moonDiameterKm: number, planetDiameterKm: number): number {
  return Math.max(0.06, BODY_RADIUS * Math.pow(moonDiameterKm / planetDiameterKm, 0.8));
}

/** Cinematic dolly-in whenever the displayed body changes. */
function IntroCamera({
  bodyId,
  controlsRef,
}: {
  bodyId: BodyId;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const camera = useThree((state) => state.camera);
  const getState = useThree((state) => state.get);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    // Size is read once per body so resizing never replays the intro.
    const { width, height } = getState().size;
    const distance = fitDistance(framingExtent(bodyId), height > 0 ? width / height : 1);
    const start = CAMERA_DIRECTION.clone()
      .multiplyScalar(distance * 4.5)
      .add(new Vector3(-distance * 1.4, distance * 0.6, 0));
    const end = CAMERA_DIRECTION.clone().multiplyScalar(distance);
    const proxy = { t: 0 };
    camera.position.copy(reducedMotion ? end : start);
    const controls = controlsRef.current;
    if (controls) controls.enabled = false;
    const tween = gsap.to(proxy, {
      t: 1,
      duration: reducedMotion ? 0.01 : 2.4,
      ease: "expo.out",
      onUpdate: () => {
        camera.position.lerpVectors(start, end, proxy.t);
        camera.lookAt(0, 0, 0);
      },
      onComplete: () => {
        if (controls) {
          controls.target.set(0, 0, 0);
          controls.enabled = true;
        }
      },
    });
    return () => {
      tween.kill();
      if (controls) controls.enabled = true;
    };
  }, [bodyId, camera, controlsRef, getState, reducedMotion]);
  return null;
}

function PlanetWithMoons({
  planet,
  segments,
  showMoons,
}: {
  planet: PlanetData;
  segments: number;
  showMoons: boolean;
}) {
  const moons = useMemo(() => getMoonsOf(planet.id).filter((moon) => moon.shownIn3d), [planet.id]);
  const ringOuter = planet.appearance.rings?.outerRadius ?? 1;
  return (
    <PlanetBody
      appearance={planet.appearance}
      radius={BODY_RADIUS}
      obliquityDeg={planet.obliquityDeg}
      spinSpeed={visualSpinSpeed(planet.rotationPeriodHours) * 0.6}
      sunPosition={DETAIL_SUN_POSITION}
      segments={segments}
      alwaysSpin
    >
      {showMoons &&
        moons.map((moon, index) => (
          <OrbitingMoon
            key={moon.id}
            moon={moon}
            radius={detailMoonRadius(moon.diameterKm, planet.diameterKm)}
            orbitRadius={BODY_RADIUS * (ringOuter * 1.15 + 0.9) + index * BODY_RADIUS * 0.75}
            sunPosition={DETAIL_SUN_POSITION}
            segments={48}
            showOrbit
            orbitColor={planet.appearance.uiColor}
            interactive={false}
            fixedTimeScale={1.5}
          />
        ))}
    </PlanetBody>
  );
}

export function BodyDetailCanvas({ bodyId, showMoons, onContextLost }: BodyDetailCanvasProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const visible = usePageVisible();
  const reducedMotion = useReducedMotion();
  const qualitySetting = useSettingsStore((state) => state.quality);
  const [tier] = useState(() => detectInitialQuality());
  const profile = QUALITY_PROFILES[qualitySetting === "auto" ? tier : qualitySetting];
  const planet = bodyId === "sun" ? null : getPlanet(bodyId);

  return (
    <Canvas
      className="absolute! inset-0 touch-none"
      dpr={profile.dpr}
      frameloop={visible ? "always" : "never"}
      camera={{ fov: CAMERA_FOV, near: 0.05, far: 4000, position: [0, 0, 60] }}
      gl={{ antialias: profile.antialias, toneMapping: ACESFilmicToneMapping, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor("#030712");
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost();
        });
      }}
    >
      <Suspense fallback={null}>
        <Starfield count={Math.round(profile.starCount * 0.6)} radius={900} />
        {planet ? (
          <PlanetWithMoons key={planet.id} planet={planet} segments={Math.max(profile.segments, 96)} showMoons={showMoons} />
        ) : (
          <Sun radius={BODY_RADIUS} segments={96} bloom={profile.bloom} interactive={false} />
        )}
      </Suspense>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.5}
        minDistance={BODY_RADIUS * 1.5}
        maxDistance={BODY_RADIUS * 20}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.35}
      />
      <IntroCamera bodyId={bodyId} controlsRef={controlsRef} />
      {profile.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.92} luminanceSmoothing={0.2} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
