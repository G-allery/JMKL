"use client";

import { useState } from "react";
import { Lock, LockOpen, ShieldAlert, Volume2 } from "lucide-react";
import { UI_COPY, pickText } from "@/lib/i18n";
import { playCellUnlock } from "@/lib/sound";
import type { AppearanceSettings, Locale, SiteSettings } from "@/lib/types";
import { SnowCanvas } from "./SnowCanvas";

interface OpeningSceneProps {
  settings: SiteSettings;
  appearance: AppearanceSettings;
  locale: Locale;
  hasMusic: boolean;
  sfxEnabled: boolean;
  onEnter: (withSound: boolean) => void;
  onUnlockAudio: () => void;
  onToggleLocale: () => void;
}

const HEIGHT_TICKS = ["195", "188", "180", "173", "165", "158", "150"];

export function OpeningScene({
  settings,
  appearance,
  locale,
  hasMusic,
  sfxEnabled,
  onEnter,
  onUnlockAudio,
  onToggleLocale,
}: OpeningSceneProps) {
  const [unlocking, setUnlocking] = useState(false);
  const [barsOpen, setBarsOpen] = useState(false);
  const [exiting, setExiting] = useState(false);
  const copy = UI_COPY[locale];

  const handleProceed = (withSound: boolean) => {
    if (unlocking || exiting) return;
    setUnlocking(true);
    if (withSound) {
      // Must run synchronously inside click handler for mobile/desktop autoplay
      onUnlockAudio();
      if (sfxEnabled) {
        playCellUnlock(0.32);
      }
    }
    // Brief lock-click beat, then iron bars slide apart dramatically
    setTimeout(() => setBarsOpen(true), 120);
    setTimeout(() => setExiting(true), 680);
    setTimeout(() => onEnter(withSound), 1120);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#0a0808] px-5 text-center transition-opacity duration-500 ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={pickText(locale, settings.site_title_en, settings.site_title_ar)}
    >
      {/* Cell-block concrete wall & optional custom background */}
      <div className="lineup-wall absolute inset-0 opacity-75" aria-hidden="true">
        {appearance.opening_background_url ? (
          <img
            src={appearance.opening_background_url}
            alt=""
            className="h-full w-full object-cover opacity-25 mix-blend-luminosity"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 30%, rgba(197, 164, 109, 0.14) 0%, rgba(100, 30, 43, 0.22) 38%, rgba(8, 7, 7, 0.92) 78%, #050404 100%)",
          }}
        />
      </div>

      {/* Overhead sweeping interrogation spotlight cone */}
      <div
        className={`pointer-events-none absolute -top-20 left-1/2 h-[120vh] w-[520px] -translate-x-1/2 blur-2xl sm:w-[760px] ${
          appearance.calm_animations ? "opacity-35" : "animate-spotlight-sweep"
        }`}
        style={{
          background:
            "conic-gradient(from 180deg at 50% 0%, transparent 0deg, rgba(243, 214, 152, 0.24) 16deg, rgba(243, 214, 152, 0.08) 28deg, transparent 42deg)",
        }}
        aria-hidden="true"
      />

      {/* Flanking mugshot height ruler rails */}
      <div
        className="pointer-events-none absolute inset-y-24 left-3 hidden flex-col justify-between font-mono text-[10px] tracking-widest text-[var(--palette-gold)]/28 sm:flex sm:left-6"
        aria-hidden="true"
      >
        {HEIGHT_TICKS.map((h) => (
          <div key={`l-${h}`} className="flex items-center gap-2">
            <span className="h-px w-4 bg-[var(--palette-gold)]/30" />
            <span>{h}</span>
          </div>
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-y-24 right-3 hidden flex-col justify-between font-mono text-[10px] tracking-widest text-[var(--palette-gold)]/28 sm:flex sm:right-6"
        aria-hidden="true"
      >
        {HEIGHT_TICKS.map((h) => (
          <div key={`r-${h}`} className="flex items-center gap-2">
            <span>{h}</span>
            <span className="h-px w-4 bg-[var(--palette-gold)]/30" />
          </div>
        ))}
      </div>

      {/* Subtle snowfall drifting outside the spotlight */}
      <SnowCanvas
        enabled={appearance.enable_snowfall}
        calm={appearance.calm_animations}
        density="light"
        className="pointer-events-none absolute inset-0 opacity-60"
      />

      {/* Sliding Wrought-Iron Prison Bars — Left Door */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 z-20 flex w-1/2 justify-evenly transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          barsOpen ? "-translate-x-full" : "translate-x-0"
        }`}
        aria-hidden="true"
      >
        {/* Top & bottom horizontal crossbeams */}
        <span className="absolute inset-x-0 top-[14%] h-3 bg-gradient-to-b from-[#3d3731] via-[#171412] to-[#080707] shadow-[0_8px_16px_rgba(0,0,0,0.8)]" />
        <span className="absolute inset-x-0 bottom-[14%] h-3 bg-gradient-to-b from-[#3d3731] via-[#171412] to-[#080707] shadow-[0_8px_16px_rgba(0,0,0,0.8)]" />
        {Array.from({ length: 4 }, (_, i) => (
          <span
            key={`bl-${i}`}
            className={`prison-bar h-full w-2.5 sm:w-3.5 ${
              i === 3 ? "opacity-45 sm:opacity-35" : "opacity-55 sm:opacity-50"
            }`}
          />
        ))}
      </div>

      {/* Sliding Wrought-Iron Prison Bars — Right Door */}
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 z-20 flex w-1/2 justify-evenly transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          barsOpen ? "translate-x-full" : "translate-x-0"
        }`}
        aria-hidden="true"
      >
        <span className="absolute inset-x-0 top-[14%] h-3 bg-gradient-to-b from-[#3d3731] via-[#171412] to-[#080707] shadow-[0_8px_16px_rgba(0,0,0,0.8)]" />
        <span className="absolute inset-x-0 bottom-[14%] h-3 bg-gradient-to-b from-[#3d3731] via-[#171412] to-[#080707] shadow-[0_8px_16px_rgba(0,0,0,0.8)]" />
        {Array.from({ length: 4 }, (_, i) => (
          <span
            key={`br-${i}`}
            className={`prison-bar h-full w-2.5 sm:w-3.5 ${
              i === 0 ? "opacity-45 sm:opacity-35" : "opacity-55 sm:opacity-50"
            }`}
          />
        ))}
      </div>

      {/* Camera-shutter mugshot flash when unlocking */}
      {barsOpen && (
        <div
          className="animate-camera-flash pointer-events-none absolute inset-0 z-40 bg-[#f3ebdd]"
          aria-hidden="true"
        />
      )}

      {/* Top utility bar */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={onToggleLocale}
          className="rounded-full border border-[var(--palette-gold)]/40 bg-black/60 px-3.5 py-1.5 text-xs tracking-wider text-[var(--palette-cream)] backdrop-blur-sm transition hover:border-[var(--palette-gold)] hover:text-[var(--palette-gold)]"
          aria-label={copy.langLabel}
        >
          {copy.langSwitch}
        </button>

        <button
          type="button"
          onClick={() => handleProceed(false)}
          className="rounded-full bg-black/40 px-3 py-1 text-xs uppercase tracking-[0.2em] text-[var(--palette-cream)]/65 underline-offset-4 transition hover:text-[var(--palette-gold)] hover:underline"
        >
          {copy.intro.skip}
        </button>
      </div>

      {/* Center Booking / Cell-Block Case Card */}
      <div
        className={`relative z-30 flex w-full max-w-xl flex-col items-center rounded-sm border border-[var(--palette-gold)]/40 bg-[#120f0e]/82 px-6 py-9 shadow-[0_30px_90px_rgba(0,0,0,0.88)] backdrop-blur-[3px] transition duration-500 sm:px-10 sm:py-12 ${
          barsOpen ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Distressed burgundy rubber stamp */}
        <span
          className="animate-stamp-slam pointer-events-none absolute -top-4 end-3 rounded-sm border-2 border-[#a83244] bg-[#641E2B]/80 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#f3d6cc] shadow-lg sm:end-6 sm:text-xs"
          aria-hidden="true"
        >
          {copy.intro.stampTop}
        </span>

        {/* Top booking code */}
        <div className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--palette-gold)]/90 sm:text-[11px]">
          <ShieldAlert className="h-3.5 w-3.5 text-[#c84a5b]" />
          <span>{copy.intro.edition}</span>
        </div>

        <h1 className="font-editorial text-4xl font-semibold uppercase tracking-[0.12em] text-[var(--palette-cream)] drop-shadow-[0_6px_26px_rgba(0,0,0,0.8)] sm:text-6xl">
          {pickText(locale, settings.site_title_en, settings.site_title_ar)}
        </h1>

        {/* Booking board divider strip */}
        <div className="my-5 flex w-full items-center gap-3">
          <span className="h-px flex-1 bg-[var(--palette-gold)]/30" />
          <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--palette-gold)]/85">
            {copy.intro.stampBottom}
          </span>
          <span className="h-px flex-1 bg-[var(--palette-gold)]/30" />
        </div>

        <p className="font-editorial max-w-md text-lg italic leading-relaxed text-[var(--palette-cream)]/82 sm:text-xl">
          {pickText(locale, settings.site_subtitle_en, settings.site_subtitle_ar)}
        </p>

        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--palette-gold)]/60">
          {copy.intro.cellLabel}
        </p>

        {/* Primary Unlock Button */}
        <div className="mt-8 flex flex-col items-center gap-3.5">
          <button
            type="button"
            onClick={() => handleProceed(true)}
            disabled={unlocking}
            className="group relative inline-flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-sm border border-[var(--palette-gold)]/80 bg-[var(--palette-burgundy)] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--palette-cream)] shadow-[0_14px_40px_rgba(0,0,0,0.7),0_0_24px_rgba(197,164,109,0.18)] transition duration-300 hover:bg-[#7a2434] hover:shadow-[0_16px_48px_rgba(197,164,109,0.3)] active:scale-[0.98] disabled:opacity-90 sm:px-10 sm:text-sm"
          >
            {unlocking ? (
              <LockOpen className="h-4 w-4 text-[var(--palette-gold)]" />
            ) : (
              <Lock className="h-4 w-4 text-[var(--palette-gold)] transition group-hover:-rotate-12" />
            )}
            <span>
              {unlocking
                ? copy.intro.unlocking
                : pickText(locale, settings.intro_cta_en, settings.intro_cta_ar)}
            </span>
          </button>

          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--palette-cream)]/45">
            {copy.intro.statusLine}
          </p>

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
