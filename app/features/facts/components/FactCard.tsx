import { AnimatePresence, motion } from "framer-motion";
import { ExternalLinkIcon, LightbulbIcon, ShuffleIcon } from "lucide-react";
import { Suspense, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { cn, pickRandom } from "~/lib/utils";

import { FACTS } from "../data/facts";

export function FactCard({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-3xl bg-gradient-to-br from-cosmic/15 via-space-900/80 to-electric/10 p-6 ring-1 ring-white/[0.08] sm:p-8",
        className,
      )}
    >
      <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-nebula/15 blur-3xl" aria-hidden />
      <Suspense fallback={<FactSkeleton />}>
        <FactContent />
      </Suspense>
    </section>
  );
}

function FactSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-7 w-3/4" />
      <Skeleton className="h-7 w-2/3" />
    </div>
  );
}

function FactContent() {
  const { t } = useTranslation("facts");
  const [fact, setFact] = useState(() => pickRandom(FACTS) ?? FACTS[0]);
  const index = FACTS.indexOf(fact);

  return (
    <div className="relative flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <p className="label-caps flex items-center gap-2 text-amber-200!">
          <LightbulbIcon className="size-3.5" aria-hidden />
          {t("eyebrow")}
        </p>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {t("position", { index: index + 1, total: FACTS.length })}
        </span>
      </div>
      <h2 className="sr-only">{t("title")}</h2>
      <div className="min-h-[6.5rem]" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={fact.id}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.35 }}
            className="font-display text-xl leading-snug text-white sm:text-2xl"
          >
            {t(`items.${fact.id}`)}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href={fact.source.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
        >
          {t("source", { source: fact.source.name })}
          <ExternalLinkIcon className="size-3" aria-hidden />
        </a>
        <Button variant="secondary" size="sm" onClick={() => setFact((current) => pickRandom(FACTS, current) ?? current)}>
          <ShuffleIcon />
          {t("another")}
        </Button>
      </div>
    </div>
  );
}
