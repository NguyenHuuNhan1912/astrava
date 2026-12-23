import { MaximizeIcon, MinimizeIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { WithTooltip } from "~/components/ui/tooltip";
import { isFullscreenActive, isFullscreenSupported, toggleFullscreen } from "~/lib/fullscreen";

function subscribe(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

export function useFullscreenToggle() {
  const { t } = useTranslation();
  const active = useSyncExternalStore(subscribe, isFullscreenActive, () => false);
  const supported = useSyncExternalStore(subscribe, isFullscreenSupported, () => false);
  const toggle = async () => {
    if (!isFullscreenSupported()) {
      toast(t("fullscreen.unsupported"));
      return;
    }
    try {
      await toggleFullscreen();
    } catch {
      toast.error(t("fullscreen.failed"));
    }
  };
  return { active, supported, toggle };
}

export function FullscreenToggle() {
  const { t } = useTranslation();
  const { active, supported, toggle } = useFullscreenToggle();
  const label = supported! ? t("fullscreen.unsupported") : active ? t("fullscreen.exit") : t("fullscreen.enter");
  return (
    <WithTooltip label={label}>
      <span className="inline-flex">
        <Button variant="ghost" size="icon-sm" onClick={toggle} disabled={!supported} aria-label={label} aria-pressed={active}>
          {active ? <MinimizeIcon /> : <MaximizeIcon />}
        </Button>
      </span>
    </WithTooltip>
  );
}
