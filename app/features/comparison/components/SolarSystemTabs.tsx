import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";

import { cn } from "~/lib/utils";

const TABS = [
  { to: "/solar-system", key: "overview" },
  { to: "/solar-system/compare", key: "compare" },
] as const;

/** Switches between the solar system overview and the comparison tool. */
export function SolarSystemTabs({ className }: { className?: string }) {
  const { t } = useTranslation("planets");
  return (
    <nav
      aria-label={t("overview.title")}
      className={cn("inline-flex rounded-full bg-white/[0.04] p-1 ring-1 ring-white/10", className)}
    >
      {TABS.map((tab) => (
        <NavLink key={tab.key} to={tab.to} end className="relative rounded-full px-4 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="solar-system-tab"
                  className="absolute inset-0 rounded-full bg-white/[0.12]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className={cn("relative", isActive ? "text-white" : "text-muted-foreground hover:text-foreground")}>
                {t(`overview.tabs.${tab.key}`)}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
