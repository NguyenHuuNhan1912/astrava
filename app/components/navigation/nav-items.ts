import { CompassIcon, GlobeIcon, InfoIcon, OrbitIcon, RocketIcon, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  labelKey: "nav.explore" | "nav.solarSystem" | "nav.universe" | "nav.missions" | "nav.about";
  icon: LucideIcon;
  end?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/", labelKey: "nav.explore", icon: CompassIcon, end: true },
  { to: "/solar-system", labelKey: "nav.solarSystem", icon: OrbitIcon },
  { to: "/universe", labelKey: "nav.universe", icon: GlobeIcon },
  { to: "/missions", labelKey: "nav.missions", icon: RocketIcon },
  { to: "/about", labelKey: "nav.about", icon: InfoIcon },
];
