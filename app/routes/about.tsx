import { DatabaseIcon, ExternalLinkIcon, ImageIcon, KeyboardIcon, RulerIcon, WrenchIcon } from "lucide-react";
import type * as React from "react";
import { useTranslation } from "react-i18next";

import { PageHeader } from "~/components/common/PageHeader";
import { PageShell } from "~/components/common/PageShell";
import { Reveal } from "~/components/common/Reveal";
import { ShortcutList } from "~/components/layout/ShortcutList";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { DATA_SNAPSHOT_DATE } from "~/features/planets/data/planets";

const SOURCES = [
  { key: "factSheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" },
  { key: "jpl", url: "https://ssd.jpl.nasa.gov/planets/approx_pos.html" },
  { key: "science", url: "https://science.nasa.gov/" },
  { key: "exoplanetArchive", url: "https://exoplanetarchive.ipac.caltech.edu/" },
] as const;

const CREDIT_LINKS = [
  { label: "Solar System Scope", url: "https://www.solarsystemscope.com/textures/" },
  { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  { label: "NASA Image and Video Library", url: "https://images.nasa.gov/" },
] as const;

/** Product names: proper nouns, intentionally not translated. */
const TECH = [
  "React 19",
  "React Router",
  "TypeScript",
  "Vite",
  "Three.js",
  "React Three Fiber",
  "drei",
  "postprocessing",
  "GLSL",
  "GSAP",
  "Framer Motion",
  "Zustand",
  "i18next",
  "Tailwind CSS",
  "Radix UI",
  "Recharts",
  "date-fns",
] as const;

function AboutCard({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Reveal className={className}>
      <section className="flex h-full flex-col gap-4 rounded-3xl bg-white/[0.03] p-6 ring-1 ring-white/[0.07] sm:p-8">
        <h2 className="flex items-center gap-3 font-display text-xl font-semibold text-white">
          <span className="grid size-9 place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
            <Icon className="size-4 text-stellar" />
          </span>
          {title}
        </h2>
        {children}
      </section>
    </Reveal>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-sm text-foreground/85 underline decoration-white/20 underline-offset-4 transition hover:text-white hover:decoration-stellar"
    >
      {children}
      <ExternalLinkIcon className="size-3 shrink-0" aria-hidden />
    </a>
  );
}

export default function About() {
  const { t } = useTranslation();
  const f = useFormatters();

  return (
    <PageShell>
      <title>{`${t("nav.about")} · ${t("brand.name")}`}</title>
      <PageHeader eyebrow={t("about.eyebrow")} title={t("about.title")} intro={t("about.intro")} />

      <div className="grid gap-4 lg:grid-cols-2">
        <AboutCard icon={RulerIcon} title={t("about.scaleTitle")} className="lg:col-span-2">
          <p className="max-w-3xl text-sm leading-relaxed text-foreground/75 sm:text-base">{t("about.scaleBody")}</p>
        </AboutCard>

        <AboutCard icon={DatabaseIcon} title={t("about.dataTitle")}>
          <p className="text-sm leading-relaxed text-foreground/75">
            {t("about.dataBody", { date: f.monthYear(DATA_SNAPSHOT_DATE) })}
          </p>
          <ul className="flex flex-col gap-2">
            {SOURCES.map((source) => (
              <li key={source.key}>
                <ExternalLink href={source.url}>{t(`about.sources.${source.key}`)}</ExternalLink>
              </li>
            ))}
          </ul>
          <p className="mt-auto text-xs text-muted-foreground">
            {t("about.snapshot", { date: f.date(DATA_SNAPSHOT_DATE) })}
          </p>
        </AboutCard>

        <AboutCard icon={ImageIcon} title={t("about.creditsTitle")}>
          <p className="text-sm leading-relaxed text-foreground/75">{t("about.texturesCredit")}</p>
          <p className="text-sm leading-relaxed text-foreground/75">{t("about.imagesCredit")}</p>
          <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-2">
            {CREDIT_LINKS.map((link) => (
              <li key={link.url}>
                <ExternalLink href={link.url}>{link.label}</ExternalLink>
              </li>
            ))}
          </ul>
        </AboutCard>

        <AboutCard icon={WrenchIcon} title={t("about.techTitle")}>
          <ul className="flex flex-wrap gap-2">
            {TECH.map((name) => (
              <li key={name} className="rounded-full bg-white/[0.05] px-3 py-1 text-xs text-foreground/80 ring-1 ring-white/[0.08]">
                {name}
              </li>
            ))}
          </ul>
        </AboutCard>

        <AboutCard icon={KeyboardIcon} title={t("about.shortcutsTitle")}>
          <ShortcutList />
        </AboutCard>
      </div>
    </PageShell>
  );
}
