import type { Vector3 } from "three";

import { EARTH_DIAMETER_KM } from "~/features/planets/data/planets";

/**
 * Presentation scale. Real proportions would make planets invisible specks, so
 * distances use a square-root compression and radii a power-law compression.
 * Both are clearly flagged as "not to scale" in the UI.
 */
export const SUN_VISUAL_RADIUS = 5.5;
const DISTANCE_OFFSET = 12;
const DISTANCE_FACTOR = 22;
const SIZE_EXPONENT = 0.55;
const MIN_PLANET_RADIUS = 0.38;

export function visualDistance(distanceAu: number, distanceScale: number): number {
  return DISTANCE_OFFSET + DISTANCE_FACTOR * distanceScale * Math.sqrt(distanceAu);
}

export function visualPlanetRadius(diameterKm: number, sizeScale: number): number {
  const relative = Math.pow(diameterKm / EARTH_DIAMETER_KM, SIZE_EXPONENT);
  return Math.max(MIN_PLANET_RADIUS, relative) * sizeScale;
}

export function visualMoonRadius(
  moonDiameterKm: number,
  parentDiameterKm: number,
  parentVisualRadius: number,
): number {
  return Math.max(0.08, parentVisualRadius * Math.pow(moonDiameterKm / parentDiameterKm, 0.6));
}

/** Compresses a heliocentric AU position in place to scene units. */
export function compressPosition(positionAu: Vector3, distanceScale: number): Vector3 {
  const distance = positionAu.length();
  if (distance === 0) return positionAu;
  return positionAu.multiplyScalar(visualDistance(distance, distanceScale) / distance);
}

/** Soft-caps an angular speed (rad/s) so fast moons don't strobe. */
export function softCapAngularSpeed(omega: number, cap: number): number {
  const magnitude = Math.abs(omega);
  return Math.sign(omega) * (magnitude / (1 + magnitude / cap));
}

/**
 * Axial spin shown on screen (rad/s). Real rotation would be far too fast at
 * accelerated time, so it is derived from the true period but compressed.
 */
export function visualSpinSpeed(rotationPeriodHours: number): number {
  const direction = Math.sign(rotationPeriodHours) || 1;
  return direction * 0.55 * Math.sqrt(24 / Math.abs(rotationPeriodHours));
}
