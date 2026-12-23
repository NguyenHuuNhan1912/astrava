import { SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Kbd } from "~/components/ui/kbd";
import { cn } from "~/lib/utils";
import { useUiStore } from "~/stores/ui-store";

export function useModifierKeyLabel(): string {
  if (typeof navigator === "undefined") return "Ctrl";
  return /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
}

export function SearchButton({ className }: { className?: string }) {
  const { t } = useTranslation();
  const open = useUiStore((state) => state.setSearchOpen);
  const modifier = useModifierKeyLabel();
  return (
    <button
      type="button"
      onClick={() => open(true)}
      aria-label={t("search.title")}
      className={cn(
        "group flex h-8 items-center gap-2 rounded-full bg-white/[0.05] pr-1.5 pl-3 text-xs text-muted-foreground ring-1 ring-white/10 transition hover:bg-white/[0.09] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring outline-none",
        className,
      )}
    >
      <SearchIcon className="size-3.5" aria-hidden />
      <span className="hidden lg:inline">{t("search.shortcut")}</span>
      <span className="hidden items-center gap-0.5 sm:flex">
        <Kbd>{modifier}</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  );
}
