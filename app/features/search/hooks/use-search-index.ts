import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { MISSIONS } from "~/features/missions/data/missions";
import { MOONS } from "~/features/planets/data/moons";
import { getBodyColor, PLANETS } from "~/features/planets/data/planets";
import type { BodyId, SceneObjectId } from "~/features/planets/types";
import { CATEGORIES, UNIVERSE_OBJECTS, type CategoryId } from "~/features/universe/data/universe";

export type SearchGroup =
  | "bodies"
  | "moons"
  | "smallBodies"
  | "stars"
  | "galaxies"
  | "nebulae"
  | "blackHoles"
  | "exoplanets"
  | "missions"
  | "categories";

export type SearchAction =
  | { type: "focus"; id: SceneObjectId }
  | { type: "navigate"; to: string };

export interface SearchEntry {
  key: string;
  group: SearchGroup;
  name: string;
  subtitle: string;
  color: string;
  has3d: boolean;
  action: SearchAction;
  /** Lower-cased, accent-stripped strings matched against the query. */
  haystack: string[];
}

export const GROUP_ORDER: readonly SearchGroup[] = [
  "bodies",
  "moons",
  "smallBodies",
  "stars",
  "galaxies",
  "nebulae",
  "blackHoles",
  "exoplanets",
  "missions",
  "categories",
];

const CATEGORY_GROUP: Record<CategoryId, SearchGroup> = {
  "solar-system": "smallBodies",
  stars: "stars",
  galaxies: "galaxies",
  nebulae: "nebulae",
  "black-holes": "blackHoles",
  exoplanets: "exoplanets",
};

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .trim();
}

export function useSearchIndex(): SearchEntry[] {
  const { t, i18n } = useTranslation(["planets", "universe", "missions", "common"]);
  const language = i18n.resolvedLanguage;

  return useMemo(() => {
    const en = i18n.getFixedT("en", ["planets", "universe", "missions"]);
    const haystack = (...values: string[]) => [...new Set(values.map(normalizeSearchText))];
    const entries: SearchEntry[] = [];

    const bodyIds: BodyId[] = ["sun", ...PLANETS.map((planet) => planet.id)];
    for (const id of bodyIds) {
      const name = t(`planets:bodies.${id}.name`);
      const classification = id === "sun" ? "star" : PLANETS.find((p) => p.id === id)?.classification ?? "terrestrial";
      entries.push({
        key: `body-${id}`,
        group: "bodies",
        name,
        subtitle: t(`planets:classification.${classification}`),
        color: getBodyColor(id),
        has3d: true,
        action: { type: "focus", id },
        haystack: haystack(name, en(`planets:bodies.${id}.name`), id),
      });
    }

    for (const moon of MOONS) {
      const name = t(`planets:moons.${moon.id}.name`);
      const parentName = t(`planets:bodies.${moon.parent}.name`);
      entries.push({
        key: `moon-${moon.id}`,
        group: "moons",
        name,
        subtitle: t("planets:panel.moonOf", { planet: parentName }),
        color: moon.appearance.color,
        has3d: moon.shownIn3d,
        action: moon.shownIn3d
          ? { type: "focus", id: moon.id }
          : { type: "navigate", to: `/solar-system/${moon.parent}#moons` },
        haystack: haystack(name, en(`planets:moons.${moon.id}.name`)),
      });
    }

    for (const object of UNIVERSE_OBJECTS) {
      const name = t(`universe:objects.${object.id}.name`);
      entries.push({
        key: `object-${object.id}`,
        group: CATEGORY_GROUP[object.category],
        name,
        subtitle: t(`universe:objects.${object.id}.kind`),
        color: object.hue,
        has3d: false,
        action: { type: "navigate", to: `/universe/${object.category}?object=${object.id}` },
        haystack: haystack(name, en(`universe:objects.${object.id}.name`), ...object.aliases),
      });
    }

    for (const mission of MISSIONS) {
      const name = t(`missions:items.${mission.id}.name`);
      entries.push({
        key: `mission-${mission.id}`,
        group: "missions",
        name,
        subtitle: mission.agencies.map((agency) => t(`missions:agencies.${agency}.short`)).join(" · "),
        color: mission.accent,
        has3d: false,
        action: { type: "navigate", to: `/missions?mission=${mission.id}` },
        haystack: haystack(name, en(`missions:items.${mission.id}.name`)),
      });
    }

    for (const category of CATEGORIES) {
      const name = t(`universe:categories.${category.key}.name`);
      entries.push({
        key: `category-${category.id}`,
        group: "categories",
        name,
        subtitle: t(`universe:categories.${category.key}.tagline`),
        color: category.accent,
        has3d: false,
        action: { type: "navigate", to: `/universe/${category.id}` },
        haystack: haystack(name, en(`universe:categories.${category.key}.name`)),
      });
    }
    return entries;
    // `language` triggers a rebuild when translations change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, i18n, language]);
}

export function searchEntries(entries: SearchEntry[], query: string, limit = 24): SearchEntry[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) {
    return entries.filter((entry) => entry.group === "bodies" || entry.group === "categories");
  }
  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of entries) {
    let best = 0;
    for (const candidate of entry.haystack) {
      if (candidate === normalized) best = Math.max(best, 100);
      else if (candidate.startsWith(normalized)) best = Math.max(best, 80);
      else if (candidate.split(/[\s\-()]+/).some((word) => word.startsWith(normalized))) best = Math.max(best, 60);
      else if (candidate.includes(normalized)) best = Math.max(best, 40);
    }
    if (best > 0) scored.push({ entry, score: best + (entry.has3d ? 5 : 0) });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .slice(0, limit)
    .map((item) => item.entry);
}
