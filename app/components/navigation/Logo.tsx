import { useTranslation } from "react-i18next";

export function Logo() {
  const { t } = useTranslation();
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <defs>
          <radialGradient id="logo-sun" cx="40%" cy="35%">
            <stop offset="0" stopColor="#fef3c7" />
            <stop offset="0.6" stopColor="#f59e0b" />
            <stop offset="1" stopColor="#ea580c" />
          </radialGradient>
        </defs>
        <ellipse cx="16" cy="16" rx="14" ry="5.5" fill="none" stroke="#3b82f6" strokeOpacity="0.75" strokeWidth="1.2" transform="rotate(-20 16 16)" />
        <circle cx="16" cy="16" r="5.5" fill="url(#logo-sun)" />
        <circle cx="28.2" cy="11.5" r="1.8" fill="#22d3ee" />
      </svg>
      <span className="font-display text-[13px] font-semibold tracking-[0.32em] text-white uppercase">
        {t("brand.name")}
      </span>
    </span>
  );
}
