import { Dialog as DialogPrimitive } from "radix-ui";
import { Box, CornerDownLeftIcon, SearchIcon } from "lucide-react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { Kbd } from "~/components/ui/kbd";
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import { useExplorerStore } from "~/stores/explorer-store";
import { useUiStore } from "~/stores/ui-store";

import {
  GROUP_ORDER,
  type SearchEntry,
  searchEntries,
  useSearchIndex,
} from "../hooks/use-search-index";

export function SearchDialog() {
  const { t } = useTranslation();
  const open = useUiStore((state) => state.searchOpen);
  const setOpen = useUiStore((state) => state.setSearchOpen);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-space-950/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          className="glass fixed top-[12vh] left-1/2 z-50 flex max-h-[76dvh] w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-4 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
          aria-describedby={undefined}
        >
          <DialogPrimitive.Title className="sr-only">{t("search.title")}</DialogPrimitive.Title>
          <Suspense fallback={<SearchSkeleton />}>
            <SearchPanel onClose={() => setOpen(false)} />
          </Suspense>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function SearchSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-4">
      <Skeleton className="h-10 w-full rounded-xl" />
      {[0, 1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const index = useSearchIndex();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchEntries(index, query), [index, query]);
  const grouped = useMemo(() => {
    const groups = new Map<SearchEntry["group"], SearchEntry[]>();
    for (const entry of results) {
      const list = groups.get(entry.group) ?? [];
      list.push(entry);
      groups.set(entry.group, list);
    }
    return GROUP_ORDER.filter((group) => groups.has(group)).map((group) => ({
      group,
      entries: groups.get(group) ?? [],
    }));
  }, [results]);
  const flat = useMemo(() => grouped.flatMap((group) => group.entries), [grouped]);

  useEffect(() => setActiveIndex(0), [query]);
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const choose = (entry: SearchEntry) => {
    onClose();
    if (entry.action.type === "focus") {
      useExplorerStore.getState().select(entry.action.id);
      navigate("/");
    } else {
      navigate(entry.action.to);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, flat.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      const entry = flat[activeIndex];
      if (entry) {
        event.preventDefault();
        choose(entry);
      }
    }
  };

  let runningIndex = -1;
  return (
    <>
      <div className="flex items-center gap-3 border-b border-white/[0.07] px-4">
        <SearchIcon className="size-4.5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t("search.placeholder")}
          aria-label={t("search.placeholder")}
          role="combobox"
          aria-expanded
          aria-controls="search-results"
          aria-activedescendant={flat[activeIndex] ? `search-${flat[activeIndex].key}` : undefined}
          className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/70"
        />
        <Kbd>Esc</Kbd>
      </div>
      <div ref={listRef} id="search-results" role="listbox" className="flex-1 overflow-y-auto p-2 scrollbar-thin">
        {flat.length === 0 && (
          <div className="px-4 py-10 text-center">
            <p className="text-sm">{t("search.noResults", { query })}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t("search.hint")}</p>
          </div>
        )}
        {grouped.map(({ group, entries }) => (
          <div key={group} role="group" aria-label={t(`search.groups.${group}`)} className="mb-1">
            <div className="label-caps px-3 pt-3 pb-1.5">{t(`search.groups.${group}`)}</div>
            {entries.map((entry) => {
              runningIndex += 1;
              const index = runningIndex;
              const active = index === activeIndex;
              return (
                <button
                  key={entry.key}
                  id={`search-${entry.key}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-index={index}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => choose(entry)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                    active ? "bg-white/[0.08]" : "hover:bg-white/[0.04]",
                  )}
                >
                  <span
                    className="size-7 shrink-0 rounded-full"
                    style={{
                      background: `radial-gradient(circle at 35% 30%, ${entry.color}, ${entry.color}55 60%, transparent 72%)`,
                    }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{entry.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{entry.subtitle}</span>
                  </span>
                  {entry.has3d && (
                    <span className="flex items-center gap-1 rounded-full bg-stellar/10 px-2 py-0.5 text-[10px] font-medium text-stellar ring-1 ring-stellar/25">
                      <Box className="size-3" aria-hidden />
                      {t("search.available3d")}
                    </span>
                  )}
                  {active && <CornerDownLeftIcon className="size-3.5 text-muted-foreground" aria-hidden />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="hidden items-center gap-4 border-t border-white/[0.07] px-4 py-2.5 text-[11px] text-muted-foreground sm:flex">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          {t("search.navigate")}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd>
          {t("search.select")}
        </span>
      </div>
    </>
  );
}
