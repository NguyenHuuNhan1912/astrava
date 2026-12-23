import { Line } from "@react-three/drei";
import { useMemo } from "react";

import type { OrbitalElements } from "~/features/planets/types";

import { sampleOrbit } from "../utils/orbits";
import { compressPosition } from "../utils/scale";

interface OrbitPathProps {
  elements: OrbitalElements;
  distanceScale: number;
  color: string;
  active: boolean;
}

export function OrbitPath({ elements, distanceScale, color, active }: OrbitPathProps) {
  const points = useMemo(
    () => sampleOrbit(elements, 256).map((point) => compressPosition(point, distanceScale)),
    [elements, distanceScale],
  );
  return (
    <Line
      points={points}
      color={active ? color : "#94a3b8"}
      lineWidth={active ? 1.6 : 1}
      transparent
      opacity={active ? 0.85 : 0.2}
      depthWrite={false}
      toneMapped={false}
    />
  );
}

interface CircleOrbitProps {
  radius: number;
  color: string;
  opacity: number;
}

/** Circular moon orbit in the parent's equatorial plane. */
export function CircleOrbit({ radius, color, opacity }: CircleOrbitProps) {
  const points = useMemo(() => {
    const result: [number, number, number][] = [];
    for (let i = 0; i <= 128; i += 1) {
      const angle = (i / 128) * Math.PI * 2;
      result.push([Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
    }
    return result;
  }, [radius]);
  return (
    <Line
      points={points}
      color={color}
      lineWidth={1}
      transparent
      opacity={opacity}
      depthWrite={false}
      toneMapped={false}
    />
  );
}
