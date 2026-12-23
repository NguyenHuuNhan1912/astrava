import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { Separator } from "~/components/ui/separator";
import { Slider } from "~/components/ui/slider";
import { Switch } from "~/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import {
  type QualitySetting,
  TIME_SCALE_RANGE,
  type UnitSystem,
  useSettingsStore,
} from "~/stores/settings-store";

const QUALITY_OPTIONS: { value: QualitySetting; key: "qualityAuto" | "qualityHigh" | "qualityMedium" | "qualityLow" }[] = [
  { value: "auto", key: "qualityAuto" },
  { value: "high", key: "qualityHigh" },
  { value: "medium", key: "qualityMedium" },
  { value: "low", key: "qualityLow" },
];

function isQuality(value: string): value is QualitySetting {
  return QUALITY_OPTIONS.some((option) => option.value === value);
}

function isUnitSystem(value: string): value is UnitSystem {
  return value === "metric" || value === "imperial";
}

export function SettingsPanel() {
  const { t } = useTranslation();
  const f = useFormatters();
  const settings = useSettingsStore();

  const toggles = [
    { key: "showOrbits", label: t("settings.showOrbits") },
    { key: "showLabels", label: t("settings.showLabels") },
    { key: "showAsteroids", label: t("settings.showAsteroids") },
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-sm font-semibold">{t("settings.title")}</h2>
      <section className="flex flex-col gap-2.5">
        <h3 className="label-caps">{t("settings.display")}</h3>
        {toggles.map((toggle) => (
          <label key={toggle.key} className="flex cursor-pointer items-center justify-between gap-3 text-sm">
            {toggle.label}
            <Switch checked={settings[toggle.key]} onCheckedChange={() => settings.toggle(toggle.key)} />
          </label>
        ))}
      </section>
      <Separator />
      <section className="flex flex-col gap-3">
        <h3 className="label-caps">{t("settings.simulation")}</h3>
        <LabeledSlider
          label={t("settings.timeSpeed")}
          value={settings.timeScale}
          display={t("explore.speedValue", { value: f.number(settings.timeScale, 1) })}
          min={TIME_SCALE_RANGE.min}
          max={TIME_SCALE_RANGE.max}
          step={0.5}
          onChange={(value) => settings.set("timeScale", value)}
        />
        <LabeledSlider
          label={t("settings.distanceScale")}
          value={settings.distanceScale}
          display={`${f.number(settings.distanceScale, 2)}×`}
          min={0.6}
          max={1.6}
          step={0.05}
          onChange={(value) => settings.set("distanceScale", value)}
        />
        <LabeledSlider
          label={t("settings.sizeScale")}
          value={settings.sizeScale}
          display={`${f.number(settings.sizeScale, 2)}×`}
          min={0.5}
          max={1.6}
          step={0.05}
          onChange={(value) => settings.set("sizeScale", value)}
        />
      </section>
      <Separator />
      <section className="flex flex-col gap-2">
        <h3 className="label-caps">{t("settings.quality")}</h3>
        <ToggleGroup
          type="single"
          value={settings.quality}
          onValueChange={(value) => isQuality(value) && settings.set("quality", value)}
          aria-label={t("settings.quality")}
        >
          {QUALITY_OPTIONS.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {t(`settings.${option.key}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="label-caps">{t("settings.units")}</h3>
        <ToggleGroup
          type="single"
          value={settings.units}
          onValueChange={(value) => isUnitSystem(value) && settings.set("units", value)}
          aria-label={t("settings.units")}
        >
          <ToggleGroupItem value="metric">{t("settings.unitsMetric")}</ToggleGroupItem>
          <ToggleGroupItem value="imperial">{t("settings.unitsImperial")}</ToggleGroupItem>
        </ToggleGroup>
      </section>
      <Button variant="secondary" size="sm" onClick={settings.resetScene}>
        {t("settings.reset")}
      </Button>
    </div>
  );
}

interface LabeledSliderProps {
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function LabeledSlider({ label, display, value, min, max, step, onChange }: LabeledSliderProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span>{label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{display}</span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => next !== undefined && onChange(next)}
        aria-label={label}
      />
    </div>
  );
}
