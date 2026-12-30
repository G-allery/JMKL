"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Clock,
  Download,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { downloadGroupMemory } from "@/lib/downloadGroupPhoto";
import { UI_COPY, pickText, toArabicDigits } from "@/lib/i18n";
import { playWarmChime } from "@/lib/sound";
import type {
  AppearanceSettings,
  GroupMember,
  GroupPhotoConfig,
  Locale,
  SiteSettings,
} from "@/lib/types";
import { FireworksCanvas } from "./FireworksCanvas";
import { FairyLights, VintageDivider } from "./Decorations";

interface NewYearSectionProps {
  settings: SiteSettings;
  groupPhoto: GroupPhotoConfig;
  members: GroupMember[];
  appearance: AppearanceSettings;
  locale: Locale;
  sfxEnabled: boolean;
  onReplayIntro: () => void;
}

interface TimeParts {
  isPast: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeParts(targetIso: string): TimeParts {
  const targetMs = new Date(targetIso).getTime();
  const nowMs = Date.now();
  if (Number.isNaN(targetMs)) {
    return { isPast: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = targetMs - nowMs;
  const isPast = diff <= 0;
  const abs = Math.abs(diff);
  const days = Math.floor(abs / 86_400_000);
  const hours = Math.floor((abs % 86_400_000) / 3_600_000);
  const minutes = Math.floor((abs % 3_600_000) / 60_000);
  const seconds = Math.floor((abs % 60_000) / 1_000);
  return { isPast, days, hours, minutes, seconds };
}

export function NewYearSection({
  settings,
  groupPhoto,
  members,
  appearance,
  locale,
  sfxEnabled,
  onReplayIntro,
}: NewYearSectionProps) {
  const copy = UI_COPY[locale].newYear;
  const footerRef = useRef<HTMLElement | null>(null);
  const [time, setTime] = useState<TimeParts | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [launchCoords, setLaunchCoords] = useState<{
    x: number;
    y: number;
    seq: number;
  } | null>(null);
  const [cheer, setCheer] = useState<string | null>(null);
  const [downloadState, setDownloadState] = useState<
    "idle" | "working" | "done" | "empty" | "error"
  >("idle");

  useEffect(() => {
    const tick = () => setTime(computeTimeParts(settings.target_new_year_at));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [settings.target_new_year_at]);

  const formatPad = (n: number) => {
    const s = String(n).padStart(2, "0");
    return locale === "ar" ? toArabicDigits(s) : s;
  };

  const triggerCelebration = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBurstKey((k) => k + 1);
    const cheers = copy.fireworksCheers;
    setCheer(cheers[burstKey % cheers.length]);
    setTimeout(() => setCheer(null), 2600);
    if (sfxEnabled) playWarmChime(0.32);
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!appearance.enable_fireworks || appearance.calm_animations) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a")) return;
    const rect = footerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setLaunchCoords((prev) => ({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      seq: (prev?.seq ?? 0) + 1,
    }));
  };

  const handleDownloadMemory = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloadState === "working") return;
    setDownloadState("working");
    try {
      const result = await downloadGroupMemory({
        groupPhoto,
        members,
        settings,
      });
      if (result === "downloaded") {
        setDownloadState("done");
      } else if (result === "opened") {
        setDownloadState("error");
      } else {
        setDownloadState("empty");
      }
    } catch {
      setDownloadState("error");
    }
    setTimeout(() => setDownloadState("idle"), 3500);
  };

  const hasGroupMedia = Boolean(
    groupPhoto.complete_photo_url || members.some((m) => Boolean(m.portrait_url)),
  );

