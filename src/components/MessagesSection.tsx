"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Check, Mail, MailOpen, X } from "lucide-react";
import { UI_COPY, pickText, toArabicDigits } from "@/lib/i18n";
import { playPaperRustle, playSealBreak } from "@/lib/sound";
import type { GroupMessage, Locale, SiteSettings } from "@/lib/types";
import { VintageDivider, WaxSeal } from "./Decorations";

interface MessagesSectionProps {
  settings: SiteSettings;
  messages: GroupMessage[];
  locale: Locale;
  sfxEnabled: boolean;
  readIds: string[];
  onMarkRead: (id: string) => void;
}

export function MessagesSection({
  settings,
  messages,
  locale,
  sfxEnabled,
  readIds,
  onMarkRead,
}: MessagesSectionProps) {
  const copy = UI_COPY[locale].messages;
  const [active, setActive] = useState<GroupMessage | null>(null);
  const [letterLang, setLetterLang] = useState<Locale>(locale);

  const publishedCount = messages.filter((m) => m.is_published).length;
  const readPublishedCount = messages.filter(
    (m) => m.is_published && readIds.includes(m.id),
  ).length;

  useEffect(() => {
    setLetterLang(locale);
  }, [locale]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const openMessage = (m: GroupMessage) => {
    if (!m.is_published) return;
    if (sfxEnabled) playSealBreak(0.28);
    setLetterLang(locale);
    setActive(m);
    onMarkRead(m.id);
  };

  const closeMessage = () => {
    if (sfxEnabled) playPaperRustle(0.22);
    setActive(null);
  };

  const formatNum = (val: string | number) =>
    locale === "ar" ? toArabicDigits(val) : String(val);

  const getAuthor = (m: GroupMessage) =>
    pickText(locale, m.author_name_en, m.author_name_ar) ||
    UI_COPY[locale].lineup.memberPlaceholder(m.slot_number);

  const hasBothLangs = (m: GroupMessage) =>
    Boolean(m.body_en.trim() && m.body_ar.trim());

  const activeBody = active
    ? letterLang === "ar"
      ? active.body_ar.trim() || active.body_en.trim()
      : active.body_en.trim() || active.body_ar.trim()
    : "";

  const activeIsArabic = active
    ? letterLang === "ar"
      ? Boolean(active.body_ar.trim())
      : !active.body_en.trim() && Boolean(active.body_ar.trim())
    : false;

  return (
    <section
      id="messages"
      className="relative overflow-hidden border-t border-[var(--palette-gold)]/15 bg-[#191614] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background:
            "radial-gradient(ellipse at 20% 20%, rgba(100, 30, 43, 0.4), transparent 55%), radial-gradient(ellipse at 80% 80%, rgba(24, 61, 50, 0.45), transparent 55%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--palette-gold)]/35 bg-[var(--palette-burgundy)]/35 px-4 py-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[var(--palette-gold)]">
            <Mail className="h-3.5 w-3.5" />
            <span>{copy.badge}</span>
          </div>

          <h2 className="font-editorial mt-5 text-3xl font-medium text-[var(--palette-cream)] sm:text-5xl md:text-6xl">
            {pickText(
              locale,
              settings.messages_title_en,
              settings.messages_title_ar,
            )}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[var(--palette-cream)]/74 sm:text-base">
            {pickText(
              locale,
              settings.messages_subtitle_en,
              settings.messages_subtitle_ar,
            )}
          </p>

          <div className="mt-4">
            <VintageDivider symbol="✉" />
          </div>

          {publishedCount > 0 && (
            <p className="mt-2 text-xs tracking-widest text-[var(--palette-gold)]/80 uppercase">
              {copy.progress(readPublishedCount, publishedCount)}
            </p>
          )}
        </div>

        {/* 8 Equal-Importance Envelope Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {messages.slice(0, 8).map((m, idx) => {
            const isRead = readIds.includes(m.id);
            const author = getAuthor(m);
            const letterTitle = pickText(locale, m.title_en, m.title_ar);

            return (
              <div
                key={m.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-sm border p-5 transition duration-300 ${
                  m.is_published
                    ? "paper-texture border-[var(--palette-gold)]/45 text-[var(--palette-charcoal)] shadow-[0_14px_34px_rgba(0,0,0,0.45)] hover:-translate-y-1.5 hover:shadow-[0_22px_48px_rgba(0,0,0,0.6)]"
                    : "border-dashed border-[var(--palette-gold)]/25 bg-[#201c19]/80 text-[var(--palette-cream)]/65"
                }`}
              >
                {/* Decorative envelope flap triangle */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-14 opacity-18"
                  style={{
                    background: `linear-gradient(180deg, ${m.accent_color}, transparent)`,
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  }}
                  aria-hidden="true"
                />

                {/* Top stamp & read badge */}
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest ${
                      m.is_published
                        ? "border-[var(--palette-burgundy)]/30 text-[var(--palette-burgundy)]"
                        : "border-[var(--palette-gold)]/25 text-[var(--palette-gold)]/60"
                    }`}
                  >
                    {formatNum(String(idx + 1).padStart(2, "0"))}
                  </span>

                  {m.is_published && isRead && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--palette-forest)]/12 px-2 py-0.5 text-[10px] font-medium text-[var(--palette-forest)]">
                      <Check className="h-3 w-3" />
                      {copy.opened}
                    </span>
                  )}
                </div>

                {/* Center seal + author */}
                <div className="relative z-10 my-6 flex flex-col items-center text-center">
                  <div className="relative mb-4">
                    {m.photo_url ? (
                      <div
                        className="relative h-16 w-16 overflow-hidden rounded-full border-2 shadow-md"
                        style={{ borderColor: m.accent_color }}
                      >
                        <img
                          src={m.photo_url}
                          alt={author}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <WaxSeal
                        label={formatNum(m.seal_label || String(idx + 1).padStart(2, "0"))}
                        color={m.accent_color}
                        size="md"
                      />
                    )}
                  </div>

                  <h3
                    className={`font-editorial text-2xl font-semibold ${
                      m.is_published
                        ? "text-[var(--palette-charcoal)]"
                        : "text-[var(--palette-cream)]/80"
                    }`}
                  >
                    {author}
                  </h3>

                  {m.is_published && letterTitle && (
                    <p className="mt-1 line-clamp-1 font-handwriting text-base text-[var(--palette-burgundy)]">
                      {letterTitle}
                    </p>
                  )}

                  {!m.is_published && (
                    <p className="mt-2 text-xs leading-relaxed text-[var(--palette-cream)]/48">
                      {copy.sealedPending}
                    </p>
                  )}
                </div>

                {/* Action button */}
                <div className="relative z-10 mt-auto">
                  {m.is_published ? (
                    <button
                      type="button"
                      onClick={() => openMessage(m)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--palette-cream)] shadow-sm transition hover:brightness-110 active:scale-[0.98]"
                      style={{ backgroundColor: m.accent_color }}
                    >
                      {isRead ? (
                        <MailOpen className="h-4 w-4 text-[var(--palette-gold)]" />
                      ) : (
                        <Mail className="h-4 w-4 text-[var(--palette-gold)]" />
                      )}
                      <span>{copy.openLetter}</span>
                    </button>
                  ) : (
                    <div className="flex min-h-[40px] items-center justify-center rounded-sm border border-[var(--palette-gold)]/20 text-[10px] uppercase tracking-[0.18em] text-[var(--palette-cream)]/40">
                      {copy.awaitingTitle}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* All read gentle nudge toward Final Letter */}
        {publishedCount > 0 && readPublishedCount === publishedCount && (
          <div className="mt-12 flex flex-col items-center text-center animate-fade-in-up">
            <p className="font-editorial text-lg italic text-[var(--palette-gold)]">
              {copy.allReadHint}
            </p>
            <a
              href="#final-letter"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--palette-gold)]/55 px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[var(--palette-cream)] transition hover:bg-[var(--palette-gold)]/15"
            >
              <span>{copy.goToFinal}</span>
              <ArrowDown className="h-3.5 w-3.5 text-[var(--palette-gold)]" />
            </a>
          </div>
        )}
      </div>

      {/* Handwritten Vintage Letter Modal */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={closeMessage}
        >
          <article
            className="animate-letter-unfold paper-ruled relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[var(--palette-gold)]/55 px-6 py-8 text-[var(--palette-charcoal)] shadow-[0_32px_90px_rgba(0,0,0,0.8)] sm:px-12 sm:py-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top stamp & close */}
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-[var(--palette-burgundy)]/20 pb-4">
              <div className="flex items-center gap-3">
                <WaxSeal
                  label={formatNum(active.seal_label || String(active.slot_number).padStart(2, "0"))}
                  color={active.accent_color}
                  size="sm"
                />
                <div className="text-start">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--palette-burgundy)]/80">
                    {copy.letterOf(active.slot_number)}
                  </p>
                  <h3 className="font-editorial text-xl font-semibold text-[var(--palette-charcoal)] sm:text-2xl">
                    {getAuthor(active)}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {hasBothLangs(active) && (
                  <button
                    type="button"
                    onClick={() =>
                      setLetterLang((l) => (l === "en" ? "ar" : "en"))
                    }
                    className="rounded-full border border-[var(--palette-burgundy)]/30 bg-white/50 px-3 py-1 text-[11px] font-medium text-[var(--palette-burgundy)] transition hover:bg-[var(--palette-burgundy)] hover:text-[var(--palette-cream)]"
                  >
                    {letterLang === "en" ? copy.readAltLang : copy.readPrimaryLang}
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeMessage}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--palette-charcoal)]/20 text-[var(--palette-charcoal)]/75 transition hover:bg-[var(--palette-burgundy)] hover:text-[var(--palette-cream)]"
                  aria-label={copy.closeLetter}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Optional photo tucked inside letter */}
            {active.photo_url && (
              <div className="mx-auto mb-7 max-w-xs -rotate-1 rounded-[2px] bg-white p-2 pb-5 shadow-md sm:float-end sm:mb-4 sm:ms-6 sm:w-44">
                <img
                  src={active.photo_url}
                  alt={getAuthor(active)}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            )}

            {/* Optional title */}
            {(active.title_en || active.title_ar) && (
              <h4
                className={`mb-5 text-2xl font-semibold text-[var(--palette-burgundy)] sm:text-3xl ${
                  activeIsArabic ? "lang-ar-serif text-right" : "lang-en-serif text-left"
                }`}
              >
                {letterLang === "ar"
                  ? active.title_ar || active.title_en
                  : active.title_en || active.title_ar}
              </h4>
            )}

            {/* Preserved original writing */}
            <div
              className={`space-y-4 whitespace-pre-wrap text-base leading-[1.9] text-[var(--palette-charcoal)]/90 sm:text-[17px] ${
                activeIsArabic ? "lang-ar-text" : "lang-en-text"
              }`}
              dir={activeIsArabic ? "rtl" : "ltr"}
            >
              {activeBody}
            </div>

            {/* Optional signature */}
            {(active.signature_en || active.signature_ar) && (
              <div
                className={`clear-both mt-10 border-t border-[var(--palette-burgundy)]/15 pt-5 ${
                  activeIsArabic ? "text-left" : "text-right"
                }`}
              >
                <p
                  className={`text-2xl text-[var(--palette-burgundy)] sm:text-3xl ${
                    activeIsArabic ? "lang-ar-serif" : "font-handwriting"
                  }`}
                >
                  —{" "}
                  {letterLang === "ar"
                    ? active.signature_ar || active.signature_en
                    : active.signature_en || active.signature_ar}
                </p>
              </div>
            )}

            <div className="clear-both mt-8 flex justify-center">
              <button
                type="button"
                onClick={closeMessage}
                className="rounded-full border border-[var(--palette-burgundy)]/35 px-6 py-2 text-xs uppercase tracking-[0.2em] text-[var(--palette-burgundy)] transition hover:bg-[var(--palette-burgundy)] hover:text-[var(--palette-cream)]"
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
