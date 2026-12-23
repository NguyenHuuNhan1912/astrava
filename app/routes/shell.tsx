import { motion } from "framer-motion";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { isRouteErrorResponse, Outlet, useLocation } from "react-router";
import { toast } from "sonner";

import type { Route } from "./+types/shell";
import { ErrorState } from "~/components/common/ErrorState";
import { ShortcutsDialog } from "~/components/layout/ShortcutsDialog";
import { TopNav } from "~/components/navigation/TopNav";
import { SearchDialog } from "~/features/search/components/SearchDialog";
import { onTextureFallback } from "~/features/solar-system/hooks/use-managed-texture";
import { useAmbientSoundSync } from "~/hooks/use-ambient-sound-sync";
import { useGlobalShortcuts } from "~/hooks/use-global-shortcuts";

function pageKey(pathname: string): string {
  // Planet-to-planet navigation keeps the detail page mounted (its own transition).
  if (pathname.startsWith("/solar-system/") && !pathname.endsWith("/compare")) return "/solar-system/:body";
  return pathname;
}

export default function Shell() {
  const location = useLocation();
  const { t } = useTranslation();
  useGlobalShortcuts();
  useAmbientSoundSync();

  useEffect(() => {
    let notified = false;
    return onTextureFallback(() => {
      if (notified) return;
      notified = true;
      toast.warning(t("explore.textureFallback"));
    });
  }, [t]);

  return (
    <>
      <TopNav />
      {/* Enter-only transition: the previous page unmounts at once, because a page
          kept alive for an exit animation would render without its route data. */}
      <motion.main
        id="main"
        key={pageKey(location.pathname)}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-dvh"
      >
        <Outlet />
      </motion.main>
      <SearchDialog />
      <ShortcutsDialog />
    </>
  );
}

/** Route errors (e.g. an unknown planet id) keep the navigation available. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const details = import.meta.env.DEV && error instanceof Error ? error.message : undefined;
  return (
    <>
      <TopNav />
      <ErrorState notFound={notFound} details={details} />
      <SearchDialog />
    </>
  );
}
