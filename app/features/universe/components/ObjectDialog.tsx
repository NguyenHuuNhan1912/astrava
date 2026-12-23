import { useTranslation } from "react-i18next";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";

import { getCategory, type UniverseObject } from "../data/universe";
import { ObjectOrb } from "./ObjectOrb";

interface ObjectDialogProps {
  object: UniverseObject | undefined;
  onClose: () => void;
}

export function ObjectDialog({ object, onClose }: ObjectDialogProps) {
  const { t } = useTranslation("universe");
  const f = useFormatters();

  return (
    <Dialog open={object !== undefined} onOpenChange={(open) => !open && onClose()}>
      {object && (
        <DialogContent className="max-w-xl gap-6">
          <DialogHeader className="flex-row items-center gap-4">
            <ObjectOrb hue={object.hue} category={object.category} className="size-16" />
            <div className="flex flex-col gap-1">
              <span className="label-caps" style={{ color: getCategory(object.category).accent }}>
                {t(`categories.${getCategory(object.category).key}.name`)}
              </span>
              <DialogTitle className="font-display text-2xl font-semibold text-white">
                {t(`objects.${object.id}.name`)}
              </DialogTitle>
              <span className="text-sm text-muted-foreground">{t(`objects.${object.id}.kind`)}</span>
            </div>
          </DialogHeader>
          <DialogDescription className="text-sm leading-relaxed text-foreground/80">
            {t(`objects.${object.id}.description`)}
          </DialogDescription>
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-white/[0.06] sm:grid-cols-2">
            {object.stats.map((stat) => (
              <div key={stat.key} className="bg-space-900/90 px-4 py-3">
                <dt className="label-caps text-[10px]!">{t(`stats.${stat.key}`)}</dt>
                <dd className="mt-1 text-sm font-medium text-white tabular-nums">{f.universeStat(stat)}</dd>
              </div>
            ))}
          </dl>
          {object.aliases.length > 0 && (
            <p className="text-xs text-muted-foreground">{object.aliases.join(" · ")}</p>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
