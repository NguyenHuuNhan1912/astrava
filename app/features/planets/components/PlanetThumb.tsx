import type * as React from "react";

import { getMoon } from "~/features/planets/data/moons";
import { getBodyAppearance } from "~/features/planets/data/planets";
import { isMoonId, type SceneObjectId } from "~/features/planets/types";
import { assetUrl } from "~/lib/assets";
import { cn } from "~/lib/utils";

interface PlanetThumbProps {
  id: SceneObjectId;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Small decorative icon for UI lists: the real surface texture shaded as a
 * sphere with CSS. (The actual planets are always rendered in WebGL.)
 */
export function PlanetThumb({ id, className, style }: PlanetThumbProps) {
  const isMoon = isMoonId(id);
  const texture = isMoon ? getMoon(id).appearance.texture : getBodyAppearance(id).texture;
  const color = isMoon ? getMoon(id).appearance.color : getBodyAppearance(id).uiColor;
  const isSun = id === "sun";

  return (
    <span
      aria-hidden
      className={cn("relative inline-block shrink-0 overflow-hidden rounded-full", className)}
      style={{
        backgroundColor: color,
        backgroundImage: texture ? `url(${assetUrl(texture)})` : undefined,
        backgroundSize: "200% 100%",
        backgroundPosition: "30% center",
        boxShadow: isSun ? `0 0 24px 4px ${color}66` : `0 0 0 1px rgb(255 255 255 / 0.06)`,
        ...style,
      }}
    >
      {!isSun && (
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 32% 30%, rgb(255 255 255 / 0.18), transparent 40%), radial-gradient(circle at 70% 70%, rgb(0 0 0 / 0.75), transparent 72%)",
          }}
        />
      )}
    </span>
  );
}
