import type { MoonData, MoonId, PlanetId } from "~/features/planets/types";

/**
 * Mean diameters, orbital semi-major axes and sidereal periods from NASA Science
 * moon pages and the JPL Planetary Satellite Physical/Mean Orbital Parameters.
 */
export const MOONS: readonly MoonData[] = [
  {
    id: "moon",
    parent: "earth",
    diameterKm: 3_474.8,
    orbitRadiusKm: 384_400,
    orbitalPeriodDays: 27.322,
    retrograde: false,
    discovery: null,
    appearance: {
      color: "#bdbab4",
      texture: "textures/planets/2k_moon.jpg",
      style: "rocky",
      palette: ["#5f5d5a", "#8f8c87", "#c2beb7"],
    },
    shownIn3d: true,
  },
  {
    id: "phobos",
    parent: "mars",
    diameterKm: 22.5,
    orbitRadiusKm: 9_376,
    orbitalPeriodDays: 0.319,
    retrograde: false,
    discovery: { year: 1877, by: "Asaph Hall" },
    appearance: {
      color: "#8a7a6c",
      style: "rocky",
      palette: ["#4d443d", "#7a6b5e", "#9c8c7c"],
    },
    shownIn3d: true,
  },
  {
    id: "deimos",
    parent: "mars",
    diameterKm: 12.4,
    orbitRadiusKm: 23_463,
    orbitalPeriodDays: 1.263,
    retrograde: false,
    discovery: { year: 1877, by: "Asaph Hall" },
    appearance: {
      color: "#9b8a78",
      style: "rocky",
      palette: ["#5a4f45", "#8a7b6b", "#b0a08e"],
    },
    shownIn3d: true,
  },
  {
    id: "io",
    parent: "jupiter",
    diameterKm: 3_643.2,
    orbitRadiusKm: 421_700,
    orbitalPeriodDays: 1.769,
    retrograde: false,
    discovery: { year: 1610, by: "Galileo Galilei" },
    appearance: {
      color: "#e7d36a",
      style: "volcanic",
      palette: ["#b98c2e", "#e8d36b", "#f3ecb0", "#8c4a1e"],
    },
    shownIn3d: true,
  },
  {
    id: "europa",
    parent: "jupiter",
    diameterKm: 3_121.6,
    orbitRadiusKm: 671_034,
    orbitalPeriodDays: 3.551,
    retrograde: false,
    discovery: { year: 1610, by: "Galileo Galilei" },
    appearance: {
      color: "#d9cbb3",
      style: "icy",
      palette: ["#b89c7a", "#e6dccb", "#f5efe4"],
    },
    shownIn3d: true,
  },
  {
    id: "ganymede",
    parent: "jupiter",
    diameterKm: 5_268.2,
    orbitRadiusKm: 1_070_412,
    orbitalPeriodDays: 7.155,
    retrograde: false,
    discovery: { year: 1610, by: "Galileo Galilei" },
    appearance: {
      color: "#a49a8c",
      style: "rocky",
      palette: ["#5c544b", "#958a7c", "#c9c0b3"],
    },
    shownIn3d: true,
  },
  {
    id: "callisto",
    parent: "jupiter",
    diameterKm: 4_820.6,
    orbitRadiusKm: 1_882_709,
    orbitalPeriodDays: 16.689,
    retrograde: false,
    discovery: { year: 1610, by: "Galileo Galilei" },
    appearance: {
      color: "#6f655b",
      style: "rocky",
      palette: ["#3a332d", "#6c6157", "#a99d90"],
    },
    shownIn3d: true,
  },
  {
    id: "titan",
    parent: "saturn",
    diameterKm: 5_149.5,
    orbitRadiusKm: 1_221_870,
    orbitalPeriodDays: 15.945,
    retrograde: false,
    discovery: { year: 1655, by: "Christiaan Huygens" },
    appearance: {
      color: "#d9a14a",
      style: "smooth",
      palette: ["#b9822f", "#dba650", "#e8bf73"],
    },
    shownIn3d: true,
  },
  {
    id: "enceladus",
    parent: "saturn",
    diameterKm: 504.2,
    orbitRadiusKm: 237_948,
    orbitalPeriodDays: 1.37,
    retrograde: false,
    discovery: { year: 1789, by: "William Herschel" },
    appearance: {
      color: "#f2f6f8",
      style: "icy",
      palette: ["#cfd8dc", "#eef3f5", "#ffffff"],
    },
    shownIn3d: true,
  },
  {
    id: "mimas",
    parent: "saturn",
    diameterKm: 396.4,
    orbitRadiusKm: 185_539,
    orbitalPeriodDays: 0.942,
    retrograde: false,
    discovery: { year: 1789, by: "William Herschel" },
    appearance: {
      color: "#cfcac2",
      style: "rocky",
      palette: ["#8f8a83", "#c4beb5", "#e5e1da"],
    },
    shownIn3d: false,
  },
  {
    id: "rhea",
    parent: "saturn",
    diameterKm: 1_527.6,
    orbitRadiusKm: 527_108,
    orbitalPeriodDays: 4.518,
    retrograde: false,
    discovery: { year: 1672, by: "Giovanni Domenico Cassini" },
    appearance: {
      color: "#c9c4bb",
      style: "icy",
      palette: ["#8d877e", "#c8c2b8", "#ebe7e0"],
    },
    shownIn3d: true,
  },
  {
    id: "titania",
    parent: "uranus",
    diameterKm: 1_576.8,
    orbitRadiusKm: 435_910,
    orbitalPeriodDays: 8.706,
    retrograde: false,
    discovery: { year: 1787, by: "William Herschel" },
    appearance: {
      color: "#a7a19a",
      style: "rocky",
      palette: ["#5e5954", "#9d968e", "#c8c2bb"],
    },
    shownIn3d: true,
  },
  {
    id: "oberon",
    parent: "uranus",
    diameterKm: 1_522.8,
    orbitRadiusKm: 583_520,
    orbitalPeriodDays: 13.463,
    retrograde: false,
    discovery: { year: 1787, by: "William Herschel" },
    appearance: {
      color: "#988e86",
      style: "rocky",
      palette: ["#4f4842", "#8b8178", "#b8aea4"],
    },
    shownIn3d: true,
  },
  {
    id: "miranda",
    parent: "uranus",
    diameterKm: 471.6,
    orbitRadiusKm: 129_390,
    orbitalPeriodDays: 1.413,
    retrograde: false,
    discovery: { year: 1948, by: "Gerard Kuiper" },
    appearance: {
      color: "#b9b5b0",
      style: "rocky",
      palette: ["#6d6964", "#aaa5a0", "#d6d2cd"],
    },
    shownIn3d: false,
  },
  {
    id: "triton",
    parent: "neptune",
    diameterKm: 2_706.8,
    orbitRadiusKm: 354_759,
    orbitalPeriodDays: 5.877,
    retrograde: true,
    discovery: { year: 1846, by: "William Lassell" },
    appearance: {
      color: "#d8c9c0",
      style: "icy",
      palette: ["#a98f84", "#d9cbc2", "#f1e9e3"],
    },
    shownIn3d: true,
  },
  {
    id: "proteus",
    parent: "neptune",
    diameterKm: 420,
    orbitRadiusKm: 117_647,
    orbitalPeriodDays: 1.122,
    retrograde: false,
    discovery: { year: 1989, by: "Voyager 2" },
    appearance: {
      color: "#6e6a66",
      style: "rocky",
      palette: ["#3a3734", "#66625e", "#8d8984"],
    },
    shownIn3d: false,
  },
];

const MOON_MAP = new Map<MoonId, MoonData>(MOONS.map((moon) => [moon.id, moon]));

export function getMoon(id: MoonId): MoonData {
  const moon = MOON_MAP.get(id);
  if (!moon) throw new Error(`Unknown moon: ${id}`);
  return moon;
}

export function getMoonsOf(planet: PlanetId): MoonData[] {
  return MOONS.filter((moon) => moon.parent === planet);
}
