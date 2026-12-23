import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ACESFilmicToneMapping, Vector3 } from "three";

import { usePageVisible } from "~/hooks/use-page-visible";
import { useMediaQuery } from "~/hooks/use-media-query";
import { detectInitialQuality, type QualityTier } from "~/lib/webgl";
import { useSettingsStore } from "~/stores/settings-store";

import { QUALITY_ORDER, QUALITY_PROFILES } from "../data/quality";
import { DEFAULT_CAMERA_POSITION, SolarSystemScene } from "./SolarSystemScene";

const MOBILE_CAMERA_POSITION = new Vector3(0, 120, 250);

interface SolarSystemCanvasProps {
  onContextLost: () => void;
  onReady?: () => void;
}

export function SolarSystemCanvas({ onContextLost, onReady }: SolarSystemCanvasProps) {
  const qualitySetting = useSettingsStore((state) => state.quality);
  const visible = usePageVisible();
  const narrow = useMediaQuery("(max-width: 767px)");
  const [autoTier, setAutoTier] = useState<QualityTier>(() => detectInitialQuality());
  const tier = qualitySetting === "auto" ? autoTier : qualitySetting;
  const profile = QUALITY_PROFILES[tier];
  const [dpr, setDpr] = useState(profile.dpr[1]);

  useEffect(() => setDpr(profile.dpr[1]), [profile]);

  const cameraPosition = narrow ? MOBILE_CAMERA_POSITION : DEFAULT_CAMERA_POSITION;
  const camera = useMemo(
    () => ({ fov: 45, near: 0.1, far: 5000, position: cameraPosition.toArray() }),
    // The initial camera is only read on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const stepTier = useCallback(
    (direction: -1 | 1) => {
      if (qualitySetting !== "auto") return;
      setAutoTier((current) => {
        const index = QUALITY_ORDER.indexOf(current) + direction;
        return QUALITY_ORDER[Math.min(Math.max(index, 0), QUALITY_ORDER.length - 1)];
      });
    },
    [qualitySetting],
  );

  return (
    <Canvas
      className="absolute! inset-0 touch-none"
      dpr={dpr}
      camera={camera}
      frameloop={visible ? "always" : "never"}
      gl={{
        antialias: profile.antialias,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        alpha: false,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#030712");
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost();
        });
        onReady?.();
      }}
    >
      <PerformanceMonitor
        bounds={() => [40, 58]}
        flipflops={4}
        onChange={({ factor }) => {
          const [min, max] = profile.dpr;
          setDpr(Math.round((min + (max - min) * factor) * 10) / 10);
        }}
        onDecline={() => stepTier(-1)}
        onIncline={() => stepTier(1)}
      />
      <Suspense fallback={null}>
        <SolarSystemScene quality={profile} defaultCameraPosition={cameraPosition} />
      </Suspense>
      {profile.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.92} luminanceSmoothing={0.2} radius={0.7} />
          <Vignette eskil={false} offset={0.25} darkness={0.55} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
