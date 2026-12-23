import { useTranslation } from "react-i18next";

import { useModifierKeyLabel } from "~/components/navigation/SearchButton";
import { Kbd } from "~/components/ui/kbd";

export function ShortcutList() {
  const { t } = useTranslation();
  const modifier = useModifierKeyLabel();
  const rows: { keys: string[]; label: string }[] = [
    { keys: [modifier, "K"], label: t("shortcuts.search") },
    { keys: ["Esc"], label: t("shortcuts.close") },
    { keys: ["R"], label: t("shortcuts.reset") },
    { keys: ["Space"], label: t("shortcuts.pause") },
    { keys: ["+", "−"], label: t("shortcuts.zoom") },
    { keys: ["0", "–", "8"], label: t("shortcuts.selectBody") },
    { keys: ["L"], label: t("shortcuts.labels") },
    { keys: ["O"], label: t("shortcuts.orbits") },
    { keys: ["F"], label: t("shortcuts.fullscreen") },
    { keys: ["←", "→"], label: t("shortcuts.prevNext") },
    { keys: ["?"], label: t("shortcuts.help") },
  ];
  return (
    <dl className="grid gap-1">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-4 rounded-lg px-2 py-1.5 even:bg-white/[0.02]">
          <dt className="text-sm text-foreground/85">{row.label}</dt>
          <dd className="flex shrink-0 items-center gap-1">
            {row.keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
