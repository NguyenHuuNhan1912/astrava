/**
 * Curated, approximate values from NASA Science, ESA, the NASA Exoplanet Archive
 * and the Event Horizon Telescope / LIGO collaborations. Astronomical distances
 * carry real uncertainties, so they are always displayed as approximate.
 */

export const CATEGORY_IDS = [
  "solar-system",
  "stars",
  "galaxies",
  "nebulae",
  "black-holes",
  "exoplanets",
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export type CategoryKey =
  | "solarSystem"
  | "stars"
  | "galaxies"
  | "nebulae"
  | "blackHoles"
  | "exoplanets";

export type UniverseObjectId =
  | "pluto"
  | "ceres"
  | "asteroidBelt"
  | "kuiperBelt"
  | "oortCloud"
  | "proximaCentauri"
  | "alphaCentauriA"
  | "sirius"
  | "betelgeuse"
  | "vega"
  | "polaris"
  | "milkyWay"
  | "andromeda"
  | "triangulum"
  | "lmc"
  | "whirlpool"
  | "sombrero"
  | "orion"
  | "eagle"
  | "crab"
  | "carina"
  | "helix"
  | "ring"
  | "sgrA"
  | "m87"
  | "cygnusX1"
  | "gaiaBh1"
  | "gw150914"
  | "peg51b"
  | "proximaB"
  | "trappist1"
  | "k218b"
  | "hd209458b"
  | "kepler186f";

export type UniverseStatKey =
  | "distance"
  | "distanceFromSun"
  | "diameter"
  | "mass"
  | "discovered"
  | "spectralType"
  | "stars"
  | "moons"
  | "orbitalPeriod"
  | "planets";

export type UniverseStat =
  | { key: UniverseStatKey; kind: "lightYears"; value: number }
  | { key: UniverseStatKey; kind: "au"; value: number }
  | { key: UniverseStatKey; kind: "auRange"; min: number; max: number }
  | { key: UniverseStatKey; kind: "km"; value: number }
  | { key: UniverseStatKey; kind: "solarMasses"; value: number }
  | { key: UniverseStatKey; kind: "earthMasses"; value: number }
  | { key: UniverseStatKey; kind: "year"; value: number }
  | { key: UniverseStatKey; kind: "days"; value: number }
  | { key: UniverseStatKey; kind: "count"; value: number }
  | { key: UniverseStatKey; kind: "billionRange"; min: number; max: number }
  | { key: UniverseStatKey; kind: "text"; value: string };

export interface UniverseObject {
  id: UniverseObjectId;
  category: CategoryId;
  /** Alternative designations used by search. */
  aliases: readonly string[];
  stats: readonly UniverseStat[];
  /** Visual hue for the object's generated badge. */
  hue: string;
}

export interface UniverseCategory {
  id: CategoryId;
  key: CategoryKey;
  image: string;
  imageCredit: string;
  sourceUrl: string;
  accent: string;
}

export const CATEGORIES: readonly UniverseCategory[] = [
  {
    id: "solar-system",
    key: "solarSystem",
    image: "images/universe/solar-system.jpg",
    imageCredit: "NASA/JPL-Caltech/Space Science Institute (Cassini)",
    sourceUrl: "https://images.nasa.gov/details/PIA14934",
    accent: "#FDB813",
  },
  {
    id: "stars",
    key: "stars",
    image: "images/universe/stars.jpg",
    imageCredit: "NASA/SDO",
    sourceUrl: "https://images.nasa.gov/details/GSFC_20171208_Archive_e000790",
    accent: "#F59E0B",
  },
  {
    id: "galaxies",
    key: "galaxies",
    image: "images/universe/galaxies.jpg",
    imageCredit: "NASA, ESA, Hubble Heritage Team (STScI/AURA)",
    sourceUrl: "https://images.nasa.gov/details/GSFC_20171208_Archive_e001925",
    accent: "#8B5CF6",
  },
  {
    id: "nebulae",
    key: "nebulae",
    image: "images/universe/nebulae.jpg",
    imageCredit: "NASA, ESA, CSA, STScI (JWST)",
    sourceUrl: "https://images.nasa.gov/details/carina_nebula",
    accent: "#EC4899",
  },
  {
    id: "black-holes",
    key: "blackHoles",
    image: "images/universe/black-holes.jpg",
    imageCredit: "NASA/JPL-Caltech (artist's concept)",
    sourceUrl: "https://images.nasa.gov/details/PIA16695",
    accent: "#22D3EE",
  },
  {
    id: "exoplanets",
    key: "exoplanets",
    image: "images/universe/exoplanets.jpg",
    imageCredit: "NASA/JPL-Caltech (artist's concept)",
    sourceUrl: "https://images.nasa.gov/details/PIA21751",
    accent: "#3B82F6",
  },
];

export const UNIVERSE_OBJECTS: readonly UniverseObject[] = [
  // Solar system — dwarf planets and regions
  {
    id: "pluto",
    category: "solar-system",
    aliases: ["134340 Pluto"],
    hue: "#d9b99b",
    stats: [
      { key: "diameter", kind: "km", value: 2_377 },
      { key: "distanceFromSun", kind: "au", value: 39.5 },
      { key: "moons", kind: "count", value: 5 },
      { key: "discovered", kind: "year", value: 1930 },
    ],
  },
  {
    id: "ceres",
    category: "solar-system",
    aliases: ["1 Ceres"],
    hue: "#9ca3af",
    stats: [
      { key: "diameter", kind: "km", value: 939 },
      { key: "distanceFromSun", kind: "au", value: 2.77 },
      { key: "discovered", kind: "year", value: 1801 },
    ],
  },
  {
    id: "asteroidBelt",
    category: "solar-system",
    aliases: [],
    hue: "#a8a29e",
    stats: [{ key: "distanceFromSun", kind: "auRange", min: 2.2, max: 3.2 }],
  },
  {
    id: "kuiperBelt",
    category: "solar-system",
    aliases: [],
    hue: "#93c5fd",
    stats: [{ key: "distanceFromSun", kind: "auRange", min: 30, max: 50 }],
  },
  {
    id: "oortCloud",
    category: "solar-system",
    aliases: [],
    hue: "#c4b5fd",
    stats: [{ key: "distanceFromSun", kind: "auRange", min: 2_000, max: 100_000 }],
  },
  // Stars
  {
    id: "proximaCentauri",
    category: "stars",
    aliases: ["Alpha Centauri C"],
    hue: "#f87171",
    stats: [
      { key: "distance", kind: "lightYears", value: 4.24 },
      { key: "spectralType", kind: "text", value: "M5.5Ve" },
    ],
  },
  {
    id: "alphaCentauriA",
    category: "stars",
    aliases: ["Rigil Kentaurus"],
    hue: "#fde68a",
    stats: [
      { key: "distance", kind: "lightYears", value: 4.37 },
      { key: "spectralType", kind: "text", value: "G2V" },
    ],
  },
  {
    id: "sirius",
    category: "stars",
    aliases: ["Alpha Canis Majoris", "Dog Star"],
    hue: "#bfdbfe",
    stats: [
      { key: "distance", kind: "lightYears", value: 8.6 },
      { key: "spectralType", kind: "text", value: "A1V" },
      { key: "mass", kind: "solarMasses", value: 2.06 },
    ],
  },
  {
    id: "betelgeuse",
    category: "stars",
    aliases: ["Alpha Orionis"],
    hue: "#fb923c",
    stats: [
      { key: "distance", kind: "lightYears", value: 550 },
      { key: "spectralType", kind: "text", value: "M1–M2 Ia–ab" },
    ],
  },
  {
    id: "vega",
    category: "stars",
    aliases: ["Alpha Lyrae"],
    hue: "#dbeafe",
    stats: [
      { key: "distance", kind: "lightYears", value: 25 },
      { key: "spectralType", kind: "text", value: "A0V" },
    ],
  },
  {
    id: "polaris",
    category: "stars",
    aliases: ["North Star", "Alpha Ursae Minoris"],
    hue: "#fef3c7",
    stats: [
      { key: "distance", kind: "lightYears", value: 433 },
      { key: "spectralType", kind: "text", value: "F7Ib" },
    ],
  },
  // Galaxies
  {
    id: "milkyWay",
    category: "galaxies",
    aliases: ["Galaxy"],
    hue: "#c4b5fd",
    stats: [
      { key: "diameter", kind: "lightYears", value: 100_000 },
      { key: "stars", kind: "billionRange", min: 100, max: 400 },
    ],
  },
  {
    id: "andromeda",
    category: "galaxies",
    aliases: ["M31", "NGC 224"],
    hue: "#a5b4fc",
    stats: [{ key: "distance", kind: "lightYears", value: 2_500_000 }],
  },
  {
    id: "triangulum",
    category: "galaxies",
    aliases: ["M33", "NGC 598"],
    hue: "#93c5fd",
    stats: [{ key: "distance", kind: "lightYears", value: 2_700_000 }],
  },
  {
    id: "lmc",
    category: "galaxies",
    aliases: ["LMC"],
    hue: "#f0abfc",
    stats: [{ key: "distance", kind: "lightYears", value: 160_000 }],
  },
  {
    id: "whirlpool",
    category: "galaxies",
    aliases: ["M51", "NGC 5194"],
    hue: "#f9a8d4",
    stats: [{ key: "distance", kind: "lightYears", value: 31_000_000 }],
  },
  {
    id: "sombrero",
    category: "galaxies",
    aliases: ["M104", "NGC 4594"],
    hue: "#fde68a",
    stats: [{ key: "distance", kind: "lightYears", value: 28_000_000 }],
  },
  // Nebulae
  {
    id: "orion",
    category: "nebulae",
    aliases: ["M42", "NGC 1976"],
    hue: "#f472b6",
    stats: [{ key: "distance", kind: "lightYears", value: 1_350 }],
  },
  {
    id: "eagle",
    category: "nebulae",
    aliases: ["M16", "Pillars of Creation"],
    hue: "#fbbf24",
    stats: [{ key: "distance", kind: "lightYears", value: 6_500 }],
  },
  {
    id: "crab",
    category: "nebulae",
    aliases: ["M1", "NGC 1952", "SN 1054"],
    hue: "#fb7185",
    stats: [
      { key: "distance", kind: "lightYears", value: 6_500 },
      { key: "discovered", kind: "year", value: 1731 },
    ],
  },
  {
    id: "carina",
    category: "nebulae",
    aliases: ["NGC 3372", "Cosmic Cliffs"],
    hue: "#fdba74",
    stats: [{ key: "distance", kind: "lightYears", value: 7_600 }],
  },
  {
    id: "helix",
    category: "nebulae",
    aliases: ["NGC 7293"],
    hue: "#67e8f9",
    stats: [{ key: "distance", kind: "lightYears", value: 650 }],
  },
  {
    id: "ring",
    category: "nebulae",
    aliases: ["M57", "NGC 6720"],
    hue: "#5eead4",
    stats: [{ key: "distance", kind: "lightYears", value: 2_500 }],
  },
  // Black holes
  {
    id: "sgrA",
    category: "black-holes",
    aliases: ["Sgr A*", "Sagittarius A star"],
    hue: "#fb923c",
    stats: [
      { key: "mass", kind: "solarMasses", value: 4_000_000 },
      { key: "distance", kind: "lightYears", value: 27_000 },
    ],
  },
  {
    id: "m87",
    category: "black-holes",
    aliases: ["M87 black hole", "Powehi"],
    hue: "#f97316",
    stats: [
      { key: "mass", kind: "solarMasses", value: 6_500_000_000 },
      { key: "distance", kind: "lightYears", value: 55_000_000 },
    ],
  },
  {
    id: "cygnusX1",
    category: "black-holes",
    aliases: ["Cyg X-1"],
    hue: "#60a5fa",
    stats: [
      { key: "mass", kind: "solarMasses", value: 21 },
      { key: "distance", kind: "lightYears", value: 7_200 },
      { key: "discovered", kind: "year", value: 1964 },
    ],
  },
  {
    id: "gaiaBh1",
    category: "black-holes",
    aliases: ["Gaia BH1"],
    hue: "#a78bfa",
    stats: [
      { key: "mass", kind: "solarMasses", value: 9.6 },
      { key: "distance", kind: "lightYears", value: 1_560 },
      { key: "discovered", kind: "year", value: 2022 },
    ],
  },
  {
    id: "gw150914",
    category: "black-holes",
    aliases: ["LIGO", "gravitational waves"],
    hue: "#22d3ee",
    stats: [
      { key: "mass", kind: "solarMasses", value: 62 },
      { key: "distance", kind: "lightYears", value: 1_300_000_000 },
      { key: "discovered", kind: "year", value: 2015 },
    ],
  },
  // Exoplanets
  {
    id: "peg51b",
    category: "exoplanets",
    aliases: ["Dimidium", "51 Peg b"],
    hue: "#fbbf24",
    stats: [
      { key: "distance", kind: "lightYears", value: 50 },
      { key: "orbitalPeriod", kind: "days", value: 4.23 },
      { key: "discovered", kind: "year", value: 1995 },
    ],
  },
  {
    id: "proximaB",
    category: "exoplanets",
    aliases: ["Proxima b"],
    hue: "#f87171",
    stats: [
      { key: "distance", kind: "lightYears", value: 4.24 },
      { key: "mass", kind: "earthMasses", value: 1.07 },
      { key: "orbitalPeriod", kind: "days", value: 11.2 },
      { key: "discovered", kind: "year", value: 2016 },
    ],
  },
  {
    id: "trappist1",
    category: "exoplanets",
    aliases: ["TRAPPIST-1e"],
    hue: "#fb7185",
    stats: [
      { key: "distance", kind: "lightYears", value: 40 },
      { key: "planets", kind: "count", value: 7 },
      { key: "discovered", kind: "year", value: 2017 },
    ],
  },
  {
    id: "k218b",
    category: "exoplanets",
    aliases: ["K2-18b"],
    hue: "#38bdf8",
    stats: [
      { key: "distance", kind: "lightYears", value: 124 },
      { key: "mass", kind: "earthMasses", value: 8.6 },
      { key: "discovered", kind: "year", value: 2015 },
    ],
  },
  {
    id: "hd209458b",
    category: "exoplanets",
    aliases: ["Osiris"],
    hue: "#fcd34d",
    stats: [
      { key: "distance", kind: "lightYears", value: 157 },
      { key: "orbitalPeriod", kind: "days", value: 3.5 },
      { key: "discovered", kind: "year", value: 1999 },
    ],
  },
  {
    id: "kepler186f",
    category: "exoplanets",
    aliases: [],
    hue: "#4ade80",
    stats: [
      { key: "distance", kind: "lightYears", value: 580 },
      { key: "discovered", kind: "year", value: 2014 },
    ],
  },
];

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORY_IDS.some((id) => id === value);
}

export function getCategory(id: CategoryId): UniverseCategory {
  const category = CATEGORIES.find((item) => item.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function getObjectsInCategory(id: CategoryId): UniverseObject[] {
  return UNIVERSE_OBJECTS.filter((object) => object.category === id);
}

export function findUniverseObject(id: string): UniverseObject | undefined {
  return UNIVERSE_OBJECTS.find((object) => object.id === id);
}
