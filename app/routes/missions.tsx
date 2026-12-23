import { FilterXIcon } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { PageHeader } from "~/components/common/PageHeader";
import { PageShell } from "~/components/common/PageShell";
import { Button } from "~/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { i18n } from "~/features/internationalization/i18n";
import { MissionDialog } from "~/features/missions/components/MissionDialog";
import { MissionTimelineItem } from "~/features/missions/components/MissionTimelineItem";
import { AGENCY_IDS, type AgencyId, getMission, isMissionId, MISSIONS, type MissionStatus } from "~/features/missions/data/missions";

export async function clientLoader() {
  await i18n.loadNamespaces(["missions", "planets"]);
  return null;
}

type StatusFilter = MissionStatus | "all";

function parseStatus(value: string | null): StatusFilter {
  return value === "active" || value === "completed" ? value : "all";
}

function parseAgency(value: string | null): AgencyId | "all" {
  return AGENCY_IDS.find((id) => id === value) ?? "all";
}

/** Agencies that actually appear in the curated list, in canonical order. */
const AGENCIES_IN_USE = AGENCY_IDS.filter((agency) => MISSIONS.some((mission) => mission.agencies.includes(agency)));
const SORTED_MISSIONS = [...MISSIONS].sort((a, b) => a.launchDate.localeCompare(b.launchDate));

export default function Missions() {
  const { t } = useTranslation(["missions", "common"]);
  const [searchParams, setSearchParams] = useSearchParams();
  const status = parseStatus(searchParams.get("status"));
  const agency = parseAgency(searchParams.get("agency"));
  const missionParam = searchParams.get("mission");
  const openMission = missionParam && isMissionId(missionParam) ? getMission(missionParam) : undefined;

  const setParam = (key: string, value: string | null, replace = true) => {
    setSearchParams(
      (params) => {
        if (value === null || value === "all") params.delete(key);
        else params.set(key, value);
        return params;
      },
      { replace, preventScrollReset: true },
    );
  };

  const filtered = useMemo(
    () =>
      SORTED_MISSIONS.filter(
        (mission) =>
          (status === "all" || mission.status === status) && (agency === "all" || mission.agencies.includes(agency)),
      ),
    [status, agency],
  );
  const filtering = status !== "all" || agency !== "all";

  return (
    <PageShell>
      <title>{`${t("page.title")} · ${t("common:brand.name")}`}</title>
      <PageHeader eyebrow={t("page.eyebrow")} title={t("page.title")} intro={t("page.intro")} />

      <section className="glass z-20 lg:sticky lg:top-20 mb-12 flex flex-col gap-4 rounded-3xl p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="label-caps" id="status-filter">
              {t("filters.status")}
            </span>
            <ToggleGroup
              type="single"
              value={status}
              onValueChange={(value) => value && setParam("status", value)}
              aria-labelledby="status-filter"
              className="rounded-2xl sm:rounded-full"
            >
              <ToggleGroupItem value="all">{t("filters.all")}</ToggleGroupItem>
              <ToggleGroupItem value="active">{t("status.active")}</ToggleGroupItem>
              <ToggleGroupItem value="completed">{t("status.completed")}</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="label-caps" id="agency-filter">
              {t("filters.agency")}
            </span>
            <ToggleGroup
              type="single"
              value={agency}
              onValueChange={(value) => value && setParam("agency", value)}
              aria-labelledby="agency-filter"
              className="rounded-2xl sm:rounded-full"
            >
              <ToggleGroupItem value="all">{t("filters.allAgencies")}</ToggleGroupItem>
              {AGENCIES_IN_USE.map((id) => (
                <ToggleGroupItem key={id} value={id} title={t(`agencies.${id}.name`)}>
                  {t(`agencies.${id}.short`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
            {t("filters.results", { count: filtered.length })}
          </span>
          {filtering && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setSearchParams(
                  (params) => {
                    params.delete("status");
                    params.delete("agency");
                    return params;
                  },
                  { replace: true, preventScrollReset: true },
                )
              }
            >
              <FilterXIcon />
              {t("common:actions.clearFilters")}
            </Button>
          )}
        </div>
      </section>

      {filtered.length === 0 ? (
        <p className="rounded-2xl bg-white/[0.03] p-8 text-center text-sm text-muted-foreground ring-1 ring-white/[0.06]">
          {t("filters.empty")}
        </p>
      ) : (
        <ol className="relative flex flex-col gap-8">
          <span aria-hidden className="absolute top-2 bottom-2 left-[16px] w-px bg-gradient-to-b from-transparent via-white/15 to-transparent md:left-1/2" />
          {filtered.map((mission, index) => (
            <MissionTimelineItem
              key={mission.id}
              mission={mission}
              side={index % 2 === 0 ? "right" : "left"}
              onOpen={() => setParam("mission", mission.id, false)}
            />
          ))}
        </ol>
      )}

      <MissionDialog mission={openMission} onClose={() => setParam("mission", null)} />
    </PageShell>
  );
}
