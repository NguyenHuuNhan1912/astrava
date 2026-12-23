import type { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import type { PlanetData } from "~/features/planets/types";

type Formatters = ReturnType<typeof useFormatters>;

export type MetricKey =
  | "diameter"
  | "mass"
  | "distance"
  | "orbitalPeriod"
  | "rotationPeriod"
  | "temperature"
  | "moons"
  | "gravity"
  | "density"
  | "escapeVelocity"
  | "axialTilt";

export interface Metric {
  key: MetricKey;
  /** Raw value plotted on the chart (always positive except temperature). */
  value: (planet: PlanetData) => number;
  /** Full formatted value for tooltips and the data table. */
  format: (planet: PlanetData, f: Formatters) => string;
  /** Short tick label for the value axis. */
  tick: (value: number, f: Formatters) => string;
  /** Whether a logarithmic axis makes sense (strictly positive values). */
  logEligible: boolean;
  /** Shown as a chart. Every metric appears in the data table. */
  charted: boolean;
}

export const METRICS: readonly Metric[] = [
  {
    key: "diameter",
    value: (p) => p.diameterKm,
    format: (p, f) => f.length(p.diameterKm),
    tick: (v, f) => f.length(v),
    logEligible: true,
    charted: true,
  },
  {
    key: "mass",
    value: (p) => p.massE24Kg,
    format: (p, f) => f.mass(p.massE24Kg),
    tick: (v, f) => f.mass(v),
    logEligible: true,
    charted: true,
  },
  {
    key: "distance",
    value: (p) => p.meanDistanceMkm * 1e6,
    format: (p, f) => `${f.length(p.meanDistanceMkm * 1e6)} · ${f.au(p.orbit.semiMajorAxisAu)}`,
    tick: (v, f) => f.length(v),
    logEligible: true,
    charted: true,
  },
  {
    key: "orbitalPeriod",
    value: (p) => p.orbitalPeriodDays,
    format: (p, f) => f.orbitalPeriod(p.orbitalPeriodDays),
    tick: (v, f) => f.days(v),
    logEligible: true,
    charted: true,
  },
  {
    key: "rotationPeriod",
    value: (p) => Math.abs(p.rotationPeriodHours),
    format: (p, f) => f.rotation(p.rotationPeriodHours),
    tick: (v, f) => f.hours(v),
    logEligible: true,
    charted: true,
  },
  {
    key: "temperature",
    value: (p) => p.meanTemperatureC,
    format: (p, f) => f.temperature(p.meanTemperatureC),
    tick: (v, f) => f.temperature(v),
    logEligible: false,
    charted: true,
  },
  {
    key: "moons",
    value: (p) => p.moonCount,
    format: (p, f) => f.number(p.moonCount, 0),
    tick: (v, f) => f.number(v, 0),
    logEligible: false,
    charted: false,
  },
  {
    key: "gravity",
    value: (p) => p.gravityMs2,
    format: (p, f) => f.gravity(p.gravityMs2),
    tick: (v, f) => f.number(v, 1),
    logEligible: true,
    charted: false,
  },
  {
    key: "density",
    value: (p) => p.densityKgM3,
    format: (p, f) => f.density(p.densityKgM3),
    tick: (v, f) => f.number(v, 0),
    logEligible: true,
    charted: false,
  },
  {
    key: "escapeVelocity",
    value: (p) => p.escapeVelocityKms,
    format: (p, f) => f.speed(p.escapeVelocityKms),
    tick: (v, f) => f.number(v, 1),
    logEligible: true,
    charted: false,
  },
  {
    key: "axialTilt",
    value: (p) => p.obliquityDeg,
    format: (p, f) => f.degrees(p.obliquityDeg),
    tick: (v, f) => f.degrees(v),
    logEligible: false,
    charted: false,
  },
];
