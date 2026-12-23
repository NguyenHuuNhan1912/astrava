import { motion } from "framer-motion";
import { ArrowLeftIcon, BoxIcon, ExternalLinkIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { data, Link, useSearchParams } from "react-router";

import type { Route } from "./+types/universe-category";
import { PageShell } from "~/components/common/PageShell";
import { Reveal } from "~/components/common/Reveal";
import { Button } from "~/components/ui/button";
import { i18n } from "~/features/internationalization/i18n";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { BODY_IDS } from "~/features/planets/types";
import { CategoryCard } from "~/features/universe/components/CategoryCard";
import { ObjectCard } from "~/features/universe/components/ObjectCard";
import { ObjectDialog } from "~/features/universe/components/ObjectDialog";
import {
  CATEGORIES,
  findUniverseObject,
  getCategory,
  getObjectsInCategory,
  isCategoryId,
} from "~/features/universe/data/universe";
import { assetUrl } from "~/lib/assets";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const categoryId = params.categoryId;
  if (!isCategoryId(categoryId)) {
    throw data("Not found", { status: 404 });
  }
  await i18n.loadNamespaces(["universe", "planets"]);
  return { categoryId };
}

export default function UniverseCategory({ loaderData }: Route.ComponentProps) {
  const { categoryId } = loaderData;
  const { t } = useTranslation(["universe", "planets", "common"]);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = getCategory(categoryId);
  const objects = getObjectsInCategory(categoryId);
  const requested = searchParams.get("object");
  const openObject = requested ? findUniverseObject(requested) : undefined;
  const activeObject = openObject?.category === categoryId ? openObject : undefined;
  const name = t(`categories.${category.key}.name`);

  const setObject = (id: string | null) => {
    setSearchParams(
      (params) => {
        if (id) params.set("object", id);
        else params.delete("object");
        return params;
      },
      { preventScrollReset: true },
    );
  };

  return (
    <PageShell className="pt-24">
      <title>{`${name} · ${t("common:brand.name")}`}</title>

      <section className="relative isolate mb-14 overflow-hidden rounded-[2rem] ring-1 ring-white/[0.08]">
        <motion.img
          key={category.id}
          src={assetUrl(category.image)}
          alt={name}
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-space-950 via-space-950/80 to-space-950/45" />
        <div className="flex min-h-[26rem] flex-col justify-between gap-10 p-6 sm:min-h-[30rem] sm:p-10">
          <Button asChild variant="glass" size="sm" className="self-start">
            <Link to="/universe">
              <ArrowLeftIcon />
              {t("category.backToUniverse")}
            </Link>
          </Button>
          <div className="flex max-w-2xl flex-col gap-4">
            <span className="label-caps" style={{ color: category.accent }}>
              {t("category.objectCount", { count: objects.length })}
            </span>
            <h1 className="font-display text-4xl font-semibold text-white sm:text-6xl">{name}</h1>
            <p className="text-lg text-white/80">{t(`categories.${category.key}.tagline`)}</p>
            <p className="text-sm leading-relaxed text-white/70 sm:text-base">
              {t(`categories.${category.key}.description`)}
            </p>
            {categoryId === "solar-system" && (
              <Button asChild className="self-start">
                <Link to="/">
                  <BoxIcon />
                  {t("category.openSolarSystem")}
                </Link>
              </Button>
            )}
          </div>
          <a
            href={category.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 self-end text-[11px] text-white/55 transition hover:text-white"
          >
            {t("category.imageCredit", { credit: category.imageCredit })}
            <ExternalLinkIcon className="size-3" aria-hidden />
          </a>
        </div>
      </section>

      {categoryId === "solar-system" && (
        <Reveal className="mb-14">
          <div className="scrollbar-thin flex gap-3 overflow-x-auto pb-2">
            {BODY_IDS.map((id) => (
              <Link
                key={id}
                to={`/solar-system/${id}`}
                className="group flex shrink-0 items-center gap-3 rounded-full bg-white/[0.03] py-2 pr-5 pl-2 ring-1 ring-white/[0.07] transition hover:bg-white/[0.07]"
              >
                <PlanetThumb id={id} className="size-9 transition group-hover:scale-110" />
                <span className="text-sm font-medium text-foreground/90 group-hover:text-white">
                  {t(`planets:bodies.${id}.name`)}
                </span>
              </Link>
            ))}
          </div>
        </Reveal>
      )}

      <section className="flex flex-col gap-6">
        <h2 className="font-display text-2xl font-semibold text-white">{t("category.featured")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {objects.map((object, index) => (
            <Reveal key={object.id} delay={(index % 3) * 0.05}>
              <ObjectCard object={object} onOpen={() => setObject(object.id)} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-20 flex flex-col gap-6">
        <h2 className="font-display text-2xl font-semibold text-white">{t("category.otherCategories")}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.filter((item) => item.id !== categoryId).map((item) => (
            <CategoryCard key={item.id} category={item} size="compact" />
          ))}
        </div>
      </section>

      <ObjectDialog object={activeObject} onClose={() => setObject(null)} />
    </PageShell>
  );
}
