"use client";

import { useState } from "react";
import { Check, Download, Loader2, ShieldAlert, User, X } from "lucide-react";
import { downloadSuspectPoster } from "@/lib/downloadGroupPhoto";
import {
  UI_COPY,
  isArabicScript,
  pickOriginal,
  pickText,
  toArabicDigits,
} from "@/lib/i18n";
import type {
  GroupMember,
  GroupPhotoConfig,
  Locale,
  SiteSettings,
} from "@/lib/types";
import { ArchivalCorners, VintageDivider } from "./Decorations";

interface SuspectsLineupProps {
  settings: SiteSettings;
  groupPhoto: GroupPhotoConfig;
  members: GroupMember[];
  locale: Locale;
}

const HEIGHT_MARKS = ["195", "190", "185", "180", "175", "170", "165", "160", "155", "150"];

export function SuspectsLineup({
  settings,
  groupPhoto,
  members,
  locale,
}: SuspectsLineupProps) {
  const copy = UI_COPY[locale].lineup;
  const [selected, setSelected] = useState<GroupMember | null>(null);
  const [downloadingSlot, setDownloadingSlot] = useState<number | null>(null);
  const [savedSlot, setSavedSlot] = useState<number | null>(null);

  const handleDownloadPoster = async (
    e: React.MouseEvent,
    member: GroupMember,
  ) => {
    e.stopPropagation();
    if (downloadingSlot !== null) return;
    setDownloadingSlot(member.slot_number);
    try {
      const res = await downloadSuspectPoster({ member, settings });
      if (res === "downloaded") {
        setSavedSlot(member.slot_number);
        setTimeout(() => setSavedSlot((s) => (s === member.slot_number ? null : s)), 2600);
      }
    } finally {
      setDownloadingSlot(null);
    }
  };

  const isLineup = groupPhoto.enable_lineup_style;
  const mode = groupPhoto.display_mode;

  const formatNum = (val: string | number) =>
    locale === "ar" ? toArabicDigits(val) : String(val);

  // Preserve friends' original names and charges regardless of UI language switcher
  const getDisplayName = (m: GroupMember) =>
    pickOriginal(m.name_en, m.name_ar) ||
    copy.memberPlaceholder(m.slot_number);

  const getCharges = (m: GroupMember): string[] =>
    pickOriginal(m.charge_en, m.charge_ar)
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

  return (
    <section
      id="lineup"
      className="relative overflow-hidden border-y border-[var(--palette-gold)]/15 bg-[#12100e] px-5 py-20 sm:px-8 sm:py-28"
    >
      {/* Subtle overhead spotlight */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-full max-w-4xl -translate-x-1/2 opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(197, 164, 109, 0.5), transparent 72%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-sm border border-[var(--palette-gold)]/35 bg-[var(--palette-burgundy)]/25 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[var(--palette-gold)]">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{isLineup ? copy.badge : copy.bookedFor}</span>
          </div>

          <h2 className="font-editorial mt-5 text-3xl font-semibold tracking-[0.08em] text-[var(--palette-cream)] sm:text-5xl md:text-6xl">
            {pickText(locale, settings.lineup_title_en, settings.lineup_title_ar)}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[var(--palette-cream)]/72 sm:text-base">
            {pickText(
              locale,
              settings.lineup_subtitle_en,
              settings.lineup_subtitle_ar,
            )}
          </p>

          <div className="mt-4">
            <VintageDivider symbol="◆" />
          </div>

          {isLineup && (
            <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-[var(--palette-gold)]/65 uppercase sm:text-xs">
              {pickText(
                locale,
                groupPhoto.case_file_label_en,
                groupPhoto.case_file_label_ar,
              )}
            </p>
          )}
        </div>

        {/* Main Display Board */}
        <div
          className={`relative mt-10 overflow-hidden rounded-sm border border-[var(--palette-gold)]/30 shadow-[0_28px_72px_rgba(0,0,0,0.7)] ${
            isLineup && groupPhoto.show_height_wall
              ? "lineup-wall"
              : "bg-[#1a1816]"
          }`}
        >
          <ArchivalCorners />

          {/* Optional Custom Backdrop for Composite Mode */}
          {mode === "custom_composite" && groupPhoto.custom_background_url && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <img
                src={groupPhoto.custom_background_url}
                alt=""
                className="h-full w-full object-cover opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/50" />
            </div>
          )}

          {/* Height Ruler Rail */}
          {isLineup && groupPhoto.show_height_wall && (
            <div
              className="pointer-events-none absolute inset-y-6 left-2 hidden flex-col justify-between text-[10px] font-mono text-[var(--palette-cream)]/35 sm:flex sm:left-3"
              aria-hidden="true"
            >
              {HEIGHT_MARKS.map((h) => (
                <div key={h} className="flex items-center gap-1.5">
                  <span className="h-px w-3 bg-[var(--palette-cream)]/30" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}

          {/* Mode indicator header strip */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--palette-gold)]/20 bg-black/45 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[var(--palette-gold)]/80 backdrop-blur-sm sm:px-6">
            <span>{copy.modeNote[mode]}</span>
            <span>{copy.fileStatus}</span>
          </div>

          <div className="relative z-10 p-4 sm:p-8 sm:ps-12">
            {/* MODE 1: COMPLETE GROUP PHOTOGRAPH */}
            {mode === "complete" ? (
              <div className="space-y-6">
                {groupPhoto.complete_photo_url ? (
                  <div className="relative overflow-hidden rounded-sm border border-[var(--palette-gold)]/35 bg-black shadow-2xl">
                    <img
                      src={groupPhoto.complete_photo_url}
                      alt={pickText(
                        locale,
                        settings.lineup_title_en,
                        settings.lineup_title_ar,
                      )}
                      className="max-h-[70vh] w-full object-contain sm:object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-sm border border-dashed border-[var(--palette-gold)]/35 bg-black/35 px-6 text-center">
                    <User className="mb-3 h-10 w-10 text-[var(--palette-gold)]/45" />
                    <p className="font-editorial text-xl text-[var(--palette-cream)]/85">
                      {copy.noGroupPhoto}
                    </p>
                    <p className="mt-2 max-w-md text-xs text-[var(--palette-cream)]/55">
                      {copy.noGroupPhotoSub}
                    </p>
                  </div>
                )}

                {/* Suspect booking strip below complete photo */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
                  {members.map((m) => {
                    const charges = getCharges(m);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelected(m)}
                        className="flex flex-col items-center rounded-sm border border-[var(--palette-cream)]/15 bg-black/60 p-2.5 text-center transition hover:border-[var(--palette-gold)]/60 hover:bg-black/80"
                      >
                        {isLineup && groupPhoto.show_suspect_numbers && (
                          <span className="font-mono text-[10px] tracking-widest text-[var(--palette-gold)]">
                            #{formatNum(m.suspect_number)}
                          </span>
                        )}
                        <span className="mt-1 line-clamp-1 font-editorial text-sm font-semibold text-[var(--palette-cream)]">
                          {getDisplayName(m)}
                        </span>
                        {isLineup &&
                          groupPhoto.show_charges &&
                          m.show_charge &&
                          charges.length > 0 && (
                            <span className="mt-1.5 rounded-sm border border-[#a83244]/50 bg-[#641E2B]/35 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[#f3d6cc]">
                              {charges.length === 1
                                ? "1 charge"
                                : `${formatNum(charges.length)} charges`}
                            </span>
                          )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* MODE 2 & 3: 8 INDIVIDUAL PORTRAITS (optionally over custom background) */
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:gap-5">
                {members.map((m) => {
                  const charges = getCharges(m);
                  const displayName = getDisplayName(m);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelected(m)}
                      className="group relative flex flex-col overflow-hidden rounded-sm border border-[var(--palette-gold)]/25 bg-[#1a1714]/92 text-start shadow-xl transition duration-300 hover:-translate-y-1 hover:border-[var(--palette-gold)]/70"
                    >
                      {/* Mugshot photo frame */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#231f1b]">
                        {m.portrait_url ? (
                          <img
                            src={m.portrait_url}
                            alt={displayName}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            style={{
                              objectPosition: `${m.pos_x}% ${m.pos_y}%`,
                              transform: `scale(${m.scale || 1})`,
                            }}
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center">
                            <span
                              className="mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--palette-gold)]/35 font-editorial text-xl text-[var(--palette-gold)]/70"
                              style={{
                                backgroundColor: `color-mix(in srgb, ${m.accent_color} 40%, #171717)`,
                              }}
                            >
                              {formatNum(m.slot_number)}
                            </span>
                            <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--palette-cream)]/40">
                              {copy.noPortrait}
                            </span>
                          </div>
                        )}

                        {/* Subtle warm vignette */}
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15"
                          aria-hidden="true"
                        />

                        {isLineup && groupPhoto.show_suspect_numbers && (
                          <span className="absolute start-2 top-2 rounded-sm border border-[var(--palette-gold)]/45 bg-black/70 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-[var(--palette-gold)] backdrop-blur-sm">
                            #{formatNum(m.suspect_number)}
                          </span>
                        )}

                        {/* Tiny personal keepsake poster download icon */}
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => handleDownloadPoster(e, m)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              void handleDownloadPoster(
                                e as unknown as React.MouseEvent,
                                m,
                              );
                            }
                          }}
                          title={copy.downloadCard}
                          aria-label={`${copy.downloadCard} — ${displayName}`}
                          className="absolute end-2 top-2 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--palette-gold)]/55 bg-black/70 text-[var(--palette-gold)] shadow-md backdrop-blur-sm transition hover:scale-110 hover:bg-[var(--palette-burgundy)] hover:text-[var(--palette-cream)]"
                        >
                          {downloadingSlot === m.slot_number ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : savedSlot === m.slot_number ? (
                            <Check className="h-3.5 w-3.5 text-emerald-300" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </div>

                      {/* Classic Mugshot Booking Placard */}
                      <div className="flex flex-1 flex-col justify-between border-t-2 border-[var(--palette-gold)]/45 bg-[var(--palette-cream)] px-2.5 py-2.5 text-[var(--palette-charcoal)] sm:px-3">
                        <div>
                          {isLineup && (
                            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--palette-burgundy)]">
                              {copy.suspectPrefix} #{formatNum(m.suspect_number)}
                            </p>
                          )}
                          <h3
                            dir={isArabicScript(displayName) ? "rtl" : "ltr"}
                            className={`mt-0.5 text-base font-bold leading-tight text-[var(--palette-charcoal)] sm:text-lg ${
                              isArabicScript(displayName)
                                ? "lang-ar-serif"
                                : "font-editorial"
                            }`}
                          >
                            {displayName}
                          </h3>
                        </div>

                        {isLineup &&
                          groupPhoto.show_charges &&
                          m.show_charge && (
                            <div className="mt-2 border-t border-[var(--palette-charcoal)]/15 pt-2">
                              {charges.length === 0 ? (
                                <p className="text-[10px] italic text-[var(--palette-charcoal)]/55">
                                  {copy.emptyCharge}
                                </p>
                              ) : (
                                <ul className="space-y-1">
                                  {charges.slice(0, 2).map((c, idx) => (
                                    <li
                                      key={idx}
                                      dir={isArabicScript(c) ? "rtl" : "ltr"}
                                      className="flex items-start gap-1.5 rounded-[2px] border border-[var(--palette-burgundy)]/18 bg-[var(--palette-burgundy)]/[0.06] px-1.5 py-1 text-[10px] leading-snug text-[var(--palette-charcoal)]/85 sm:text-[10.5px]"
                                    >
                                      <span className="mt-[2px] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--palette-burgundy)]" />
                                      <span className="line-clamp-2">{c}</span>
                                    </li>
                                  ))}
                                  {charges.length > 2 && (
                                    <li className="pt-0.5 text-center font-mono text-[9px] font-semibold uppercase tracking-widest text-[var(--palette-burgundy)]">
                                      {copy.moreCharges(charges.length - 2)}
                                    </li>
                                  )}
                                </ul>
                              )}
                            </div>
                          )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Suspect Dossier Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="animate-letter-unfold paper-texture relative w-full max-w-md overflow-hidden rounded-sm border border-[var(--palette-gold)]/55 text-[var(--palette-charcoal)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-[var(--palette-cream)] transition hover:bg-[var(--palette-burgundy)]"
              aria-label={copy.closeDossier}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1e1b18]">
              {selected.portrait_url ? (
                <img
                  src={selected.portrait_url}
                  alt={getDisplayName(selected)}
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${selected.pos_x}% ${selected.pos_y}%`,
                    transform: `scale(${selected.scale || 1})`,
                  }}
                />
              ) : (
                <div className="lineup-wall flex h-full w-full items-center justify-center">
                  <span className="font-editorial text-5xl text-[var(--palette-gold)]/45">
                    #{formatNum(selected.suspect_number)}
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 text-start">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--palette-burgundy)]/25 pb-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[var(--palette-burgundy)]">
                  {copy.suspectPrefix} #{formatNum(selected.suspect_number)}
                </span>
                {selected.height_label && (
                  <span className="font-mono text-[11px] text-[var(--palette-charcoal)]/60">
                    {copy.heightLabel}: {selected.height_label}
                  </span>
                )}
              </div>

              <h3 className="font-editorial mt-4 text-3xl font-bold text-[var(--palette-charcoal)]">
                {getDisplayName(selected)}
              </h3>

              {isLineup && groupPhoto.show_charges && selected.show_charge && (
                <div className="mt-5 rounded-sm border border-[var(--palette-burgundy)]/30 bg-[#fbf6ec] p-4 shadow-inner">
                  <div className="mb-3 flex items-center justify-between border-b border-dashed border-[var(--palette-burgundy)]/30 pb-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--palette-burgundy)]">
                      {copy.chargeSheetTitle}
                    </p>
                    <span className="rounded-sm bg-[var(--palette-burgundy)] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[var(--palette-cream)]">
                      {formatNum(getCharges(selected).length)}{" "}
                      {copy.chargesLabel}
                    </span>
                  </div>

                  {getCharges(selected).length === 0 ? (
                    <p className="text-sm italic text-[var(--palette-charcoal)]/60">
                      {copy.emptyCharge}
                    </p>
                  ) : (
                    <ol className="space-y-2.5">
                      {getCharges(selected).map((c, idx) => (
                        <li
                          key={idx}
                          dir={isArabicScript(c) ? "rtl" : "ltr"}
                          className="flex items-start gap-2.5 rounded-sm border-s-2 border-[var(--palette-burgundy)] bg-[var(--palette-burgundy)]/[0.06] px-3 py-2"
                        >
                          <span className="mt-0.5 shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--palette-burgundy)]">
                            {copy.countPrefix}{" "}
                            {formatNum(String(idx + 1).padStart(2, "0"))}
                          </span>
                          <span className="text-sm leading-relaxed text-[var(--palette-charcoal)]/90">
                            {c}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={(e) => handleDownloadPoster(e, selected)}
                  disabled={downloadingSlot === selected.slot_number}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[var(--palette-gold)]/65 bg-[var(--palette-burgundy)] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--palette-cream)] shadow-md transition hover:brightness-110 active:scale-95 disabled:opacity-60"
                >
                  {downloadingSlot === selected.slot_number ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--palette-gold)]" />
                  ) : savedSlot === selected.slot_number ? (
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Download className="h-3.5 w-3.5 text-[var(--palette-gold)]" />
                  )}
                  <span>
                    {savedSlot === selected.slot_number
                      ? copy.savedCard
                      : copy.downloadCard}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
