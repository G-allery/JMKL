"use client";

import { ArrowDown, Camera, Mail, Sparkles } from "lucide-react";
import { UI_COPY, pickText } from "@/lib/i18n";
import type {
  AppearanceSettings,
  GroupMember,
  GroupPhotoConfig,
  Locale,
  SiteSettings,
} from "@/lib/types";
import { ArchivalCorners, FairyLights, VintageDivider } from "./Decorations";

interface HeroScrapbookProps {
  settings: SiteSettings;
  groupPhoto: GroupPhotoConfig;
  members: GroupMember[];
  appearance: AppearanceSettings;
  locale: Locale;
}

export function HeroScrapbook({
  settings,
  groupPhoto,
  members,
  appearance,
  locale,
}: HeroScrapbookProps) {
  const copy = UI_COPY[locale].hero;
  const uploadedPortraits = members.filter((m) => m.portrait_url);

  const heroImageUrl = groupPhoto.complete_photo_url;

  return (
    <section
      id="home"
      className="relative overflow-hidden px-5 pb-20 pt-24 sm:px-8 sm:pb-28 sm:pt-28"
    >
      {appearance.hero_background_url ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-18"
          aria-hidden="true"
        >
          <img
            src={appearance.hero_background_url}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--palette-charcoal)]/60 via-[var(--palette-charcoal)]/75 to-[var(--palette-charcoal)]" />
        </div>
      ) : null}

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
        <FairyLights enabled={appearance.enable_fairy_lights} />

        {/* Edition badge */}
        <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[var(--palette-gold)]/35 bg-[var(--palette-forest)]/45 px-4 py-1.5 text-[11px] uppercase tracking-[0.24em] text-[var(--palette-gold)] backdrop-blur-sm">
          <Sparkles className="h-3 w-3" />
          <span>
            {(() => {
              const badge = pickText(
                locale,
                settings.hero_badge_en,
                settings.hero_badge_ar,
              );
              if (badge === "Christmas & New Year 2027") return "New Year 2027";
              if (badge === "عيد الميلاد ورأس السنة ٢٠٢٧") return "رأس السنة ٢٠٢٧";
              return badge;
            })()}
          </span>
        </div>

        <h1 className="font-editorial mt-6 max-w-3xl text-4xl font-medium leading-[1.08] text-[var(--palette-cream)] sm:text-6xl md:text-7xl">
          {pickText(locale, settings.hero_heading_en, settings.hero_heading_ar)}
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--palette-cream)]/78 sm:text-lg">
          {pickText(locale, settings.hero_body_en, settings.hero_body_ar)}
        </p>

        <div className="my-5 w-full max-w-xs">
          <VintageDivider symbol="VIII" />
        </div>

        {/* Centerpiece scrapbook photograph frame */}
        <div className="relative mt-2 w-full max-w-4xl">
          {/* Subtle decorative paper backing */}
          <div
            className="pointer-events-none absolute -inset-2 rounded-sm bg-[var(--palette-cream)]/8 shadow-2xl -rotate-1 sm:-inset-3"
            aria-hidden="true"
          />

          <div className="relative rounded-sm border border-[var(--palette-gold)]/30 bg-[var(--palette-cream)] p-2.5 shadow-[0_24px_64px_rgba(0,0,0,0.65)] sm:p-4">
            <ArchivalCorners />

            {/* Top tape strip accent */}
            <span
              className="pointer-events-none absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-1 bg-[var(--palette-gold)]/30 backdrop-blur-[1px]"
              aria-hidden="true"
            />

            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1e1b18] sm:aspect-[16/9]">
              {heroImageUrl ? (
                <img
                  src={heroImageUrl}
                  alt={pickText(
                    locale,
                    settings.group_name_en,
                    settings.group_name_ar,
                  )}
                  className="h-full w-full object-cover"
                />
              ) : uploadedPortraits.length > 0 ? (
                <div className="grid h-full w-full grid-cols-4 grid-rows-2 gap-1 bg-[#12100e] p-1 sm:gap-2 sm:p-2">
                  {members.map((m) => (
                    <div
                      key={m.id}
                      className="relative overflow-hidden bg-[#24201c]"
                    >
                      {m.portrait_url ? (
                        <img
                          src={m.portrait_url}
                          alt={
                            pickText(locale, m.name_en, m.name_ar) ||
                            `Member ${m.slot_number}`
                          }
                          className="h-full w-full object-cover"
                          style={{
                            objectPosition: `${m.pos_x}% ${m.pos_y}%`,
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[var(--palette-gold)]/35">
                          <span className="font-editorial text-lg">
                            {m.slot_number}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="lineup-wall flex h-full w-full flex-col items-center justify-center px-6 text-center">
                  <div className="mb-4 flex items-center justify-center -space-x-2 rtl:space-x-reverse">
                    {Array.from({ length: 8 }, (_, idx) => (
                      <span
                        key={idx}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--palette-gold)]/40 bg-[var(--palette-charcoal)]/80 font-editorial text-xs text-[var(--palette-gold)] shadow-md sm:h-11 sm:w-11 sm:text-sm"
                      >
                        {idx + 1}
                      </span>
                    ))}
                  </div>
                  <p className="font-editorial text-xl text-[var(--palette-cream)]/90 sm:text-2xl">
                    {copy.frameEmptyTitle}
                  </p>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--palette-cream)]/60 sm:text-sm">
                    {copy.frameEmptyBody}
                  </p>
                </div>
              )}
            </div>

            {/* Polaroid-style caption bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3 text-start text-[var(--palette-charcoal)] sm:pt-4">
              <p className="font-handwriting text-lg text-[var(--palette-burgundy)] sm:text-xl">
                {copy.capsuleNote}
              </p>
              <span className="border border-[var(--palette-burgundy)]/35 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--palette-burgundy)]/80">
                {copy.stampLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation stamps */}
        <div className="mt-10 flex w-full max-w-2xl flex-wrap items-center justify-center gap-3">
          <a
            href="#lineup"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--palette-gold)]/45 bg-[var(--palette-burgundy)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--palette-cream)] transition hover:brightness-110 active:scale-95"
          >
            <ArrowDown className="h-3.5 w-3.5 text-[var(--palette-gold)]" />
            {copy.exploreLineup}
          </a>
          <a
            href="#memories"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--palette-gold)]/35 bg-[var(--palette-forest)]/60 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--palette-cream)] transition hover:border-[var(--palette-gold)] hover:bg-[var(--palette-forest)] active:scale-95"
          >
            <Camera className="h-3.5 w-3.5 text-[var(--palette-gold)]" />
            {copy.exploreMemories}
          </a>
          <a
            href="#messages"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--palette-gold)]/35 bg-transparent px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--palette-cream)]/90 transition hover:border-[var(--palette-gold)] hover:text-[var(--palette-gold)] active:scale-95"
          >
            <Mail className="h-3.5 w-3.5 text-[var(--palette-gold)]" />
            {copy.exploreMessages}
          </a>
        </div>
      </div>
    </section>
  );
}
