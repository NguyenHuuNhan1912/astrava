import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  MeshBasicMaterial,
  ShaderMaterial,
} from "three";

import { useReducedMotion } from "~/hooks/use-reduced-motion";

import { useManagedTexture } from "../hooks/use-managed-texture";
import {
  nebulaFragmentShader,
  nebulaVertexShader,
  starFragmentShader,
  starVertexShader,
} from "../shaders/space";

// Approximate colors of stars by spectral class (O/B blue → M red), weighted
// towards the common cooler stars.
const STAR_COLORS = ["#9bb0ff", "#aabfff", "#cad7ff", "#f8f7ff", "#fff4ea", "#ffd2a1", "#ffcc6f"];
const STAR_WEIGHTS = [0.03, 0.08, 0.14, 0.25, 0.22, 0.17, 0.11];

function pickStarColor(random: number): string {
  let cumulative = 0;
  for (let i = 0; i < STAR_WEIGHTS.length; i += 1) {
    cumulative += STAR_WEIGHTS[i];
    if (random <= cumulative) return STAR_COLORS[i];
  }
  return STAR_COLORS[STAR_COLORS.length - 1];
}

interface StarfieldProps {
  count: number;
  radius?: number;
  /** Also render the Milky Way panorama and faint nebulae. */
  backdrop?: boolean;
}

export function Starfield({ count, radius = 1000, backdrop = true }: StarfieldProps) {
  const reducedMotion = useReducedMotion();
  const pixelRatio = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const color = new Color();
    for (let i = 0; i < count; i += 1) {
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const shell = radius * (0.85 + Math.random() * 0.3);
      const s = Math.sqrt(1 - u * u);
      positions[i * 3] = shell * s * Math.cos(theta);
      positions[i * 3 + 1] = shell * u;
      positions[i * 3 + 2] = shell * s * Math.sin(theta);
      const magnitude = Math.pow(Math.random(), 6);
      color.set(pickStarColor(Math.random())).multiplyScalar(0.55 + magnitude * 2.2);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      sizes[i] = 1.1 + magnitude * 3.6;
      phases[i] = Math.random();
    }
    const result = new BufferGeometry();
    result.setAttribute("position", new BufferAttribute(positions, 3));
    result.setAttribute("aColor", new BufferAttribute(colors, 3));
    result.setAttribute("aSize", new BufferAttribute(sizes, 1));
    result.setAttribute("aPhase", new BufferAttribute(phases, 1));
    return result;
  }, [count, radius]);

  const starMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: starVertexShader,
        fragmentShader: starFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uTwinkle: { value: 1 },
        },
      }),
    [],
  );

  const nebulaMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: nebulaVertexShader,
        fragmentShader: nebulaFragmentShader,
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uIntensity: { value: 0.32 } },
      }),
    [],
  );

  const milkyWay = useManagedTexture("textures/backgrounds/2k_stars_milky_way.jpg", {
    style: "smooth",
    palette: ["#02040a", "#05070f", "#0b0f1d"],
  });
  const panoramaMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        side: BackSide,
        depthWrite: false,
        color: new Color(0.42, 0.42, 0.5),
      }),
    [],
  );

  useEffect(() => {
    panoramaMaterial.map = milkyWay;
    panoramaMaterial.needsUpdate = true;
  }, [milkyWay, panoramaMaterial]);

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );
  useEffect(
    () => () => {
      starMaterial.dispose();
      nebulaMaterial.dispose();
      panoramaMaterial.dispose();
    },
    [starMaterial, nebulaMaterial, panoramaMaterial],
  );

  useEffect(() => {
    starMaterial.uniforms.uPixelRatio.value = pixelRatio;
    starMaterial.uniforms.uTwinkle.value = reducedMotion ? 0 : 1;
  }, [pixelRatio, reducedMotion, starMaterial]);

  useFrame((state) => {
    starMaterial.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group>
      {backdrop && milkyWay && (
        <mesh material={panoramaMaterial} renderOrder={-10} rotation={[0.4, 0, 1.05]}>
          <sphereGeometry args={[radius * 1.6, 48, 24]} />
        </mesh>
      )}
      {backdrop && (
        <mesh material={nebulaMaterial} renderOrder={-9}>
          <sphereGeometry args={[radius * 1.5, 48, 24]} />
        </mesh>
      )}
      <points geometry={geometry} material={starMaterial} renderOrder={-8} />
    </group>
  );
}
