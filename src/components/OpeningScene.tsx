"use client";

import { useState } from "react";
import { Sparkles, Volume2 } from "lucide-react";
import { UI_COPY, pickText } from "@/lib/i18n";
import type { AppearanceSettings, Locale, SiteSettings } from "@/lib/types";
import { SnowCanvas } from "./SnowCanvas";
import { PineCorner, VintageDivider } from "./Decorations";

interface OpeningSceneProps {
  settings: SiteSettings;
  appearance: AppearanceSettings;
  locale: Locale;
  hasMusic: boolean;
  onEnter: (withSound: boolean) => void;
  onToggleLocale: () => void;
}

export function OpeningScene({
  settings,
  appearance,
  locale,
  hasMusic,
  onEnter,
  onToggleLocale,
}: OpeningSceneProps) {
  const [exiting, setExiting] = useState(false);
  const copy = UI_COPY[locale];

  const handleProceed = (withSound: boolean) => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => onEnter(withSound), 720);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#0e0c0b] px-6 text-center transition-all duration-700 ${
        exiting ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={pickText(locale, settings.site_title_en, settings.site_title_ar)}
    >
      {/* Background atmospheric image or warm winter vignette with slow camera drift */}
      <div
        className={`absolute inset-0 ${
          appearance.calm_animations ? "" : "animate-slow-drift"
        }`}
        aria-hidden="true"
      >
        {appearance.opening_background_url ? (
          <img
            src={appearance.opening_background_url}
            alt=""
            className="h-full w-full object-cover opacity-35"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, rgba(197, 164, 109, 0.22) 0%, rgba(100, 30, 43, 0.24) 36%, rgba(16, 18, 16, 0.92) 76%, #0b0908 100%)",
          }}
        />
      </div>

      {/* Warm Christmas lantern glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-[22%] h-72 w-72 -translate-x-1/2 rounded-full opacity-40 blur-3xl sm:h-96 sm:w-96"
        style={{
          background:
            "radial-gradient(circle, rgba(235, 198, 130, 0.6) 0%, rgba(100, 30, 43, 0.25) 50%, transparent 75%)",
        }}
        aria-hidden="true"
      />

      <SnowCanvas
        enabled={appearance.enable_snowfall}
        calm={appearance.calm_animations}
        density="medium"
        className="pointer-events-none absolute inset-0"
      />

      <PineCorner className="absolute left-0 top-0 h-28 w-44 sm:h-40 sm:w-64" />
      <PineCorner className="absolute right-0 top-0 h-28 w-44 -scale-x-100 sm:h-40 sm:w-64" />

      {/* Top controls */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={onToggleLocale}
          className="rounded-full border border-[var(--palette-gold)]/35 bg-black/25 px-3.5 py-1.5 text-xs tracking-wider text-[var(--palette-cream)]/90 backdrop-blur-sm transition hover:border-[var(--palette-gold)] hover:text-[var(--palette-gold)]"
          aria-label={copy.langLabel}
        >
          {copy.langSwitch}
        </button>

        <button
          type="button"
          onClick={() => handleProceed(false)}
          className="text-xs uppercase tracking-[0.2em] text-[var(--palette-cream)]/60 underline-offset-4 transition hover:text-[var(--palette-gold)] hover:underline"
        >
          {copy.intro.skip}
        </button>
      </div>

      {/* Central title card */}
      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <p className="mb-5 text-[11px] uppercase tracking-[0.32em] text-[var(--palette-gold)]/85 sm:text-xs">
          {copy.intro.edition}
        </p>

        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--palette-gold)]/40 bg-[var(--palette-burgundy)]/40 text-lg text-[var(--palette-gold)] shadow-lg backdrop-blur-sm">
          <span className="font-editorial">{copy.brandShort}</span>
        </div>

        <h1 className="font-editorial text-4xl font-medium tracking-[0.14em] text-[var(--palette-cream)] drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)] sm:text-6xl md:text-7xl">
          {pickText(locale, settings.site_title_en, settings.site_title_ar)}
        </h1>

        <div className="my-6 w-full max-w-xs">
          <VintageDivider symbol="✦" />
        </div>

        <p className="font-editorial max-w-lg text-lg italic leading-relaxed text-[var(--palette-cream)]/82 sm:text-2xl">
          {pickText(locale, settings.site_subtitle_en, settings.site_subtitle_ar)}
        </p>

        <div className="mt-10 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => handleProceed(true)}
            className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full border border-[var(--palette-gold)]/70 bg-[var(--palette-burgundy)]/90 px-8 py-4 text-xs font-medium uppercase tracking-[0.24em] text-[var(--palette-cream)] shadow-[0_14px_40px_rgba(0,0,0,0.55)] transition duration-300 hover:border-[var(--palette-gold)] hover:bg-[var(--palette-burgundy)] hover:shadow-[0_16px_44px_rgba(197,164,109,0.22)] active:scale-[0.98] sm:px-10 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-[var(--palette-gold)] transition group-hover:rotate-12" />
            <span>
              {pickText(locale, settings.intro_cta_en, settings.intro_cta_ar)}
            </span>
          </button>

          {hasMusic && (
            <span className="flex items-center gap-1.5 text-[11px] tracking-wide text-[var(--palette-cream)]/50">
              <Volume2 className="h-3.5 w-3.5 text-[var(--palette-gold)]/70" />
              {copy.intro.soundNote}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
