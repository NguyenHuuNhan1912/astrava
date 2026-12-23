import { format, formatDistanceToNowStrict, parseISO } from "date-fns";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { UniverseStat } from "~/features/universe/data/universe";
import { type UnitSystem, useSettingsStore } from "~/stores/settings-store";

import { getLanguage } from "../config";

const KM_PER_MILE = 1.609344;

const formatterCache = new Map<string, Intl.NumberFormat>();

function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options);
    formatterCache.set(key, formatter);
  }
  return formatter;
}

const SUPERSCRIPT_DIGITS = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];

function toSuperscript(value: number): string {
  const sign = value < 0 ? "⁻" : "";
  return (
    sign +
    String(Math.abs(value))
      .split("")
      .map((digit) => SUPERSCRIPT_DIGITS[Number(digit)] ?? digit)
      .join("")
  );
}

/** Locale- and unit-aware formatting helpers bound to the current language. */
export function useFormatters() {
  const { t, i18n } = useTranslation();
  const units: UnitSystem = useSettingsStore((state) => state.units);
  const locale = i18n.resolvedLanguage ?? "en";

  return useMemo(() => {
    const dateLocale = getLanguage(locale).dateLocale;

    const number = (value: number, maximumFractionDigits = 1) =>
      numberFormat(locale, { maximumFractionDigits }).format(value);

    const compact = (value: number) =>
      value < 100_000
        ? number(value, 2)
        : numberFormat(locale, {
            notation: "compact",
            compactDisplay: "long",
            maximumSignificantDigits: 4,
          }).format(value);

    const unit = (value: number, unitName: string, maximumFractionDigits = 1, unitDisplay: "short" | "long" = "short") =>
      numberFormat(locale, { style: "unit", unit: unitName, unitDisplay, maximumFractionDigits }).format(value);

    const length = (km: number) => {
      const value = units === "metric" ? km : km / KM_PER_MILE;
      const unitName = units === "metric" ? "kilometer" : "mile";
      if (value >= 1_000_000) {
        return numberFormat(locale, {
          style: "unit",
          unit: unitName,
          notation: "compact",
          compactDisplay: "long",
          maximumSignificantDigits: 4,
        }).format(value);
      }
      return unit(value, unitName, value < 100 ? 1 : 0);
    };

    const temperature = (celsius: number) =>
      units === "metric"
        ? unit(celsius, "celsius", 0)
        : unit((celsius * 9) / 5 + 32, "fahrenheit", 0);

    /** Mass given in 10^24 kg, rendered as scientific notation. */
    const mass = (valueE24: number) => {
      if (valueE24 <= 0) return `${number(0)} kg`;
      const exponent = Math.floor(Math.log10(valueE24));
      const mantissa = valueE24 / Math.pow(10, exponent);
      return `${number(mantissa, 2)} × 10${toSuperscript(24 + exponent)} kg`;
    };

    const days = (value: number) => unit(value, "day", value < 10 ? 2 : value < 1000 ? 1 : 0, "long");
    const hours = (value: number) => unit(value, "hour", 1, "long");
    const years = (value: number) => unit(value, "year", value < 10 ? 2 : 1, "long");

    const orbitalPeriod = (valueDays: number) =>
      valueDays < 1000 ? days(valueDays) : `${years(valueDays / 365.25)} (${days(valueDays)})`;

    const rotation = (valueHours: number) => {
      const magnitude = Math.abs(valueHours);
      const text = magnitude < 72 ? hours(magnitude) : days(magnitude / 24);
      return valueHours < 0 ? `${text} · ${t("units.retrograde")}` : text;
    };

    const date = (iso: string) => format(parseISO(iso), "PP", { locale: dateLocale });
    const monthYear = (iso: string) => format(parseISO(iso), "LLLL yyyy", { locale: dateLocale });
    const dateTime = (value: Date) => format(value, "PP", { locale: dateLocale });
    const relative = (iso: string) =>
      formatDistanceToNowStrict(parseISO(iso), { addSuffix: true, locale: dateLocale });

    const au = (value: number) => t("units.au", { value: number(value, 2) });
    const lightYears = (value: number) => t("units.lightYears", { value: compact(value) });
    const approx = (value: string) => t("units.approx", { value });

    const universeStat = (stat: UniverseStat): string => {
      switch (stat.kind) {
        case "lightYears":
          return approx(lightYears(stat.value));
        case "au":
          return approx(au(stat.value));
        case "auRange":
          return approx(t("units.au", { value: t("units.range", { min: number(stat.min), max: number(stat.max) }) }));
        case "km":
          return length(stat.value);
        case "solarMasses":
          return approx(t("units.solarMasses", { value: compact(stat.value) }));
        case "earthMasses":
          return approx(t("units.earthMasses", { value: number(stat.value, 2) }));
        case "year":
          return String(stat.value);
        case "days":
          return days(stat.value);
        case "count":
          return number(stat.value, 0);
        case "billionRange":
          return t("units.range", { min: compact(stat.min * 1e9), max: compact(stat.max * 1e9) });
        case "text":
          return stat.value;
      }
    };

    return {
      locale,
      number,
      compact,
      length,
      temperature,
      mass,
      days,
      hours,
      years,
      orbitalPeriod,
      rotation,
      date,
      monthYear,
      dateTime,
      relative,
      au,
      lightYears,
      approx,
      universeStat,
      withRetrograde: (text: string) => `${text} · ${t("units.retrograde")}`,
      yearsText: (value: number) => t("units.years", { value: compact(value) }),
      degrees: (value: number) => t("units.degrees", { value: number(value, 1) }),
      gravity: (value: number) => t("units.acceleration", { value: number(value, 1) }),
      density: (value: number) => t("units.density", { value: number(value, 0) }),
      speed: (value: number) => t("units.speed", { value: number(value, 1) }),
    };
  }, [locale, units, t]);
}

export type Formatters = ReturnType<typeof useFormatters>;
