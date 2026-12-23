import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  type Group,
  type Mesh,
  Quaternion,
  RingGeometry,
  ShaderMaterial,
  Vector3,
} from "three";

import type { SurfaceAppearance } from "~/features/planets/types";
import { useSettingsStore } from "~/stores/settings-store";

import { useManagedTexture } from "../hooks/use-managed-texture";
import {
  atmosphereFragmentShader,
  cloudFragmentShader,
  planetFragmentShader,
  planetVertexShader,
  ringFragmentShader,
  ringVertexShader,
} from "../shaders/planet";

export interface PlanetBodyProps {
  appearance: SurfaceAppearance;
  radius: number;
  obliquityDeg: number;
  /** Axial spin in radians per second of real time. */
  spinSpeed: number;
  sunPosition: Vector3;
  segments: number;
  /** 0..1 highlight intensity, read every frame. */
  highlightRef?: RefObject<number>;
  /** Children are placed in the planet's equatorial frame (moons, etc.). */
  children?: React.ReactNode;
  /** Spin even when the simulation is paused (detail view). */
  alwaysSpin?: boolean;
}

const UP = new Vector3(0, 1, 0);

function useDisposable<T extends { dispose: () => void }>(factory: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps);
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

export function PlanetBody({
  appearance,
  radius,
  obliquityDeg,
  spinSpeed,
  sunPosition,
  segments,
  highlightRef,
  children,
  alwaysSpin = false,
}: PlanetBodyProps) {
  const tiltRef = useRef<Group>(null);
  const spinRef = useRef<Mesh>(null);
  const cloudRef = useRef<Mesh>(null);
  const highlight = useRef(0);
  const temp = useMemo(
    () => ({ center: new Vector3(), normal: new Vector3(), scale: new Vector3(), quaternion: new Quaternion() }),
    [],
  );

  const fallback = appearance.fallback;
  const map = useManagedTexture(appearance.texture, fallback);
  const nightMap = useManagedTexture(appearance.nightTexture, fallback);
  const cloudMap = useManagedTexture(appearance.cloudTexture, { style: "smooth", palette: ["#000000", "#ffffff"] }, "data");
  const ringMap = useManagedTexture(appearance.rings?.texture, "ring");

  const surfaceMaterial = useDisposable(
    () =>
      new ShaderMaterial({
        vertexShader: planetVertexShader,
        fragmentShader: planetFragmentShader,
        uniforms: {
          uMap: { value: null },
          uNightMap: { value: null },
          uRingMap: { value: null },
          uHasMap: { value: 0 },
          uHasNight: { value: 0 },
          uHasRings: { value: 0 },
          uSpecular: { value: appearance.nightTexture ? 0.55 : 0 },
          uBaseColor: { value: new Color(fallback.palette[1] ?? fallback.palette[0]) },
          uSunPosition: { value: sunPosition },
          uCenter: { value: new Vector3() },
          uRadius: { value: radius },
          uRingNormal: { value: new Vector3(0, 1, 0) },
          uRingInner: { value: appearance.rings?.innerRadius ?? 0 },
          uRingOuter: { value: appearance.rings?.outerRadius ?? 0 },
          uRimColor: { value: new Color(appearance.atmosphere?.color ?? "#ffffff") },
          uRimStrength: { value: (appearance.atmosphere?.intensity ?? 0.15) * 0.55 },
          uHighlight: { value: 0 },
          uAmbient: { value: 0.025 },
        },
      }),
    [appearance, sunPosition],
  );

  const cloudMaterial = useDisposable(
    () =>
      new ShaderMaterial({
        vertexShader: planetVertexShader,
        fragmentShader: cloudFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: null },
          uSunPosition: { value: sunPosition },
          uOpacity: { value: 0.85 },
        },
      }),
    [sunPosition],
  );

  const atmosphere = appearance.atmosphere;
  const shellRadius = radius * (atmosphere?.thickness ?? 1.03) * 1.06;
  const atmosphereMaterial = useDisposable(
    () =>
      new ShaderMaterial({
        vertexShader: planetVertexShader,
        fragmentShader: atmosphereFragmentShader,
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uColor: { value: new Color(atmosphere?.color ?? "#ffffff") },
          uSunPosition: { value: sunPosition },
          uCenter: { value: new Vector3() },
          uRadius: { value: radius },
          uShellRadius: { value: shellRadius },
          uIntensity: { value: atmosphere?.intensity ?? 0 },
        },
      }),
    [atmosphere, sunPosition, radius, shellRadius],
  );

  const rings = appearance.rings;
  const ringGeometry = useDisposable(
    () => new RingGeometry(rings?.innerRadius ?? 1.2, rings?.outerRadius ?? 2.2, 180, 1),
    [rings],
  );
  const ringMaterial = useDisposable(
    () =>
      new ShaderMaterial({
        vertexShader: ringVertexShader,
        fragmentShader: ringFragmentShader,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: {
          uRingMap: { value: null },
          uInner: { value: rings?.innerRadius ?? 1.2 },
          uOuter: { value: rings?.outerRadius ?? 2.2 },
          uSunPosition: { value: sunPosition },
          uCenter: { value: new Vector3() },
          uPlanetRadius: { value: radius },
          uNormal: { value: new Vector3(0, 1, 0) },
        },
      }),
    [rings, sunPosition],
  );

  useEffect(() => {
    surfaceMaterial.uniforms.uMap.value = map;
    surfaceMaterial.uniforms.uHasMap.value = map ? 1 : 0;
    surfaceMaterial.uniforms.uNightMap.value = nightMap;
    surfaceMaterial.uniforms.uHasNight.value = nightMap ? 1 : 0;
    surfaceMaterial.uniforms.uRingMap.value = ringMap;
    surfaceMaterial.uniforms.uHasRings.value = ringMap ? 1 : 0;
    ringMaterial.uniforms.uRingMap.value = ringMap;
    cloudMaterial.uniforms.uMap.value = cloudMap;
  }, [map, nightMap, ringMap, cloudMap, surfaceMaterial, ringMaterial, cloudMaterial]);

  useFrame((_, delta) => {
    const spin = spinRef.current;
    const tilt = tiltRef.current;
    if (!spin || !tilt) return;
    const paused = !alwaysSpin && useSettingsStore.getState().paused;
    const step = paused ? 0 : spinSpeed * Math.min(delta, 0.1);
    spin.rotation.y += step;
    if (cloudRef.current) cloudRef.current.rotation.y += step * 1.15;

    spin.getWorldPosition(temp.center);
    spin.getWorldScale(temp.scale);
    const worldRadius = radius * temp.scale.x;
    temp.normal.copy(UP).applyQuaternion(tilt.getWorldQuaternion(temp.quaternion));

    const target = highlightRef?.current ?? 0;
    highlight.current += (target - highlight.current) * Math.min(1, delta * 6);

    const uniforms = surfaceMaterial.uniforms;
    uniforms.uCenter.value.copy(temp.center);
    uniforms.uRadius.value = worldRadius;
    uniforms.uRingNormal.value.copy(temp.normal);
    uniforms.uHighlight.value = highlight.current;
    atmosphereMaterial.uniforms.uCenter.value.copy(temp.center);
    atmosphereMaterial.uniforms.uRadius.value = worldRadius;
    atmosphereMaterial.uniforms.uShellRadius.value = shellRadius * temp.scale.x;
    ringMaterial.uniforms.uCenter.value.copy(temp.center);
    ringMaterial.uniforms.uPlanetRadius.value = worldRadius;
    ringMaterial.uniforms.uNormal.value.copy(temp.normal);
  });

  const tiltRadians = (obliquityDeg * Math.PI) / 180;

  return (
    <group ref={tiltRef} rotation={[0, 0, tiltRadians]}>
      <mesh ref={spinRef} material={surfaceMaterial}>
        <sphereGeometry args={[radius, segments, Math.round(segments / 2)]} />
      </mesh>
      {appearance.cloudTexture && cloudMap && (
        <mesh ref={cloudRef} material={cloudMaterial}>
          <sphereGeometry args={[radius * 1.012, segments, Math.round(segments / 2)]} />
        </mesh>
      )}
      {atmosphere && (
        <mesh material={atmosphereMaterial}>
          <sphereGeometry args={[shellRadius, Math.max(32, segments / 2), Math.max(16, segments / 4)]} />
        </mesh>
      )}
      {rings && (
        <mesh
          geometry={ringGeometry}
          material={ringMaterial}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={radius}
        />
      )}
      {children}
    </group>
  );
}
