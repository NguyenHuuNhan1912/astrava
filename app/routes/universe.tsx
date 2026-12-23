import { useTranslation } from "react-i18next";

import { PageHeader } from "~/components/common/PageHeader";
import { PageShell } from "~/components/common/PageShell";
import { Reveal } from "~/components/common/Reveal";
import { FactCard } from "~/features/facts/components/FactCard";
import { i18n } from "~/features/internationalization/i18n";
import { CategoryCard } from "~/features/universe/components/CategoryCard";
import { CATEGORIES } from "~/features/universe/data/universe";

export async function clientLoader() {
  await i18n.loadNamespaces(["universe", "facts"]);
  return null;
}

/** Bento rhythm: two wide cards, a row of three, then a full-width banner. */
function bentoSpan(index: number): string {
  if (index < 2) return "md:col-span-3";
  if (index === CATEGORIES.length - 1) return "md:col-span-6";
  return "md:col-span-2";
}

export default function Universe() {
  const { t } = useTranslation(["universe", "common"]);
  return (
    <PageShell>
      <title>{`${t("page.title")} · ${t("common:brand.name")}`}</title>
      <PageHeader eyebrow={t("page.eyebrow")} title={t("page.title")} intro={t("page.intro")} />
      <div className="grid gap-4 md:grid-cols-6">
        {CATEGORIES.map((category, index) => (
          <Reveal
            key={category.id}
            delay={(index % 3) * 0.06}
            className={bentoSpan(index)}
          >
            <CategoryCard category={category} className="h-full" />
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-16">
        <FactCard />
      </Reveal>
    </PageShell>
  );
}
