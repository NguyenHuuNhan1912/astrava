import { cn } from "~/lib/utils";

import type { CategoryId } from "../data/universe";

/**
 * Small generated emblem for a catalogue entry: a glow in the object's hue whose
 * shape hints at its kind. Decorative only; the name always sits beside it.
 */
export function ObjectOrb({ hue, category, className }: { hue: string; category: CategoryId; className?: string }) {
  const background = (() => {
    switch (category) {
      case "galaxies":
        return `radial-gradient(ellipse 50% 18% at 50% 50%, #fff, ${hue} 30%, transparent 70%), radial-gradient(circle, ${hue}55, transparent 65%)`;
      case "nebulae":
        return `radial-gradient(circle at 35% 40%, ${hue}cc, transparent 45%), radial-gradient(circle at 65% 60%, ${hue}88, transparent 50%), radial-gradient(circle, ${hue}33, transparent 70%)`;
      case "black-holes":
        return `radial-gradient(circle, #000 28%, ${hue} 32%, ${hue}66 42%, transparent 66%)`;
      case "stars":
        return `radial-gradient(circle, #fff 8%, ${hue} 22%, ${hue}55 40%, transparent 68%)`;
      default:
        return `radial-gradient(circle at 35% 30%, #ffffffaa, ${hue} 30%, #0b1020 80%)`;
    }
  })();
  return (
    <span
      aria-hidden
      className={cn("inline-block shrink-0 rounded-full", className)}
      style={{ background, rotate: category === "galaxies" ? "-25deg" : undefined }}
    />
  );
}
