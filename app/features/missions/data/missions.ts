import type { BodyId } from "~/features/planets/types";

export const AGENCY_IDS = ["nasa", "esa", "csa", "asi", "jaxa", "isro", "ussr"] as const;
export type AgencyId = (typeof AGENCY_IDS)[number];

export const MISSION_IDS = [
  "sputnik1",
  "vostok1",
  "apollo11",
  "voyager2",
  "voyager1",
  "hubble",
  "cassini",
  "newHorizons",
  "juno",
  "parker",
  "perseverance",
  "jwst",
  "artemis",
  "chandrayaan3",
] as const;
export type MissionId = (typeof MISSION_IDS)[number];

export type MissionStatus = "active" | "completed";

export type MissionDestination =
  | "earthOrbit"
  | "moon"
  | "mars"
  | "jupiter"
  | "saturn"
  | "sun"
  | "outerPlanets"
  | "plutoKuiperBelt"
  | "sunEarthL2";

export interface MissionData {
  id: MissionId;
  agencies: readonly AgencyId[];
  /** ISO date (UTC) of launch. */
  launchDate: string;
  /** ISO date the mission ended, when it has. */
  endDate?: string;
  status: MissionStatus;
  /** Date the curated status was last verified. Not live data. */
  statusAsOf: string;
  destination: MissionDestination;
  /** Body that can be explored in this app, if any. */
  relatedBody?: BodyId;
  hasNote?: boolean;
  accent: string;
}

/**
 * Curated mission records (NASA, ESA, ISRO and JAXA mission pages).
 * Statuses describe `statusAsOf` and must not be presented as live telemetry.
 */
export const MISSIONS: readonly MissionData[] = [
  {
    id: "sputnik1",
    agencies: ["ussr"],
    launchDate: "1957-10-04",
    endDate: "1958-01-04",
    status: "completed",
    statusAsOf: "2025-06-30",
    destination: "earthOrbit",
    relatedBody: "earth",
    accent: "#94A3B8",
  },
  {
    id: "vostok1",
    agencies: ["ussr"],
    launchDate: "1961-04-12",
    endDate: "1961-04-12",
    status: "completed",
    statusAsOf: "2025-06-30",
    destination: "earthOrbit",
    relatedBody: "earth",
    accent: "#F87171",
  },
  {
    id: "apollo11",
    agencies: ["nasa"],
    launchDate: "1969-07-16",
    endDate: "1969-07-24",
    status: "completed",
    statusAsOf: "2025-06-30",
    destination: "moon",
    relatedBody: "earth",
    accent: "#E5E7EB",
  },
  {
    id: "voyager2",
    agencies: ["nasa"],
    launchDate: "1977-08-20",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "outerPlanets",
    relatedBody: "neptune",
    accent: "#60A5FA",
  },
  {
    id: "voyager1",
    agencies: ["nasa"],
    launchDate: "1977-09-05",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "outerPlanets",
    relatedBody: "saturn",
    accent: "#818CF8",
  },
  {
    id: "hubble",
    agencies: ["nasa", "esa"],
    launchDate: "1990-04-24",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "earthOrbit",
    accent: "#A78BFA",
  },
  {
    id: "cassini",
    agencies: ["nasa", "esa", "asi"],
    launchDate: "1997-10-15",
    endDate: "2017-09-15",
    status: "completed",
    statusAsOf: "2025-06-30",
    destination: "saturn",
    relatedBody: "saturn",
    accent: "#E8D3A2",
  },
  {
    id: "newHorizons",
    agencies: ["nasa"],
    launchDate: "2006-01-19",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "plutoKuiperBelt",
    accent: "#C4B5FD",
  },
  {
    id: "juno",
    agencies: ["nasa"],
    launchDate: "2011-08-05",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "jupiter",
    relatedBody: "jupiter",
    accent: "#D9A066",
  },
  {
    id: "parker",
    agencies: ["nasa"],
    launchDate: "2018-08-12",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "sun",
    relatedBody: "sun",
    accent: "#FDB813",
  },
  {
    id: "perseverance",
    agencies: ["nasa"],
    launchDate: "2020-07-30",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "mars",
    relatedBody: "mars",
    accent: "#E0683F",
  },
  {
    id: "jwst",
    agencies: ["nasa", "esa", "csa"],
    launchDate: "2021-12-25",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "sunEarthL2",
    accent: "#F5C451",
  },
  {
    id: "artemis",
    agencies: ["nasa", "esa", "jaxa", "csa"],
    launchDate: "2022-11-16",
    status: "active",
    statusAsOf: "2025-06-30",
    destination: "moon",
    relatedBody: "earth",
    hasNote: true,
    accent: "#22D3EE",
  },
  {
    id: "chandrayaan3",
    agencies: ["isro"],
    launchDate: "2023-07-14",
    endDate: "2023-09-03",
    status: "completed",
    statusAsOf: "2025-06-30",
    destination: "moon",
    relatedBody: "earth",
    accent: "#FB923C",
  },
];

export function getMission(id: MissionId): MissionData | undefined {
  return MISSIONS.find((mission) => mission.id === id);
}

export function isMissionId(value: string): value is MissionId {
  return MISSION_IDS.some((id) => id === value);
}

/** Missions related to a body, for detail pages. */
export const MISSIONS_BY_BODY: Partial<Record<BodyId, readonly MissionId[]>> = {
  sun: ["parker"],
  earth: ["sputnik1", "vostok1", "apollo11", "artemis", "chandrayaan3"],
  mars: ["perseverance"],
  jupiter: ["juno", "voyager1", "voyager2"],
  saturn: ["cassini", "voyager1", "voyager2"],
  uranus: ["voyager2"],
  neptune: ["voyager2"],
};
