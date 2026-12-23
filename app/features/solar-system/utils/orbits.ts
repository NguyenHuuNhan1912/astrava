import { Vector3 } from "three";

import type { OrbitalElements } from "~/features/planets/types";

const DEG = Math.PI / 180;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
const MS_PER_DAY = 86_400_000;

export function daysSinceJ2000(date: Date): number {
  return (date.getTime() - J2000_MS) / MS_PER_DAY;
}

export function dateFromJ2000Days(days: number): Date {
  return new Date(J2000_MS + days * MS_PER_DAY);
}

function normalizeDegrees(angle: number): number {
  const wrapped = ((angle + 180) % 360 + 360) % 360;
  return wrapped - 180;
}

/** Solves Kepler's equation M = E − e·sin E (radians) by Newton iteration. */
export function solveKepler(meanAnomaly: number, eccentricity: number): number {
  let eccentricAnomaly =
    eccentricity < 0.8 ? meanAnomaly : Math.PI * Math.sign(meanAnomaly || 1);
  for (let i = 0; i < 12; i += 1) {
    const delta =
      (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly) /
      (1 - eccentricity * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return eccentricAnomaly;
}

/**
 * Writes the heliocentric ecliptic position (AU) for a given eccentric anomaly
 * into `out`, converted to the scene's Y-up frame (x, z_ecl, −y_ecl).
 */
function positionFromEccentricAnomaly(
  elements: OrbitalElements,
  eccentricAnomaly: number,
  out: Vector3,
): Vector3 {
  const a = elements.semiMajorAxisAu;
  const e = elements.eccentricity;
  const xOrbit = a * (Math.cos(eccentricAnomaly) - e);
  const yOrbit = a * Math.sqrt(1 - e * e) * Math.sin(eccentricAnomaly);

  const node = elements.longitudeOfAscendingNodeDeg * DEG;
  const perihelionArg =
    (elements.longitudeOfPerihelionDeg - elements.longitudeOfAscendingNodeDeg) * DEG;
  const inclination = elements.inclinationDeg * DEG;

  const cosW = Math.cos(perihelionArg);
  const sinW = Math.sin(perihelionArg);
  const cosO = Math.cos(node);
  const sinO = Math.sin(node);
  const cosI = Math.cos(inclination);
  const sinI = Math.sin(inclination);

  const xEcl =
    (cosW * cosO - sinW * sinO * cosI) * xOrbit +
    (-sinW * cosO - cosW * sinO * cosI) * yOrbit;
  const yEcl =
    (cosW * sinO + sinW * cosO * cosI) * xOrbit +
    (-sinW * sinO + cosW * cosO * cosI) * yOrbit;
  const zEcl = sinW * sinI * xOrbit + cosW * sinI * yOrbit;

  return out.set(xEcl, zEcl, -yEcl);
}

/** Heliocentric position (AU, scene frame) at `days` since J2000. */
export function heliocentricPosition(
  elements: OrbitalElements,
  days: number,
  out: Vector3,
): Vector3 {
  const centuries = days / 36_525;
  const meanLongitude =
    elements.meanLongitudeDeg + elements.meanLongitudeRateDegPerCentury * centuries;
  const meanAnomaly = normalizeDegrees(meanLongitude - elements.longitudeOfPerihelionDeg) * DEG;
  const eccentricAnomaly = solveKepler(meanAnomaly, elements.eccentricity);
  return positionFromEccentricAnomaly(elements, eccentricAnomaly, out);
}

/** Samples the full orbit ellipse (AU, scene frame). */
export function sampleOrbit(elements: OrbitalElements, segments: number): Vector3[] {
  const points: Vector3[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const eccentricAnomaly = (i / segments) * Math.PI * 2;
    points.push(positionFromEccentricAnomaly(elements, eccentricAnomaly, new Vector3()));
  }
  return points;
}