  return (
    <footer
      ref={footerRef}
      id="new-year"
      onClick={handleSkyClick}
      className={`relative overflow-hidden bg-[#0e0c0b] px-5 pb-16 pt-20 text-center sm:px-8 sm:pt-28 ${
        appearance.enable_fireworks && !appearance.calm_animations
          ? "cursor-crosshair"
          : ""
      }`}
    >
      {appearance.new_year_background_url ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-22"
          aria-hidden="true"
        >
          <img
            src={appearance.new_year_background_url}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0e0c0b]/80 via-[#0e0c0b]/60 to-[#0e0c0b]" />
        </div>
      ) : (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 25%, rgba(197, 164, 109, 0.16), transparent 55%), radial-gradient(ellipse at 15% 80%, rgba(24, 61, 50, 0.3), transparent 55%), radial-gradient(ellipse at 85% 80%, rgba(100, 30, 43, 0.28), transparent 55%)",
          }}
          aria-hidden="true"
        />
      )}

      <FireworksCanvas
        enabled={appearance.enable_fireworks}
        calm={appearance.calm_animations}
        burstKey={burstKey}
        active={Boolean(time?.isPast)}
        sfxEnabled={sfxEnabled}
        launchCoords={launchCoords}
      />

      <div className="relative z-10 mx-auto max-w-4xl">
        <FairyLights enabled={appearance.enable_fairy_lights} />

        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--palette-gold)]/35 bg-black/35 px-4 py-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[var(--palette-gold)]">
          <Clock className="h-3.5 w-3.5" />
          <span>{copy.badge}</span>
        </div>

        <h2 className="font-editorial mt-5 text-3xl font-medium text-[var(--palette-cream)] sm:text-5xl md:text-6xl">
          {pickText(
            locale,
            settings.new_year_title_en,
            settings.new_year_title_ar,
          )}
        </h2>

        {/* 2026 -> 2027 Transition centerpiece */}
        <div className="mt-8 flex items-center justify-center gap-5 sm:gap-8">
          <span className="font-editorial text-4xl font-light text-[var(--palette-cream)]/35 line-through decoration-[var(--palette-gold)]/45 sm:text-6xl">
            {locale === "ar" ? toArabicDigits("2026") : "2026"}
          </span>
          <span className="text-[var(--palette-gold)]">→</span>
          <span className="font-editorial bg-gradient-to-b from-[#f3e2bc] via-[var(--palette-gold)] to-[#8c6b36] bg-clip-text text-5xl font-semibold text-transparent drop-shadow-[0_0_24px_rgba(197,164,109,0.3)] sm:text-7xl">
            {locale === "ar"
              ? toArabicDigits(settings.display_year_label || "2027")
              : settings.display_year_label || "2027"}
          </span>
        </div>

        {/* Midnight Clock / Time Capsule Counter */}
        {time && (
          <div className="mx-auto mt-10 max-w-xl rounded-sm border border-[var(--palette-gold)]/30 bg-black/45 p-6 backdrop-blur-sm sm:p-8">
            <p className="mb-5 text-[11px] uppercase tracking-[0.24em] text-[var(--palette-gold)]/85">
              {time.isPast ? copy.sinceTitle : copy.countdownTitle}
            </p>
            <div className="grid grid-cols-4 gap-3 sm:gap-5">
              {[
                { label: copy.days, val: formatPad(time.days) },
                { label: copy.hours, val: formatPad(time.hours) },
                { label: copy.minutes, val: formatPad(time.minutes) },
                { label: copy.seconds, val: formatPad(time.seconds) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-sm border border-[var(--palette-gold)]/20 bg-[#171412]/90 px-2 py-3.5 sm:py-5"
                >
                  <div className="font-editorial text-3xl font-semibold tabular-nums text-[var(--palette-cream)] sm:text-5xl">
                    {item.val}
                  </div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[var(--palette-gold)]/70">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
            {time.isPast && (
              <p className="mt-4 text-xs text-[var(--palette-cream)]/60">
                {copy.foreverNote}
              </p>
            )}
          </div>
        )}

        <p className="font-editorial mx-auto mt-10 max-w-2xl text-xl italic leading-relaxed text-[var(--palette-cream)]/82 sm:text-2xl">
          “
          {pickText(
            locale,
            settings.new_year_quote_en,
            settings.new_year_quote_ar,
          )}
          ”
        </p>

        <div className="my-7">
          <VintageDivider symbol="✦" />
        </div>

        {/* Final Greeting */}
        <h3 className="font-editorial text-3xl font-semibold tracking-[0.1em] text-[var(--palette-gold)] sm:text-5xl">
          {pickText(
            locale,
            settings.new_year_greeting_en,
            settings.new_year_greeting_ar,
          )}
        </h3>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--palette-cream)]/72 sm:text-base">
          {pickText(
            locale,
            settings.new_year_body_en,
            settings.new_year_body_ar,
          )}
        </p>

        {/* Fireworks Celebration Button + Interactive Cheer */}
        {appearance.enable_fireworks && !appearance.calm_animations && (
          <div className="mt-9 flex flex-col items-center gap-3">
            {cheer && (
              <p className="animate-fade-in-up font-editorial text-2xl italic text-[#f5d694] drop-shadow-[0_0_18px_rgba(245,214,148,0.5)]">
                {cheer}
              </p>
            )}
            <button
              type="button"
              onClick={triggerCelebration}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full border border-[var(--palette-gold)]/75 bg-[var(--palette-burgundy)] px-8 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--palette-cream)] shadow-[0_12px_34px_rgba(0,0,0,0.55),0_0_24px_rgba(197,164,109,0.2)] transition hover:scale-105 hover:brightness-110 active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-[var(--palette-gold)]" />
              <span>{copy.fireworksBtn}</span>
            </button>
            <span className="text-[11px] tracking-wide text-[var(--palette-cream)]/45">
              {copy.fireworksHint}
            </span>
          </div>
        )}

        {/* Download the Group Photo as a Memory Keepsake Card */}
        <div className="mx-auto mt-14 max-w-lg rounded-sm border border-[var(--palette-gold)]/35 bg-[#171311]/88 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--palette-gold)]/45 bg-[var(--palette-forest)]/45 text-[var(--palette-gold)]">
            <Camera className="h-5 w-5" />
          </div>
          <h4 className="font-editorial text-2xl text-[var(--palette-cream)]">
            {copy.downloadCardTitle}
          </h4>
          <p className="mt-2 text-xs leading-relaxed text-[var(--palette-cream)]/68 sm:text-sm">
            {copy.downloadCardBody}
          </p>

          <button
            type="button"
            onClick={handleDownloadMemory}
            disabled={downloadState === "working"}
            className="mt-5 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[var(--palette-gold)]/65 bg-[var(--palette-forest)] px-7 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[var(--palette-cream)] transition hover:brightness-110 active:scale-95 disabled:opacity-60"
          >
            {downloadState === "working" ? (
              <Loader2 className="h-4 w-4 animate-spin text-[var(--palette-gold)]" />
            ) : downloadState === "done" ? (
              <Check className="h-4 w-4 text-[var(--palette-gold)]" />
            ) : (
              <Download className="h-4 w-4 text-[var(--palette-gold)]" />
            )}
            <span>
              {downloadState === "working"
                ? copy.downloading
                : downloadState === "done"
                  ? copy.downloaded
                  : copy.downloadBtn}
            </span>
          </button>

          {downloadState === "empty" && (
            <p className="mt-3 text-[11px] text-[var(--palette-gold)]/75">
              {copy.downloadEmpty}
            </p>
          )}
          {downloadState === "error" && (
            <p className="mt-3 text-[11px] text-[var(--palette-gold)]/75">
              {copy.downloadError}
            </p>
          )}
          {!hasGroupMedia && downloadState === "idle" && (
            <p className="mt-3 text-[11px] text-[var(--palette-cream)]/42">
              {copy.downloadEmpty}
            </p>
          )}
        </div>

        {/* Quiet Footer Bar — NO public Admin link */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--palette-gold)]/15 pt-8 text-xs text-[var(--palette-cream)]/48">
          <p>{copy.footerTag}</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReplayIntro();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[var(--palette-gold)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{copy.replayIntro}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
