import { motion } from "framer-motion";
import { MenuIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router";

import { Button } from "~/components/ui/button";
import { Separator } from "~/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "~/components/ui/sheet";
import { cn } from "~/lib/utils";

import { FullscreenToggle } from "./FullscreenToggle";
import { LanguageSelector } from "./LanguageSelector";
import { Logo } from "./Logo";
import { NAV_ITEMS } from "./nav-items";
import { SearchButton } from "./SearchButton";
import { SoundToggle } from "./SoundToggle";

function isActive(pathname: string, to: string, end?: boolean) {
  return end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
}

export function TopNav() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const immersive = pathname === "/";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-500",
        immersive
          ? "bg-gradient-to-b from-space-950/85 via-space-950/40 to-transparent"
          : "border-b border-white/[0.06] bg-space-950/75 backdrop-blur-xl",
      )}
    >
      <a
        href="#main"
        className="sr-only rounded-full bg-primary px-4 py-2 text-sm focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        {t("nav.skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-4 sm:px-6">
        <Link to="/" aria-label={t("nav.home")} className="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>

        <nav aria-label={t("nav.mainNavigation")} className="mx-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.to, item.end);
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={cn(
                      "relative block rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "text-white" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-white/[0.08] ring-1 ring-white/10"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {t(item.labelKey)}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <SearchButton />
          <div className="hidden items-center gap-0.5 md:flex">
            <LanguageSelector />
            <SoundToggle />
            <FullscreenToggle />
          </div>
          <MobileMenu pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const { t } = useTranslation();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label={t("actions.openMenu")}>
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="pt-16">
        <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
        <SheetDescription className="sr-only">{t("nav.mainNavigation")}</SheetDescription>
        <nav aria-label={t("nav.mainNavigation")}>
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.to, item.end);
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-3 text-base transition",
                      active ? "bg-white/[0.08] text-white" : "text-muted-foreground hover:bg-white/[0.05]",
                    )}
                  >
                    <Icon className="size-4.5" aria-hidden />
                    {t(item.labelKey)}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <Separator />
        <div className="flex items-center gap-1">
          <LanguageSelector compact={false} className="flex-1" />
          <SoundToggle />
          <FullscreenToggle />
        </div>
      </SheetContent>
    </Sheet>
  );
}
