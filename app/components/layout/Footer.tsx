import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-white/[0.06] px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          <Link to="/about" className="hover:text-foreground">
            {t("footer.credits")}
          </Link>
        </p>
        <p>{t("footer.dataNote")}</p>
      </div>
    </footer>
  );
}
