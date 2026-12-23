import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { MeshBasicMaterial } from "three";

interface SelectionHaloProps {
  radius: number;
  color: string;
}

/** Thin pulsing ring that marks the selected body. */
export function SelectionHalo({ radius, color }: SelectionHaloProps) {
  const materialRef = useRef<MeshBasicMaterial>(null);
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.opacity = 0.45 + Math.sin(state.clock.elapsedTime * 2.4) * 0.2;
    }
  });
  return (
    <Billboard>
      <mesh>
        <ringGeometry args={[radius * 1.45, radius * 1.45 + Math.max(0.03, radius * 0.035), 96]} />
        <meshBasicMaterial ref={materialRef} color={color} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}
