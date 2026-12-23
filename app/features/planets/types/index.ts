export const PLANET_IDS = [
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
] as const;

export type PlanetId = (typeof PLANET_IDS)[number];
export type BodyId = "sun" | PlanetId;

export const BODY_IDS: readonly BodyId[] = ["sun", ...PLANET_IDS];

export const MOON_IDS = [
  "moon",
  "phobos",
  "deimos",
  "io",
  "europa",
  "ganymede",
  "callisto",
  "titan",
  "enceladus",
  "mimas",
  "rhea",
  "titania",
  "oberon",
  "miranda",
  "triton",
  "proteus",
] as const;

export type MoonId = (typeof MOON_IDS)[number];

/** Anything that can be selected and focused in the 3D scenes. */
export type SceneObjectId = BodyId | MoonId;

export type PlanetClass = "terrestrial" | "gasGiant" | "iceGiant";

/**
 * Keplerian elements at epoch J2000 (JPL "Approximate Positions of the Planets",
 * Standish, table 1 — valid 1800 AD to 2050 AD).
 */
export interface OrbitalElements {
  semiMajorAxisAu: number;
  eccentricity: number;
  inclinationDeg: number;
  meanLongitudeDeg: number;
  /** Rate of change of the mean longitude, degrees per Julian century. */
  meanLongitudeRateDegPerCentury: number;
  longitudeOfPerihelionDeg: number;
  longitudeOfAscendingNodeDeg: number;
}

export interface SurfaceAppearance {
  /** Accent color used in the UI (charts, highlights, labels). */
  uiColor: string;
  /** Texture paths relative to the public folder. */
  texture: string;
  nightTexture?: string;
  cloudTexture?: string;
  /** Used to synthesise a procedural fallback texture if the image fails. */
  fallback: {
    style: "rocky" | "banded" | "smooth" | "icy" | "volcanic";
    palette: readonly string[];
  };
  atmosphere?: { color: string; intensity: number; thickness: number };
  rings?: { texture: string; innerRadius: number; outerRadius: number };
}

export interface PlanetData {
  id: PlanetId;
  order: number;
  classification: PlanetClass;
  diameterKm: number;
  /** Mass in units of 10^24 kg. */
  massE24Kg: number;
  /** Mean distance from the Sun in millions of km. */
  meanDistanceMkm: number;
  orbitalPeriodDays: number;
  /** Sidereal rotation period in hours; negative values are retrograde. */
  rotationPeriodHours: number;
  /** Mean solar day in hours. */
  lengthOfDayHours: number;
  meanTemperatureC: number;
  moonCount: number;
  gravityMs2: number;
  densityKgM3: number;
  escapeVelocityKms: number;
  obliquityDeg: number;
  orbit: OrbitalElements;
  appearance: SurfaceAppearance;
  notableMoons: readonly MoonId[];
}

export interface SunData {
  id: "sun";
  diameterKm: number;
  massE24Kg: number;
  rotationPeriodHours: number;
  surfaceTemperatureC: number;
  coreTemperatureC: number;
  ageBillionYears: number;
  gravityMs2: number;
  densityKgM3: number;
  escapeVelocityKms: number;
  obliquityDeg: number;
  appearance: SurfaceAppearance;
}

export interface MoonData {
  id: MoonId;
  parent: PlanetId;
  diameterKm: number;
  /** Semi-major axis of the orbit around the parent, km. */
  orbitRadiusKm: number;
  orbitalPeriodDays: number;
  retrograde: boolean;
  discovery: { year: number; by: string } | null;
  appearance: {
    color: string;
    texture?: string;
    style: "rocky" | "smooth" | "icy" | "volcanic";
    palette: readonly string[];
  };
  /** Rendered as an orbiting sphere in the 3D scenes. */
  shownIn3d: boolean;
}

export function isPlanetId(value: string): value is PlanetId {
  return PLANET_IDS.some((id) => id === value);
}

export function isBodyId(value: string): value is BodyId {
  return value === "sun" || isPlanetId(value);
}

export function isMoonId(value: string): value is MoonId {
  return MOON_IDS.some((id) => id === value);
}

export function isSceneObjectId(value: string): value is SceneObjectId {
  return isBodyId(value) || isMoonId(value);
}
