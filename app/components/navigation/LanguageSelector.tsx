import { LanguagesIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/tooltip";
import { getLanguage, SUPPORTED_LANGUAGES } from "~/features/internationalization/config";
import { cn } from "~/lib/utils";

export function LanguageSelector({ compact = true, className }: { compact?: boolean; className?: string }) {
  const { t, i18n } = useTranslation();
  const current = getLanguage(i18n.resolvedLanguage ?? "en");

  const change = async (code: string) => {
    if (code === current.code) return;
    await i18n.changeLanguage(code);
    toast(t("language.changed", { language: getLanguage(code).nativeName }));
  };

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size={compact ? "icon-sm" : "sm"}
              className={cn(!compact && "w-full justify-start", className)}
              aria-label={t("language.label")}
            >
              <LanguagesIcon />
              {!compact && <span>{current.nativeName}</span>}
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{t("language.label")}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("language.label")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={current.code} onValueChange={change}>
          {SUPPORTED_LANGUAGES.map((language) => (
            <DropdownMenuRadioItem key={language.code} value={language.code} lang={language.code}>
              <span className="flex-1">{language.nativeName}</span>
              <span className="text-[10px] tracking-wider text-muted-foreground uppercase">{language.code}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
