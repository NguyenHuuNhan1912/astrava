import type { Formatters } from "~/features/internationalization/hooks/use-formatters";

import { getMoon } from "../data/moons";
import { getPlanet, SUN } from "../data/planets";
import type { BodyId, MoonId } from "../types";

export type BodyStatKey =
  | "diameter"
  | "mass"
  | "distance"
  | "orbitalPeriod"
  | "rotationPeriod"
  | "dayLength"
  | "temperature"
  | "surfaceTemperature"
  | "coreTemperature"
  | "moons"
  | "gravity"
  | "density"
  | "escapeVelocity"
  | "axialTilt"
  | "age"
  | "orbitDistance"
  | "eccentricity";

export interface BodyStat {
  key: BodyStatKey;
  value: string;
}

export function getBodyStats(id: BodyId, f: Formatters, detailed: boolean): BodyStat[] {
  if (id === "sun") {
    const stats: BodyStat[] = [
      { key: "diameter", value: f.length(SUN.diameterKm) },
      { key: "mass", value: f.mass(SUN.massE24Kg) },
      { key: "rotationPeriod", value: f.rotation(SUN.rotationPeriodHours) },
      { key: "surfaceTemperature", value: f.approx(f.temperature(SUN.surfaceTemperatureC)) },
      { key: "coreTemperature", value: f.approx(f.temperature(SUN.coreTemperatureC)) },
      { key: "age", value: f.yearsText(SUN.ageBillionYears * 1e9) },
    ];
    if (detailed) {
      stats.push(
        { key: "gravity", value: f.gravity(SUN.gravityMs2) },
        { key: "density", value: f.density(SUN.densityKgM3) },
        { key: "escapeVelocity", value: f.speed(SUN.escapeVelocityKms) },
        { key: "axialTilt", value: f.degrees(SUN.obliquityDeg) },
      );
    }
    return stats;
  }

  const planet = getPlanet(id);
  const stats: BodyStat[] = [
    { key: "diameter", value: f.length(planet.diameterKm) },
    { key: "mass", value: f.mass(planet.massE24Kg) },
    {
      key: "distance",
      value: `${f.length(planet.meanDistanceMkm * 1e6)} · ${f.au(planet.orbit.semiMajorAxisAu)}`,
    },
    { key: "orbitalPeriod", value: f.orbitalPeriod(planet.orbitalPeriodDays) },
    { key: "rotationPeriod", value: f.rotation(planet.rotationPeriodHours) },
    { key: "temperature", value: f.temperature(planet.meanTemperatureC) },
    { key: "moons", value: f.number(planet.moonCount, 0) },
  ];
  if (detailed) {
    stats.push(
      { key: "dayLength", value: f.rotation(planet.lengthOfDayHours) },
      { key: "gravity", value: f.gravity(planet.gravityMs2) },
      { key: "density", value: f.density(planet.densityKgM3) },
      { key: "escapeVelocity", value: f.speed(planet.escapeVelocityKms) },
      { key: "axialTilt", value: f.degrees(planet.obliquityDeg) },
      { key: "eccentricity", value: f.number(planet.orbit.eccentricity, 3) },
    );
  }
  return stats;
}

export function getMoonStats(id: MoonId, f: Formatters): BodyStat[] {
  const moon = getMoon(id);
  return [
    { key: "diameter", value: f.length(moon.diameterKm) },
    { key: "orbitDistance", value: f.length(moon.orbitRadiusKm) },
    {
      key: "orbitalPeriod",
      value: moon.retrograde ? f.withRetrograde(f.days(moon.orbitalPeriodDays)) : f.days(moon.orbitalPeriodDays),
    },
  ];
}
