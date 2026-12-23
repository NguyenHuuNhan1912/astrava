import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, Color, type Group, ShaderMaterial } from "three";

import { SUN } from "~/features/planets/data/planets";

import { useManagedTexture } from "../hooks/use-managed-texture";
import { useSelectable } from "../hooks/use-selectable";
import {
  coronaFragmentShader,
  coronaVertexShader,
  sunFragmentShader,
  sunVertexShader,
} from "../shaders/sun";
import { sceneRegistry } from "../utils/simulation-clock";

interface SunProps {
  radius: number;
  segments: number;
  /** Brighter output when bloom is unavailable. */
  bloom: boolean;
  interactive?: boolean;
}

export function Sun({ radius, segments, bloom, interactive = true }: SunProps) {
  const groupRef = useRef<Group>(null);
  const map = useManagedTexture(SUN.appearance.texture, SUN.appearance.fallback);
  const { handlers } = useSelectable("sun");

  const surface = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: sunVertexShader,
        fragmentShader: sunFragmentShader,
        uniforms: {
          uMap: { value: null },
          uHasMap: { value: 0 },
          uTime: { value: 0 },
          uIntensity: { value: bloom ? 1.9 : 1.25 },
        },
      }),
    [bloom],
  );
  const corona = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: coronaVertexShader,
        fragmentShader: coronaFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new Color("#ffb347") },
          uIntensity: { value: bloom ? 1.1 : 1.4 },
        },
      }),
    [bloom],
  );

  useEffect(() => () => surface.dispose(), [surface]);
  useEffect(() => () => corona.dispose(), [corona]);
  useEffect(() => {
    surface.uniforms.uMap.value = map;
    surface.uniforms.uHasMap.value = map ? 1 : 0;
  }, [map, surface]);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group || !interactive) return;
    sceneRegistry.set("sun", { object: group, radius });
    return () => {
      sceneRegistry.delete("sun");
    };
  }, [radius, interactive]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    surface.uniforms.uTime.value = time;
    corona.uniforms.uTime.value = time;
  });

  return (
    <group ref={groupRef}>
      <mesh material={surface} {...(interactive ? handlers : {})}>
        <sphereGeometry args={[radius, segments, Math.round(segments / 2)]} />
      </mesh>
      <Billboard>
        <mesh material={corona} renderOrder={-1}>
          <planeGeometry args={[radius * 7, radius * 7]} />
        </mesh>
      </Billboard>
    </group>
  );
}
