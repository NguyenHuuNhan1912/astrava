export type FactId =
  | "venusDay"
  | "sunMass"
  | "sunlightTravel"
  | "olympusMons"
  | "greatRedSpot"
  | "saturnDensity"
  | "uranusTilt"
  | "neptuneWinds"
  | "moonDrift"
  | "venusHottest"
  | "lightYear"
  | "proxima"
  | "milkyWayStars"
  | "universeAge"
  | "voyagerDistance"
  | "neutronStar"
  | "footprints"
  | "issSpeed"
  | "exoplanetCount"
  | "firstBlackHoleImage"
  | "earthName"
  | "retrogradeRotation"
  | "jupiterMass"
  | "plutoSize";

export interface FactSource {
  name: string;
  url: string;
}

const NASA_SCIENCE = "NASA Science";

/** Each fact's text lives in facts.json; its source is recorded here. */
export const FACTS: readonly { id: FactId; source: FactSource }[] = [
  { id: "venusDay", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/venus/" } },
  { id: "sunMass", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/sun/" } },
  { id: "sunlightTravel", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/sun/" } },
  { id: "olympusMons", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/mars/" } },
  { id: "greatRedSpot", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/jupiter/" } },
  { id: "saturnDensity", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/saturn/" } },
  { id: "uranusTilt", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/uranus/" } },
  { id: "neptuneWinds", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/neptune/" } },
  { id: "moonDrift", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/moon/" } },
  { id: "venusHottest", source: { name: "NASA Planetary Fact Sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" } },
  { id: "lightYear", source: { name: "NASA", url: "https://science.nasa.gov/universe/" } },
  { id: "proxima", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/exoplanets/" } },
  { id: "milkyWayStars", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/universe/" } },
  { id: "universeAge", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/universe/" } },
  { id: "voyagerDistance", source: { name: "NASA JPL", url: "https://science.nasa.gov/mission/voyager/" } },
  { id: "neutronStar", source: { name: "NASA Imagine the Universe", url: "https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html" } },
  { id: "footprints", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/moon/" } },
  { id: "issSpeed", source: { name: "NASA", url: "https://www.nasa.gov/international-space-station/" } },
  { id: "exoplanetCount", source: { name: "NASA Exoplanet Archive", url: "https://exoplanetarchive.ipac.caltech.edu/" } },
  { id: "firstBlackHoleImage", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/universe/black-holes/" } },
  { id: "earthName", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/earth/" } },
  { id: "retrogradeRotation", source: { name: "NASA Planetary Fact Sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" } },
  { id: "jupiterMass", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/jupiter/" } },
  { id: "plutoSize", source: { name: NASA_SCIENCE, url: "https://science.nasa.gov/dwarf-planets/pluto/" } },
];
