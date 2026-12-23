import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { PlanetThumb } from "~/features/planets/components/PlanetThumb";
import { getBodyDiameter, SUN } from "~/features/planets/data/planets";
import type { PlanetId } from "~/features/planets/types";
import { cn } from "~/lib/utils";

interface SizeComparisonProps {
  ids: readonly PlanetId[];
  /** Draws the edge of the Sun, to the same scale, on the left. */
  showSun?: boolean;
  /** Pixel diameter of the largest planet shown. */
  maxSize?: number;
  className?: string;
}

const SATURN_RING_SCALE = 2.27;

/** Planets drawn at their true relative diameters. */
export function SizeComparison({ ids, showSun = false, maxSize = 150, className }: SizeComparisonProps) {
  const { t } = useTranslation("planets");
  const f = useFormatters();
  const largest = Math.max(...ids.map(getBodyDiameter));
  const pxPerKm = maxSize / largest;
  const sunSize = SUN.diameterKm * pxPerKm;
  const sunVisible = 44;
  const rowHeight = maxSize + 8;

  return (
    <div className={cn("scrollbar-thin overflow-x-auto", className)}>
      <div className="relative flex min-w-max items-end gap-2 pb-2" style={{ paddingLeft: showSun ? sunVisible + 64 : 0 }}>
        {showSun && (
          <Link
            to="/solar-system/sun"
            className="group absolute top-0 left-0 overflow-hidden"
            style={{ width: sunVisible, height: rowHeight }}
            aria-label={`${t("bodies.sun.name")} · ${f.length(SUN.diameterKm)}`}
          >
            <span
              className="absolute rounded-full transition group-hover:brightness-110"
              style={{
                width: sunSize,
                height: sunSize,
                left: sunVisible - sunSize,
                top: rowHeight / 2 - sunSize / 2,
                background: "radial-gradient(circle at 100% 50%, #fff4c2, #ffb347 2%, #ff7b22 6%, #c2410c 12%)",
                boxShadow: "0 0 40px 8px rgb(253 184 19 / 0.35)",
              }}
            />
          </Link>
        )}
        {showSun && (
          <span className="absolute left-0 flex flex-col text-left" style={{ top: rowHeight + 12 }} aria-hidden>
            <span className="text-xs font-medium text-amber-200">{t("bodies.sun.name")}</span>
            <span className="text-[10px] text-muted-foreground tabular-nums">{f.length(SUN.diameterKm)}</span>
          </span>
        )}
        {ids.map((id) => {
          const size = Math.max(getBodyDiameter(id) * pxPerKm, 3);
          const hasRings = id === "saturn";
          return (
            <Link
              key={id}
              to={`/solar-system/${id}`}
              className="group flex min-w-16 flex-col items-center gap-3 rounded-xl px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="relative flex items-center justify-center" style={{ height: rowHeight, width: hasRings ? size * SATURN_RING_SCALE : size }}>
                {hasRings && (
                  <span
                    aria-hidden
                    className="absolute rounded-[50%] border-[3px] border-amber-200/50"
                    style={{ width: size * SATURN_RING_SCALE, height: size * 0.5, transform: "rotate(-12deg)" }}
                  />
                )}
                <PlanetThumb id={id} className="transition duration-300 group-hover:scale-105" style={{ width: size, height: size }} />
              </span>
              <span className="flex flex-col items-center text-center">
                <span className="text-xs font-medium text-foreground/90 group-hover:text-white">{t(`bodies.${id}.name`)}</span>
                <span className="text-[10px] text-muted-foreground tabular-nums">{f.length(getBodyDiameter(id))}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
