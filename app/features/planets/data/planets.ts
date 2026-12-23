import type {
  BodyId,
  PlanetData,
  PlanetId,
  SunData,
} from "~/features/planets/types";

/**
 * Physical data: NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet)
 * and the NASA Sun Fact Sheet. Orbital elements: JPL "Approximate Positions of the
 * Planets" (ssd.jpl.nasa.gov/planets/approx_pos.html), table 1 (J2000).
 * Moon counts: confirmed moons as of March 2025.
 */
export const DATA_SNAPSHOT_DATE = "2025-03-31";

export const SUN: SunData = {
  id: "sun",
  diameterKm: 1_391_400,
  massE24Kg: 1_988_500,
  rotationPeriodHours: 609.12,
  surfaceTemperatureC: 5_500,
  coreTemperatureC: 15_000_000,
  ageBillionYears: 4.6,
  gravityMs2: 274,
  densityKgM3: 1_408,
  escapeVelocityKms: 617.6,
  obliquityDeg: 7.25,
  appearance: {
    uiColor: "#FDB813",
    texture: "textures/planets/2k_sun.jpg",
    fallback: { style: "smooth", palette: ["#fff3b0", "#ffb347", "#ff7b22"] },
  },
};

export const PLANETS: readonly PlanetData[] = [
  {
    id: "mercury",
    order: 1,
    classification: "terrestrial",
    diameterKm: 4_879,
    massE24Kg: 0.33,
    meanDistanceMkm: 57.9,
    orbitalPeriodDays: 88.0,
    rotationPeriodHours: 1_407.6,
    lengthOfDayHours: 4_222.6,
    meanTemperatureC: 167,
    moonCount: 0,
    gravityMs2: 3.7,
    densityKgM3: 5_429,
    escapeVelocityKms: 4.3,
    obliquityDeg: 0.034,
    orbit: {
      semiMajorAxisAu: 0.38709927,
      eccentricity: 0.20563593,
      inclinationDeg: 7.00497902,
      meanLongitudeDeg: 252.2503235,
      meanLongitudeRateDegPerCentury: 149_472.67411175,
      longitudeOfPerihelionDeg: 77.45779628,
      longitudeOfAscendingNodeDeg: 48.33076593,
    },
    appearance: {
      uiColor: "#A8A29E",
      texture: "textures/planets/2k_mercury.jpg",
      fallback: { style: "rocky", palette: ["#5b5753", "#8d8781", "#b5aea6"] },
    },
    notableMoons: [],
  },
  {
    id: "venus",
    order: 2,
    classification: "terrestrial",
    diameterKm: 12_104,
    massE24Kg: 4.87,
    meanDistanceMkm: 108.2,
    orbitalPeriodDays: 224.7,
    rotationPeriodHours: -5_832.5,
    lengthOfDayHours: 2_802.0,
    meanTemperatureC: 464,
    moonCount: 0,
    gravityMs2: 8.9,
    densityKgM3: 5_243,
    escapeVelocityKms: 10.4,
    obliquityDeg: 177.4,
    orbit: {
      semiMajorAxisAu: 0.72333566,
      eccentricity: 0.00677672,
      inclinationDeg: 3.39467605,
      meanLongitudeDeg: 181.9790995,
      meanLongitudeRateDegPerCentury: 58_517.81538729,
      longitudeOfPerihelionDeg: 131.60246718,
      longitudeOfAscendingNodeDeg: 76.67984255,
    },
    appearance: {
      uiColor: "#E7C27D",
      texture: "textures/planets/2k_venus_atmosphere.jpg",
      fallback: { style: "smooth", palette: ["#c99a4b", "#e8c98a", "#f4e0b0"] },
      atmosphere: { color: "#f5d7a1", intensity: 0.9, thickness: 1.04 },
    },
    notableMoons: [],
  },
  {
    id: "earth",
    order: 3,
    classification: "terrestrial",
    diameterKm: 12_756,
    massE24Kg: 5.97,
    meanDistanceMkm: 149.6,
    orbitalPeriodDays: 365.2,
    rotationPeriodHours: 23.9,
    lengthOfDayHours: 24.0,
    meanTemperatureC: 15,
    moonCount: 1,
    gravityMs2: 9.8,
    densityKgM3: 5_514,
    escapeVelocityKms: 11.2,
    obliquityDeg: 23.4,
    orbit: {
      semiMajorAxisAu: 1.00000261,
      eccentricity: 0.01671123,
      inclinationDeg: -0.00001531,
      meanLongitudeDeg: 100.46457166,
      meanLongitudeRateDegPerCentury: 35_999.37244981,
      longitudeOfPerihelionDeg: 102.93768193,
      longitudeOfAscendingNodeDeg: 0,
    },
    appearance: {
      uiColor: "#4F9DDE",
      texture: "textures/planets/2k_earth_daymap.jpg",
      nightTexture: "textures/planets/2k_earth_nightmap.jpg",
      cloudTexture: "textures/planets/2k_earth_clouds.jpg",
      fallback: { style: "rocky", palette: ["#1d4e89", "#2f6db5", "#3c8d4f"] },
      atmosphere: { color: "#5fa8ff", intensity: 1.15, thickness: 1.035 },
    },
    notableMoons: ["moon"],
  },
  {
    id: "mars",
    order: 4,
    classification: "terrestrial",
    diameterKm: 6_792,
    massE24Kg: 0.642,
    meanDistanceMkm: 228.0,
    orbitalPeriodDays: 687.0,
    rotationPeriodHours: 24.6,
    lengthOfDayHours: 24.7,
    meanTemperatureC: -65,
    moonCount: 2,
    gravityMs2: 3.7,
    densityKgM3: 3_934,
    escapeVelocityKms: 5.0,
    obliquityDeg: 25.2,
    orbit: {
      semiMajorAxisAu: 1.52371034,
      eccentricity: 0.0933941,
      inclinationDeg: 1.84969142,
      meanLongitudeDeg: -4.55343205,
      meanLongitudeRateDegPerCentury: 19_140.30268499,
      longitudeOfPerihelionDeg: -23.94362959,
      longitudeOfAscendingNodeDeg: 49.55953891,
    },
    appearance: {
      uiColor: "#E0683F",
      texture: "textures/planets/2k_mars.jpg",
      fallback: { style: "rocky", palette: ["#7a2e17", "#b5502b", "#d98a5f"] },
      atmosphere: { color: "#ff9b6a", intensity: 0.35, thickness: 1.02 },
    },
    notableMoons: ["phobos", "deimos"],
  },
  {
    id: "jupiter",
    order: 5,
    classification: "gasGiant",
    diameterKm: 142_984,
    massE24Kg: 1_898,
    meanDistanceMkm: 778.5,
    orbitalPeriodDays: 4_331,
    rotationPeriodHours: 9.9,
    lengthOfDayHours: 9.9,
    meanTemperatureC: -110,
    moonCount: 95,
    gravityMs2: 23.1,
    densityKgM3: 1_326,
    escapeVelocityKms: 59.5,
    obliquityDeg: 3.1,
    orbit: {
      semiMajorAxisAu: 5.202887,
      eccentricity: 0.04838624,
      inclinationDeg: 1.30439695,
      meanLongitudeDeg: 34.39644051,
      meanLongitudeRateDegPerCentury: 3_034.74612775,
      longitudeOfPerihelionDeg: 14.72847983,
      longitudeOfAscendingNodeDeg: 100.47390909,
    },
    appearance: {
      uiColor: "#D9A066",
      texture: "textures/planets/2k_jupiter.jpg",
      fallback: {
        style: "banded",
        palette: ["#8c6239", "#d8b48a", "#efe3cf", "#b5835a"],
      },
      atmosphere: { color: "#f3d6b0", intensity: 0.35, thickness: 1.02 },
    },
    notableMoons: ["io", "europa", "ganymede", "callisto"],
  },
  {
    id: "saturn",
    order: 6,
    classification: "gasGiant",
    diameterKm: 120_536,
    massE24Kg: 568,
    meanDistanceMkm: 1_432.0,
    orbitalPeriodDays: 10_747,
    rotationPeriodHours: 10.7,
    lengthOfDayHours: 10.7,
    meanTemperatureC: -140,
    moonCount: 274,
    gravityMs2: 9.0,
    densityKgM3: 687,
    escapeVelocityKms: 35.5,
    obliquityDeg: 26.7,
    orbit: {
      semiMajorAxisAu: 9.53667594,
      eccentricity: 0.05386179,
      inclinationDeg: 2.48599187,
      meanLongitudeDeg: 49.95424423,
      meanLongitudeRateDegPerCentury: 1_222.49362201,
      longitudeOfPerihelionDeg: 92.59887831,
      longitudeOfAscendingNodeDeg: 113.66242448,
    },
    appearance: {
      uiColor: "#E8D3A2",
      texture: "textures/planets/2k_saturn.jpg",
      fallback: {
        style: "banded",
        palette: ["#a88b5c", "#e3cf9f", "#f2e6c4", "#c9ad78"],
      },
      atmosphere: { color: "#f6e3b4", intensity: 0.3, thickness: 1.02 },
      // Ring extent in planet equatorial radii (C ring inner edge to A ring outer edge).
      rings: {
        texture: "textures/planets/2k_saturn_ring_alpha.png",
        innerRadius: 1.24,
        outerRadius: 2.27,
      },
    },
    notableMoons: ["titan", "enceladus", "mimas", "rhea"],
  },
  {
    id: "uranus",
    order: 7,
    classification: "iceGiant",
    diameterKm: 51_118,
    massE24Kg: 86.8,
    meanDistanceMkm: 2_867.0,
    orbitalPeriodDays: 30_589,
    rotationPeriodHours: -17.2,
    lengthOfDayHours: 17.2,
    meanTemperatureC: -195,
    moonCount: 28,
    gravityMs2: 8.7,
    densityKgM3: 1_270,
    escapeVelocityKms: 21.3,
    obliquityDeg: 97.8,
    orbit: {
      semiMajorAxisAu: 19.18916464,
      eccentricity: 0.04725744,
      inclinationDeg: 0.77263783,
      meanLongitudeDeg: 313.23810451,
      meanLongitudeRateDegPerCentury: 428.48202785,
      longitudeOfPerihelionDeg: 170.9542763,
      longitudeOfAscendingNodeDeg: 74.01692503,
    },
    appearance: {
      uiColor: "#7DD3E0",
      texture: "textures/planets/2k_uranus.jpg",
      fallback: { style: "smooth", palette: ["#8fd3dc", "#b5e6ea", "#a2dbe3"] },
      atmosphere: { color: "#a8f0ff", intensity: 0.55, thickness: 1.03 },
    },
    notableMoons: ["titania", "oberon", "miranda"],
  },
  {
    id: "neptune",
    order: 8,
    classification: "iceGiant",
    diameterKm: 49_528,
    massE24Kg: 102,
    meanDistanceMkm: 4_515.0,
    orbitalPeriodDays: 59_800,
    rotationPeriodHours: 16.1,
    lengthOfDayHours: 16.1,
    meanTemperatureC: -200,
    moonCount: 16,
    gravityMs2: 11.0,
    densityKgM3: 1_638,
    escapeVelocityKms: 23.5,
    obliquityDeg: 28.3,
    orbit: {
      semiMajorAxisAu: 30.06992276,
      eccentricity: 0.00859048,
      inclinationDeg: 1.77004347,
      meanLongitudeDeg: -55.12002969,
      meanLongitudeRateDegPerCentury: 218.45945325,
      longitudeOfPerihelionDeg: 44.96476227,
      longitudeOfAscendingNodeDeg: 131.78422574,
    },
    appearance: {
      uiColor: "#5B7FF0",
      texture: "textures/planets/2k_neptune.jpg",
      fallback: { style: "smooth", palette: ["#2c4fb8", "#4f74e3", "#7a9cf0"] },
      atmosphere: { color: "#7aa2ff", intensity: 0.6, thickness: 1.03 },
    },
    notableMoons: ["triton", "proteus"],
  },
];

const PLANET_MAP = new Map<PlanetId, PlanetData>(
  PLANETS.map((planet) => [planet.id, planet]),
);

export function getPlanet(id: PlanetId): PlanetData {
  const planet = PLANET_MAP.get(id);
  if (!planet) throw new Error(`Unknown planet: ${id}`);
  return planet;
}

export function getBodyColor(id: BodyId): string {
  return id === "sun" ? SUN.appearance.uiColor : getPlanet(id).appearance.uiColor;
}

export function getBodyAppearance(id: BodyId) {
  return id === "sun" ? SUN.appearance : getPlanet(id).appearance;
}

export function getBodyDiameter(id: BodyId): number {
  return id === "sun" ? SUN.diameterKm : getPlanet(id).diameterKm;
}

export const EARTH_DIAMETER_KM = 12_756;
export const KM_PER_AU = 149_597_870.7;
