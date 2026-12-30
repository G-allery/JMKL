"use client";

import { useEffect, useState } from "react";
import { Feather, Lock, X } from "lucide-react";
import { UI_COPY, isArabicScript, pickOriginal, pickText, toArabicDigits } from "@/lib/i18n";
import { playPaperRustle, playWarmChime } from "@/lib/sound";
import type { FinalLetter, GroupMember, Locale } from "@/lib/types";
import { ArchivalCorners, VintageDivider, WaxSeal } from "./Decorations";

interface FinalLetterSectionProps {
  letter: FinalLetter;
  members: GroupMember[];
  locale: Locale;
  sfxEnabled: boolean;
  allMessagesRead: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

export function FinalLetterSection({
  letter,
  members,
  locale,
  sfxEnabled,
  allMessagesRead,
  onOpenChange,
}: FinalLetterSectionProps) {
  const copy = UI_COPY[locale].final;
  const sealedMember = members.find((m) => m.slot_number === 1);
  const sealCode = sealedMember?.suspect_number || "001";
  const displaySeal = locale === "ar" ? toArabicDigits(sealCode) : sealCode;
  const [opened, setOpened] = useState(false);
  const [showAltVersion, setShowAltVersion] = useState(false);

  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpened(false);
        onOpenChange?.(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, onOpenChange]);

  const handleOpen = () => {
    if (!letter.is_published) return;
    if (sfxEnabled) playWarmChime(0.32);
    setShowAltVersion(false);
    setOpened(true);
    onOpenChange?.(true);
  };

  const handleClose = () => {
    if (sfxEnabled) playPaperRustle(0.24);
    setOpened(false);
    onOpenChange?.(false);
  };

  // Always preserve original writing — never switch based on site EN/AR button
  const hasBothLangs = Boolean(letter.body_en.trim() && letter.body_ar.trim());
  const activeBody =
    showAltVersion && hasBothLangs
      ? letter.body_ar.trim()
      : pickOriginal(letter.body_en, letter.body_ar);
  const activeTitle =
    showAltVersion && hasBothLangs
      ? pickOriginal(letter.title_ar, letter.title_en)
      : pickOriginal(letter.title_en, letter.title_ar);
  const activeClosing =
    showAltVersion && hasBothLangs
      ? pickOriginal(letter.closing_phrase_ar, letter.closing_phrase_en)
      : pickOriginal(letter.closing_phrase_en, letter.closing_phrase_ar);
  const activeSignature =
    showAltVersion && hasBothLangs
      ? pickOriginal(letter.signature_ar, letter.signature_en)
      : pickOriginal(letter.signature_en, letter.signature_ar);
  const activeIsArabic = isArabicScript(activeBody);

  const paragraphs = activeBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="final-letter"
      className="relative overflow-hidden border-y border-[var(--palette-gold)]/25 px-5 py-24 sm:px-8 sm:py-36"
      style={{
        background:
          "linear-gradient(180deg, #100d0d 0%, #261015 50%, #100e0d 100%)",
      }}
    >
      {/* Intimate golden ambient glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl sm:h-[34rem] sm:w-[34rem]"
        style={{
          background:
            "radial-gradient(circle, rgba(197, 164, 109, 0.55) 0%, rgba(100, 30, 43, 0.25) 45%, transparent 72%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--palette-gold)]/45 bg-black/35 px-4 py-1 text-[10px] font-medium uppercase tracking-[0.3em] text-[var(--palette-gold)]">
          <Feather className="h-3.5 w-3.5" />
          <span>{copy.badge}</span>
        </div>

        <h2 className="font-editorial mt-6 text-4xl font-medium tracking-[0.06em] text-[var(--palette-cream)] sm:text-6xl">
          {pickText(locale, letter.section_title_en, letter.section_title_ar)}
        </h2>

        <p className="font-editorial mt-4 text-xl italic text-[var(--palette-gold)]/90 sm:text-2xl">
          {pickText(locale, letter.intro_en, letter.intro_ar)}
        </p>

        <div className="my-7">
          <VintageDivider symbol="✦" />
        </div>

        <p className="mx-auto mb-10 max-w-lg text-xs leading-relaxed text-[var(--palette-cream)]/60 sm:text-sm">
          {allMessagesRead ? copy.hintAfterMessages : copy.hintBeforeMessages}
        </p>

        {/* Distinct Dark-Velvet & Antique Gold Special Envelope */}
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={handleOpen}
            disabled={!letter.is_published}
            className={`group relative w-full overflow-hidden rounded-sm border border-[var(--palette-gold)]/55 p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.75)] transition duration-500 sm:p-12 ${
              letter.is_published
                ? "cursor-pointer hover:-translate-y-1 hover:border-[var(--palette-gold)] hover:shadow-[0_34px_90px_rgba(197,164,109,0.2)]"
                : "cursor-default opacity-85"
            }`}
            style={{
              background:
                "linear-gradient(155deg, #2d1419 0%, #170d10 55%, #1d1510 100%)",
            }}
          >
            <ArchivalCorners className="border-[var(--palette-gold)]/70" />

