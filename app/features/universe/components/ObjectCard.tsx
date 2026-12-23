import { useTranslation } from "react-i18next";

import { useFormatters } from "~/features/internationalization/hooks/use-formatters";

import type { UniverseObject } from "../data/universe";
import { ObjectOrb } from "./ObjectOrb";

export function ObjectCard({ object, onOpen }: { object: UniverseObject; onOpen: () => void }) {
  const { t } = useTranslation("universe");
  const f = useFormatters();
  const lead = object.stats[0];

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col gap-4 rounded-2xl bg-white/[0.03] p-5 text-left ring-1 ring-white/[0.07] transition duration-300 outline-none hover:-translate-y-0.5 hover:bg-white/[0.05] hover:ring-white/15 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center gap-4">
        <ObjectOrb hue={object.hue} category={object.category} className="size-12 transition duration-500 group-hover:scale-110" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-display text-lg font-medium text-white">{t(`objects.${object.id}.name`)}</span>
          <span className="truncate text-xs text-muted-foreground">{t(`objects.${object.id}.kind`)}</span>
        </div>
      </div>
      <p className="line-clamp-3 text-sm leading-relaxed text-foreground/70">{t(`objects.${object.id}.description`)}</p>
      {lead && (
        <dl className="mt-auto border-t border-white/[0.06] pt-3 text-xs">
          <dt className="text-muted-foreground">{t(`stats.${lead.key}`)}</dt>
          <dd className="mt-0.5 font-medium text-foreground/90 tabular-nums">{f.universeStat(lead)}</dd>
        </dl>
      )}
    </button>
  );
}
