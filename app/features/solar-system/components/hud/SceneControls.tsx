import { HomeIcon, KeyboardIcon, MinusIcon, PlusIcon, SlidersHorizontalIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger, WithTooltip } from "~/components/ui/tooltip";
import { useExplorerStore } from "~/stores/explorer-store";
import { useUiStore } from "~/stores/ui-store";

import { SettingsPanel } from "./SettingsPanel";

export function SceneControls() {
  const { t } = useTranslation();
  const sendCommand = useExplorerStore((state) => state.sendCommand);
  const openShortcuts = useUiStore((state) => state.setShortcutsOpen);

  const buttons = [
    { label: t("actions.zoomIn"), icon: PlusIcon, onClick: () => sendCommand("zoomIn") },
    { label: t("actions.zoomOut"), icon: MinusIcon, onClick: () => sendCommand("zoomOut") },
    { label: t("actions.resetCamera"), icon: HomeIcon, onClick: () => sendCommand("reset") },
  ];

  return (
    <div className="glass flex items-center gap-0.5 rounded-full p-1 md:flex-col">
      {buttons.map(({ label, icon: Icon, onClick }) => (
        <WithTooltip key={label} label={label} side="right">
          <Button variant="ghost" size="icon-sm" onClick={onClick} aria-label={label}>
            <Icon />
          </Button>
        </WithTooltip>
      ))}
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={t("actions.settings")}>
                <SlidersHorizontalIcon />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">{t("actions.settings")}</TooltipContent>
        </Tooltip>
        <PopoverContent side="right" align="end" className="max-h-[80dvh] w-80 overflow-y-auto scrollbar-thin">
          <SettingsPanel />
        </PopoverContent>
      </Popover>
      <WithTooltip label={t("actions.showShortcuts")} side="right">
        <Button
          variant="ghost"
          size="icon-sm"
          className="hidden md:inline-flex"
          onClick={() => openShortcuts(true)}
          aria-label={t("actions.showShortcuts")}
        >
          <KeyboardIcon />
        </Button>
      </WithTooltip>
    </div>
  );
}