            {/* Envelope diagonal crease lines */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-35"
              style={{
                borderBottom: "1px solid rgba(197, 164, 109, 0.3)",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background:
                  "linear-gradient(180deg, rgba(197, 164, 109, 0.14), transparent)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-6 transition duration-500 group-hover:scale-105">
                {sealedMember?.portrait_url ? (
                  <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-[var(--palette-gold)] shadow-[0_12px_30px_rgba(0,0,0,0.6)] ring-4 ring-[var(--palette-gold)]/20">
                    <img
                      src={sealedMember.portrait_url}
                      alt={
                        pickOriginal(sealedMember.name_en, sealedMember.name_ar) ||
                        copy.writtenSeparately
                      }
                      loading="lazy"
                      className="h-full w-full object-cover"
                      style={{
                        objectPosition: `${sealedMember.pos_x ?? 50}% ${sealedMember.pos_y ?? 40}%`,
                        transform: `scale(${sealedMember.scale || 1})`,
                      }}
                    />
                  </div>
                ) : (
                  <WaxSeal label={displaySeal} gold size="lg" />
                )}
              </div>

              <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--palette-gold)]/85">
                {copy.writtenSeparately}
              </p>

              {letter.is_published ? (
                <>
                  <h3 className="font-editorial mt-2 text-2xl text-[var(--palette-cream)] sm:text-3xl">
                    {pickOriginal(letter.title_en, letter.title_ar) ||
                      pickOriginal(sealedMember?.name_en, sealedMember?.name_ar) ||
                      pickText(
                        locale,
                        letter.section_title_en,
                        letter.section_title_ar,
                      )}
                  </h3>
                  <span className="mt-7 inline-flex items-center gap-2 rounded-full border border-[var(--palette-gold)]/70 bg-[var(--palette-gold)]/12 px-7 py-3 text-xs font-medium uppercase tracking-[0.24em] text-[var(--palette-gold)] transition group-hover:bg-[var(--palette-gold)] group-hover:text-[#1d1407]">
                    <Feather className="h-3.5 w-3.5" />
                    {copy.openEnvelope}
                  </span>
                </>
              ) : (
                <>
                  <h3 className="font-editorial mt-2 text-2xl text-[var(--palette-cream)]/85">
                    {copy.pendingTitle}
                  </h3>
                  <p className="mt-3 max-w-xs text-xs leading-relaxed text-[var(--palette-cream)]/55">
                    {copy.pendingBody}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--palette-gold)]/60">
                    <Lock className="h-3.5 w-3.5" />
                    {copy.writtenSeparately}
                  </span>
                </>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Intimate Final Letter Reveal Overlay */}
      {opened && letter.is_published && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/90 p-3 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={handleClose}
        >
          <article
            className="animate-final-reveal relative my-auto max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[var(--palette-gold)]/55 bg-[#1b1514] px-6 py-10 text-[var(--palette-cream)] shadow-[0_36px_110px_rgba(0,0,0,0.9)] sm:px-14 sm:py-14"
            style={{
              backgroundImage:
                "radial-gradient(ellipse at 50% 0%, rgba(197, 164, 109, 0.14), transparent 60%), radial-gradient(ellipse at 50% 100%, rgba(100, 30, 43, 0.25), transparent 60%)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <ArchivalCorners className="border-[var(--palette-gold)]/45" />

            <div className="mb-8 flex items-center justify-between gap-3 border-b border-[var(--palette-gold)]/20 pb-5">
              <div className="flex items-center gap-3">
                <WaxSeal label={displaySeal} gold size="sm" />
                <span className="text-[10px] uppercase tracking-[0.28em] text-[var(--palette-gold)]">
                  {copy.writtenSeparately}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {hasBothLangs && (
                  <button
                    type="button"
                    onClick={() => setShowAltVersion((v) => !v)}
                    className="rounded-full border border-[var(--palette-gold)]/40 px-3 py-1 text-[11px] text-[var(--palette-gold)] transition hover:bg-[var(--palette-gold)] hover:text-[#1b1514]"
                  >
                    {showAltVersion ? copy.readPrimaryLang : copy.readAltLang}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--palette-gold)]/30 text-[var(--palette-cream)]/80 transition hover:border-[var(--palette-gold)] hover:text-[var(--palette-gold)]"
                  aria-label={copy.closeLetter}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {letter.photo_url && (
              <div className="mx-auto mb-8 max-w-sm rounded-[2px] border border-[var(--palette-gold)]/35 bg-black/35 p-2 shadow-xl">
                <img
                  src={letter.photo_url}
                  alt=""
                  className="max-h-72 w-full object-cover"
                />
              </div>
            )}

            {activeTitle && (
              <h3
                dir={isArabicScript(activeTitle) ? "rtl" : "ltr"}
                className={`mb-7 text-3xl font-medium text-[var(--palette-gold)] sm:text-4xl ${
                  isArabicScript(activeTitle)
                    ? "lang-ar-serif text-right"
                    : "lang-en-serif text-center"
                }`}
              >
                {activeTitle}
              </h3>
            )}

            <div
              className={`space-y-6 text-base leading-[2] text-[var(--palette-cream)]/88 sm:text-[18px] ${
                activeIsArabic ? "lang-ar-text" : "lang-en-text"
              }`}
              dir={activeIsArabic ? "rtl" : "ltr"}
            >
              {paragraphs.map((paragraph, i) => (
                <p key={i} className="whitespace-pre-wrap">
                  {paragraph}
                </p>
              ))}
            </div>

            {activeClosing && (
              <p
                dir={isArabicScript(activeClosing) ? "rtl" : "ltr"}
                className={`mt-10 italic text-[var(--palette-gold)]/90 text-xl sm:text-2xl ${
                  isArabicScript(activeClosing)
                    ? "lang-ar-serif text-right"
                    : "lang-en-serif text-center"
                }`}
              >
                {activeClosing}
              </p>
            )}

            {activeSignature && (
              <div
                className={`mt-6 border-t border-[var(--palette-gold)]/20 pt-6 ${
                  activeIsArabic ? "text-left" : "text-right"
                }`}
              >
                <p
                  dir={isArabicScript(activeSignature) ? "rtl" : "ltr"}
                  className={`text-3xl text-[var(--palette-gold)] ${
                    isArabicScript(activeSignature)
                      ? "lang-ar-serif"
                      : "font-handwriting"
                  }`}
                >
                  — {activeSignature}
                </p>
              </div>
            )}

            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full border border-[var(--palette-gold)]/45 px-7 py-2.5 text-xs uppercase tracking-[0.22em] text-[var(--palette-gold)] transition hover:bg-[var(--palette-gold)] hover:text-[#1b1514]"
              >
                {copy.closeLetter}
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
