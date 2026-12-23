import { ArrowUpRightIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { assetUrl } from "~/lib/assets";
import { cn } from "~/lib/utils";

import { getObjectsInCategory, type UniverseCategory } from "../data/universe";

interface CategoryCardProps {
  category: UniverseCategory;
  size?: "large" | "compact";
  className?: string;
}

export function CategoryCard({ category, size = "large", className }: CategoryCardProps) {
  const { t } = useTranslation("universe");
  const count = getObjectsInCategory(category.id).length;
  const large = size === "large";

  return (
    <Link
      to={`/universe/${category.id}`}
      className={cn(
        "group relative isolate flex flex-col justify-end overflow-hidden rounded-3xl ring-1 ring-white/[0.08] transition duration-500 outline-none hover:ring-white/20 focus-visible:ring-2 focus-visible:ring-ring",
        large ? "min-h-80 p-6 sm:min-h-96" : "min-h-44 p-5",
        className,
      )}
    >
      <img
        src={assetUrl(category.image)}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-20 size-full object-cover transition duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-space-950 via-space-950/70 to-space-950/5" />
      <div
        className="absolute inset-x-0 bottom-0 -z-10 h-1/2 opacity-0 transition duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(ellipse at 30% 100%, ${category.accent}33, transparent 70%)` }}
      />
      <ArrowUpRightIcon
        className="absolute top-5 right-5 size-5 text-white/60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
        aria-hidden
      />
      <div className="flex flex-col gap-2">
        {large && (
          <span className="label-caps" style={{ color: category.accent }}>
            {t("category.objectCount", { count })}
          </span>
        )}
        <h2 className={cn("font-display font-semibold text-white", large ? "text-3xl" : "text-xl")}>
          {t(`categories.${category.key}.name`)}
        </h2>
        <p className={cn("max-w-md leading-relaxed text-white/70", large ? "text-sm" : "text-xs")}>
          {t(`categories.${category.key}.tagline`)}
        </p>
      </div>
    </Link>
  );
}
