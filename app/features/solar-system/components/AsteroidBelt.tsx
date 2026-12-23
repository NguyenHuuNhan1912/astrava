import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  Color,
  type Group,
  IcosahedronGeometry,
  type InstancedMesh,
  MeshStandardMaterial,
  Object3D,
} from "three";

import { useSettingsStore } from "~/stores/settings-store";

import { visualDistance } from "../utils/scale";

interface AsteroidBeltProps {
  count: number;
  distanceScale: number;
}

/** Main belt (~2.2–3.2 AU) as instanced low-poly rocks. Orbital period ≈ 4.6 years at 2.8 AU. */
const BELT_PERIOD_DAYS = 1_680;

export function AsteroidBelt({ count, distanceScale }: AsteroidBeltProps) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<InstancedMesh>(null);
  const geometry = useMemo(() => new IcosahedronGeometry(1, 0), []);
  const material = useMemo(
    () => new MeshStandardMaterial({ color: new Color("#8f877d"), roughness: 1, metalness: 0, flatShading: true }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new Object3D();
    const inner = visualDistance(2.2, distanceScale);
    const outer = visualDistance(3.2, distanceScale);
    for (let i = 0; i < count; i += 1) {
      const radius = inner + (outer - inner) * Math.pow(Math.random(), 0.8);
      const angle = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 1.4, Math.sin(angle) * radius);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const size = 0.04 + Math.pow(Math.random(), 3) * 0.16;
      dummy.scale.set(size, size * (0.6 + Math.random() * 0.5), size * (0.7 + Math.random() * 0.4));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, distanceScale]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    const { paused, timeScale } = useSettingsStore.getState();
    if (!group || paused) return;
    group.rotation.y += ((Math.PI * 2) / BELT_PERIOD_DAYS) * timeScale * Math.min(delta, 0.1);
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />
    </group>
  );
}
