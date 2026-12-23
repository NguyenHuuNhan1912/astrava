import { Volume2Icon, VolumeXIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { WithTooltip } from "~/components/ui/tooltip";
import { ambientSound } from "~/lib/sound";
import { useSettingsStore } from "~/stores/settings-store";

export function SoundToggle() {
  const { t } = useTranslation();
  const enabled = useSettingsStore((state) => state.soundEnabled);
  const set = useSettingsStore((state) => state.set);

  const toggle = async () => {
    if (enabled) {
      ambientSound.stop();
      set("soundEnabled", false);
      toast(t("sound.off"));
      return;
    }
    const started = await ambientSound.start();
    if (!started) {
      toast.error(t("sound.unavailable"));
      return;
    }
    set("soundEnabled", true);
    toast(t("sound.on"));
  };

  const label = enabled ? t("sound.disable") : t("sound.enable");
  return (
    <WithTooltip label={label}>
      <Button variant="ghost" size="icon-sm" onClick={toggle} aria-label={label} aria-pressed={enabled}>
        {enabled ? <Volume2Icon className="text-stellar" /> : <VolumeXIcon />}
      </Button>
    </WithTooltip>
  );
}
