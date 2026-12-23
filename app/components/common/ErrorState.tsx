import { CompassIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Button } from "~/components/ui/button";

interface ErrorStateProps {
  notFound?: boolean;
  details?: string;
}

export function ErrorState({ notFound = false, details }: ErrorStateProps) {
  const { t, ready } = useTranslation("common", { useSuspense: false });
  // If translations failed to initialise, fall back to a symbol-only message.
  const title = ready ? (notFound ? t("errors.notFoundTitle") : t("errors.title")) : "404";
  const body = ready ? (notFound ? t("errors.notFoundBody") : t("errors.generic")) : "";

  return (
    <main className="page-backdrop grid min-h-dvh place-items-center px-6 text-center">
      <div className="flex max-w-md flex-col items-center gap-5">
        <div className="grid size-16 place-items-center rounded-full bg-white/5 ring-1 ring-white/10">
          <CompassIcon className="size-7 text-stellar" aria-hidden />
        </div>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        {body && <p className="text-muted-foreground">{body}</p>}
        {details && (
          <pre className="max-w-full overflow-x-auto rounded-lg bg-black/40 p-3 text-left text-xs text-red-300">
            {details}
          </pre>
        )}
        {ready && (
          <Button asChild>
            <Link to="/">{t("actions.goHome")}</Link>
          </Button>
        )}
      </div>
    </main>
  );
}
