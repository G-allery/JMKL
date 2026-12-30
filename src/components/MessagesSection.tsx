"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Check, Feather, Mail, MailOpen, X } from "lucide-react";
import {
  UI_COPY,
  isArabicScript,
  pickOriginal,
  pickText,
  toArabicDigits,
} from "@/lib/i18n";
import { playPaperRustle, playSealBreak } from "@/lib/sound";
import type {
  GroupMember,
  GroupMessage,
  Locale,
  SiteSettings,
} from "@/lib/types";
import { VintageDivider, WaxSeal } from "./Decorations";

interface MessagesSectionProps {
  settings: SiteSettings;
  members: GroupMember[];
  messages: GroupMessage[];
  locale: Locale;
  sfxEnabled: boolean;
  readIds: string[];
  onMarkRead: (id: string) => void;
}

export function MessagesSection({
  settings,
  members,
  messages,
  locale,
  sfxEnabled,
  readIds,
  onMarkRead,
}: MessagesSectionProps) {
  const copy = UI_COPY[locale].messages;
  const [active, setActive] = useState<GroupMessage | null>(null);
  const [showAltVersion, setShowAltVersion] = useState(false);

  const sevenMessages = messages.slice(0, 7);
  const publishedCount = sevenMessages.filter((m) => m.is_published).length;
  const readPublishedCount = sevenMessages.filter(
    (m) => m.is_published && readIds.includes(m.id),
  ).length;

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  // Map letter slot 1..7 -> member slot 2..8 (Suspect #001 is reserved for the sealed Final Letter)
  const matchMember = (m: GroupMessage): GroupMember | undefined => {
    if (m.member_id && !m.member_id.startsWith("slot-")) {
      const explicit = members.find((x) => x.id === m.member_id);
      if (explicit) return explicit;
    }
    const targetSlot = m.slot_number + 1;
    return members.find((x) => x.slot_number === targetSlot);
  };

  const sealedMember = members.find((x) => x.slot_number === 1);

  const getSuspectCode = (m: GroupMessage) => {
    const member = matchMember(m);
    return member?.suspect_number || String(m.slot_number + 1).padStart(3, "0");
  };

  // Use the member's portrait from the lineup (or optional message photo override)
  const getAvatar = (m: GroupMessage) => {
    const member = matchMember(m);
    if (m.photo_url) {
      return {
        url: m.photo_url,
        posX: 50,
        posY: 40,
        scale: 1,
      };
    }
    if (member?.portrait_url) {
      return {
        url: member.portrait_url,
        posX: member.pos_x ?? 50,
        posY: member.pos_y ?? 40,
        scale: member.scale ?? 1,
      };
    }
    return null;
  };

  // Preserve original author name regardless of website language switcher
  const getAuthor = (m: GroupMessage) => {
    const member = matchMember(m);
    return (
      pickOriginal(m.author_name_en, m.author_name_ar) ||
      pickOriginal(member?.name_en, member?.name_ar) ||
      UI_COPY[locale].lineup.memberPlaceholder(m.slot_number + 1)
    );
  };

  const openMessage = (m: GroupMessage) => {
    if (!m.is_published) return;
    if (sfxEnabled) playSealBreak(0.28);
    setShowAltVersion(false);
    setActive(m);
    onMarkRead(m.id);
  };

  const closeMessage = () => {
    if (sfxEnabled) playPaperRustle(0.22);
    setActive(null);
  };

  const formatNum = (val: string | number) =>
    locale === "ar" ? toArabicDigits(val) : String(val);

  const activeHasAlt = active
    ? Boolean(active.body_en.trim() && active.body_ar.trim())
    : false;

  // Always preserve original writing — never auto-switch based on site language!
  const activeBody = active
    ? showAltVersion && activeHasAlt
      ? active.body_ar.trim()
      : pickOriginal(active.body_en, active.body_ar)
    : "";

  const activeTitle = active
    ? showAltVersion && activeHasAlt
      ? pickOriginal(active.title_ar, active.title_en)
      : pickOriginal(active.title_en, active.title_ar)
    : "";

  const activeSignature = active
    ? showAltVersion && activeHasAlt
      ? pickOriginal(active.signature_ar, active.signature_en)
      : pickOriginal(active.signature_en, active.signature_ar)
    : "";

  const activeIsArabic = isArabicScript(activeBody);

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
            <p className="mt-2 text-xs uppercase tracking-widest text-[var(--palette-gold)]/80">
              {copy.progress(readPublishedCount, publishedCount)}
            </p>
          )}
        </div>

        {/* 7 Equal-Importance Envelope Cards + 8th Sealed Teaser Card */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sevenMessages.map((m) => {
            const isRead = readIds.includes(m.id);
            const author = getAuthor(m);
            const authorIsAr = isArabicScript(author);
            const letterTitle = pickOriginal(m.title_en, m.title_ar);
            const avatar = getAvatar(m);
            const suspectCode = getSuspectCode(m);

            return (
              <div
                key={m.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-sm border p-5 transition duration-300 ${
                  m.is_published
                    ? "paper-texture border-[var(--palette-gold)]/45 text-[var(--palette-charcoal)] shadow-[0_14px_34px_rgba(0,0,0,0.45)] hover:-translate-y-1.5 hover:shadow-[0_22px_48px_rgba(0,0,0,0.6)]"
                    : "border-dashed border-[var(--palette-gold)]/25 bg-[#201c19]/80 text-[var(--palette-cream)]/65"
                }`}
              >
                {/* Envelope flap triangle */}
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
                    {formatNum(suspectCode)}
                  </span>

                  {m.is_published && isRead && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--palette-forest)]/12 px-2 py-0.5 text-[10px] font-medium text-[var(--palette-forest)]">
                      <Check className="h-3 w-3" />
                      {copy.opened}
                    </span>
                  )}
                </div>

                {/* Portrait Cameo Above Name (or Wax Seal fallback) */}
                <div className="relative z-10 my-5 flex flex-col items-center text-center">
                  <div className="relative mb-3.5">
                    {avatar ? (
                      <div
                        className="relative h-20 w-20 overflow-hidden rounded-full border-2 shadow-[0_8px_20px_rgba(0,0,0,0.35)] ring-4 ring-[var(--palette-gold)]/20"
                        style={{ borderColor: m.accent_color }}
                      >
                        <img
                          src={avatar.url}
                          alt={author}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          style={{
                            objectPosition: `${avatar.posX}% ${avatar.posY}%`,
                            transform: `scale(${avatar.scale || 1})`,
                          }}
                        />
                      </div>
                    ) : (
                      <WaxSeal
                        label={formatNum(suspectCode)}
                        color={m.accent_color}
                        size="md"
                      />
                    )}
                  </div>

                  <h3
                    dir={authorIsAr ? "rtl" : "ltr"}
                    className={`text-2xl font-semibold ${
                      authorIsAr ? "lang-ar-serif" : "font-editorial"
                    } ${
                      m.is_published
                        ? "text-[var(--palette-charcoal)]"
                        : "text-[var(--palette-cream)]/85"
                    }`}
                  >
                    {author}
                  </h3>

                  {m.is_published && letterTitle && (
                    <p
                      dir={isArabicScript(letterTitle) ? "rtl" : "ltr"}
                      className={`mt-1 line-clamp-1 text-base text-[var(--palette-burgundy)] ${
                        isArabicScript(letterTitle)
                          ? "lang-ar-serif"
                          : "font-handwriting"
                      }`}
                    >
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

          {/* Last Slot Card — Links to Suspect #001 Sealed Final Letter Below */}
          <a
            href="#final-letter"
            className="group relative flex flex-col items-center justify-between overflow-hidden rounded-sm border border-[var(--palette-gold)]/55 p-5 text-center shadow-[0_18px_42px_rgba(0,0,0,0.6)] transition duration-300 hover:-translate-y-1.5 hover:border-[var(--palette-gold)]"
            style={{
              background:
                "linear-gradient(155deg, #2b1318 0%, #160c0f 55%, #1d1510 100%)",
            }}
          >
            <div className="relative z-10 flex w-full items-start justify-between">
              <span className="rounded-sm border border-[var(--palette-gold)]/45 px-2 py-0.5 font-mono text-[10px] tracking-widest text-[var(--palette-gold)]">
                {formatNum(sealedMember?.suspect_number || "001")}
              </span>
              <Feather className="h-3.5 w-3.5 text-[var(--palette-gold)]/80" />
            </div>

            <div className="my-5 flex flex-col items-center">
              <div className="mb-3.5 transition duration-300 group-hover:scale-105">
                {sealedMember?.portrait_url ? (
                  <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-[var(--palette-gold)] shadow-[0_8px_22px_rgba(0,0,0,0.5)] ring-4 ring-[var(--palette-gold)]/20">
                    <img
                      src={sealedMember.portrait_url}
                      alt={
                        pickOriginal(sealedMember.name_en, sealedMember.name_ar) ||
                        copy.eighthTeaserTitle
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
                  <WaxSeal
                    label={formatNum(sealedMember?.suspect_number || "001")}
                    gold
                    size="md"
                  />
                )}
              </div>
              <h3 className="font-editorial text-2xl font-semibold text-[var(--palette-cream)]">
                {pickOriginal(sealedMember?.name_en, sealedMember?.name_ar) ||
                  copy.eighthTeaserTitle}
              </h3>
              <p className="mt-2 max-w-[180px] text-xs leading-relaxed text-[var(--palette-gold)]/78">
                {copy.eighthTeaserBody}
              </p>
            </div>

            <span className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm border border-[var(--palette-gold)]/60 bg-[var(--palette-gold)]/12 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--palette-gold)] transition group-hover:bg-[var(--palette-gold)] group-hover:text-[#1b1409]">
              <span>{copy.eighthTeaserCta}</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>

        {/* All 7 read nudge toward #08 */}
        {publishedCount > 0 && readPublishedCount === publishedCount && (
          <div className="animate-fade-in-up mt-12 flex flex-col items-center text-center">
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

      {/* Handwritten Vintage Letter Modal — preserves original language & script */}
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
                {(() => {
                  const avatar = getAvatar(active);
                  return avatar ? (
                    <div
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 shadow-sm"
                      style={{ borderColor: active.accent_color }}
                    >
                      <img
                        src={avatar.url}
                        alt={getAuthor(active)}
                        className="h-full w-full object-cover"
                        style={{
                          objectPosition: `${avatar.posX}% ${avatar.posY}%`,
                          transform: `scale(${avatar.scale || 1})`,
                        }}
                      />
                    </div>
                  ) : (
                    <WaxSeal
                      label={formatNum(getSuspectCode(active))}
                      color={active.accent_color}
                      size="sm"
                    />
                  );
                })()}
                <div className="text-start">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--palette-burgundy)]/80">
                    {copy.letterOf(getSuspectCode(active))}
                  </p>
                  <h3
                    dir={isArabicScript(getAuthor(active)) ? "rtl" : "ltr"}
                    className={`text-xl font-semibold text-[var(--palette-charcoal)] sm:text-2xl ${
                      isArabicScript(getAuthor(active))
                        ? "lang-ar-serif"
                        : "font-editorial"
                    }`}
                  >
                    {getAuthor(active)}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeHasAlt && (
                  <button
                    type="button"
                    onClick={() => setShowAltVersion((v) => !v)}
                    className="rounded-full border border-[var(--palette-burgundy)]/30 bg-white/50 px-3 py-1 text-[11px] font-medium text-[var(--palette-burgundy)] transition hover:bg-[var(--palette-burgundy)] hover:text-[var(--palette-cream)]"
                  >
                    {showAltVersion ? copy.readPrimaryLang : copy.readAltLang}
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

            {activeTitle && (
              <h4
                dir={isArabicScript(activeTitle) ? "rtl" : "ltr"}
                className={`mb-5 text-2xl font-semibold text-[var(--palette-burgundy)] sm:text-3xl ${
                  isArabicScript(activeTitle)
                    ? "lang-ar-serif text-right"
                    : "lang-en-serif text-left"
                }`}
              >
                {activeTitle}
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

            {activeSignature && (
              <div
                className={`clear-both mt-10 border-t border-[var(--palette-burgundy)]/15 pt-5 ${
                  activeIsArabic ? "text-left" : "text-right"
                }`}
              >
                <p
                  dir={isArabicScript(activeSignature) ? "rtl" : "ltr"}
                  className={`text-2xl text-[var(--palette-burgundy)] sm:text-3xl ${
                    isArabicScript(activeSignature)
                      ? "lang-ar-serif"
                      : "font-handwriting"
                  }`}
                >
                  — {activeSignature}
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
