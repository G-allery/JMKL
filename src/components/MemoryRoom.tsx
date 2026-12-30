"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Images,
  X,
} from "lucide-react";
import {
  UI_COPY,
  formatDateLocalized,
  pickText,
} from "@/lib/i18n";
import type {
  Locale,
  MemoryAlbum,
  MemoryPhoto,
  SiteSettings,
} from "@/lib/types";
import { VintageDivider } from "./Decorations";

interface MemoryRoomProps {
  settings: SiteSettings;
  albums: MemoryAlbum[];
  photos: MemoryPhoto[];
  locale: Locale;
}

const TILTS = [
  "-rotate-1",
  "rotate-1",
  "-rotate-[0.7deg]",
  "rotate-[0.9deg]",
  "-rotate-[1.2deg]",
  "rotate-[0.5deg]",
];

export function MemoryRoom({
  settings,
  albums,
  photos,
  locale,
}: MemoryRoomProps) {
  const copy = UI_COPY[locale].memories;
  const [activeAlbumId, setActiveAlbumId] = useState<string>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const populatedAlbumIds = useMemo(
    () => new Set(photos.map((p) => p.album_id).filter(Boolean)),
    [photos],
  );

  // Only show albums that have photos, so admin isn't forced to fill every category
  const visibleAlbums = useMemo(
    () => albums.filter((a) => a.is_visible && populatedAlbumIds.has(a.id)),
    [albums, populatedAlbumIds],
  );

  const filteredPhotos = useMemo(() => {
    if (activeAlbumId === "all") return photos;
    return photos.filter((p) => p.album_id === activeAlbumId);
  }, [photos, activeAlbumId]);

  const currentPhoto =
    lightboxIdx !== null ? filteredPhotos[lightboxIdx] ?? null : null;

  const albumMap = useMemo(
    () => new Map(albums.map((a) => [a.id, a])),
    [albums],
  );

  const goNext = () => {
    if (filteredPhotos.length === 0) return;
    setLightboxIdx((i) =>
      i === null ? 0 : (i + 1) % filteredPhotos.length,
    );
  };

  const goPrev = () => {
    if (filteredPhotos.length === 0) return;
    setLightboxIdx((i) =>
      i === null
        ? 0
        : (i - 1 + filteredPhotos.length) % filteredPhotos.length,
    );
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") locale === "ar" ? goPrev() : goNext();
      if (e.key === "ArrowLeft") locale === "ar" ? goNext() : goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIdx, filteredPhotos.length, locale]);

  return (
    <section
      id="memories"
      className="relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--palette-gold)]/35 bg-[var(--palette-forest)]/45 px-4 py-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[var(--palette-gold)]">
            <Images className="h-3.5 w-3.5" />
            <span>{copy.badge}</span>
          </div>

          <h2 className="font-editorial mt-5 text-3xl font-medium text-[var(--palette-cream)] sm:text-5xl md:text-6xl">
            {pickText(
              locale,
              settings.memories_title_en,
              settings.memories_title_ar,
            )}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[var(--palette-cream)]/74 sm:text-base">
            {pickText(
              locale,
              settings.memories_subtitle_en,
              settings.memories_subtitle_ar,
            )}
          </p>

          <div className="mt-4">
            <VintageDivider symbol="✦" />
          </div>
        </div>

        {/* Album filter chips */}
        {visibleAlbums.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setActiveAlbumId("all")}
              className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs tracking-wide transition ${
                activeAlbumId === "all"
                  ? "border-[var(--palette-gold)] bg-[var(--palette-burgundy)] text-[var(--palette-cream)]"
                  : "border-[var(--palette-gold)]/25 bg-transparent text-[var(--palette-cream)]/75 hover:border-[var(--palette-gold)]/60 hover:text-[var(--palette-cream)]"
              }`}
            >
              {copy.allAlbums}
            </button>

            {visibleAlbums.map((album) => (
              <button
                key={album.id}
                type="button"
                onClick={() => setActiveAlbumId(album.id)}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs tracking-wide transition ${
                  activeAlbumId === album.id
                    ? "border-[var(--palette-gold)] bg-[var(--palette-burgundy)] text-[var(--palette-cream)]"
                    : "border-[var(--palette-gold)]/25 bg-transparent text-[var(--palette-cream)]/75 hover:border-[var(--palette-gold)]/60 hover:text-[var(--palette-cream)]"
                }`}
              >
                {pickText(locale, album.title_en, album.title_ar)}
              </button>
            ))}
          </div>
        )}

        {/* Gallery or Tasteful Empty State */}
        {photos.length === 0 ? (
          <div className="mx-auto mt-12 max-w-2xl rounded-sm border border-dashed border-[var(--palette-gold)]/30 bg-[#1d1916]/65 px-6 py-16 text-center shadow-inner sm:px-10">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--palette-gold)]/35 bg-[var(--palette-forest)]/35 text-[var(--palette-gold)]">
              <Camera className="h-7 w-7" />
            </div>
            <h3 className="font-editorial text-2xl text-[var(--palette-cream)] sm:text-3xl">
              {copy.emptyTitle}
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--palette-cream)]/65">
              {copy.emptyBody}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 opacity-35 sm:gap-4">
              {["-rotate-2", "rotate-1", "-rotate-1"].map((tilt, i) => (
                <div
                  key={i}
                  className={`aspect-[4/5] rounded-[2px] bg-[var(--palette-cream)] p-1.5 pb-5 shadow-md ${tilt}`}
                >
                  <div className="h-full w-full bg-[#24201c]" />
                </div>
              ))}
            </div>
          </div>
        ) : filteredPhotos.length === 0 ? (
          <p className="mt-12 text-center text-sm text-[var(--palette-cream)]/60">
            {copy.emptyAlbum}
          </p>
        ) : (
          <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {filteredPhotos.map((photo, idx) => {
              const caption = pickText(
                locale,
                photo.caption_en,
                photo.caption_ar,
              );
              const dateLabel = formatDateLocalized(photo.taken_date, locale);
              const tilt = TILTS[idx % TILTS.length];
              const aspectClass =
                photo.orientation === "portrait"
                  ? "aspect-[3/4]"
                  : photo.orientation === "square"
                    ? "aspect-square"
                    : "aspect-[4/3]";

              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`group relative block w-full break-inside-avoid rounded-[2px] bg-[var(--palette-cream)] p-2.5 pb-4 text-start shadow-[0_14px_32px_rgba(0,0,0,0.5)] transition duration-300 hover:z-10 hover:rotate-0 hover:-translate-y-1 hover:shadow-[0_22px_42px_rgba(0,0,0,0.65)] ${tilt}`}
                >
                  {/* Tape piece */}
                  <span
                    className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 bg-[var(--palette-gold)]/35"
                    aria-hidden="true"
                  />

                  <div
                    className={`relative w-full overflow-hidden bg-[#1e1b18] ${aspectClass}`}
                  >
                    {photo.album_id && albumMap.get(photo.album_id) && (
                      <span className="pointer-events-none absolute start-2.5 top-2.5 z-10 rounded-sm border border-[var(--palette-gold)]/55 bg-[var(--palette-charcoal)]/82 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--palette-cream)] shadow-md backdrop-blur-sm">
                        {pickText(
                          locale,
                          albumMap.get(photo.album_id)!.title_en,
                          albumMap.get(photo.album_id)!.title_ar,
                        )}
                      </span>
                    )}
                    <img
                      src={photo.image_url}
                      alt={caption || "Memory photograph"}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  {(caption || dateLabel) && (
                    <div className="mt-3 flex items-baseline justify-between gap-2 px-1 text-[var(--palette-charcoal)]">
                      <p className="font-handwriting text-lg leading-snug text-[var(--palette-burgundy)]">
                        {caption}
                      </p>
                      {dateLabel && (
                        <span className="shrink-0 text-[10px] uppercase tracking-wider text-[var(--palette-charcoal)]/55">
                          {dateLabel}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-screen Lightbox Viewer with Swipe */}
      {currentPhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/94 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 48) {
              if (locale === "ar") {
                delta > 0 ? goNext() : goPrev();
              } else {
                delta > 0 ? goPrev() : goNext();
              }
            }
          }}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between px-4 py-4 sm:px-8">
            <div className="text-xs tracking-widest text-[var(--palette-gold)]/85">
              {lightboxIdx + 1} / {filteredPhotos.length}
              {currentPhoto.album_id && albumMap.get(currentPhoto.album_id) && (
                <span className="ms-3 text-[var(--palette-cream)]/60">
                  {pickText(
                    locale,
                    albumMap.get(currentPhoto.album_id)!.title_en,
                    albumMap.get(currentPhoto.album_id)!.title_ar,
                  )}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--palette-gold)]/35 text-[var(--palette-cream)] transition hover:bg-[var(--palette-burgundy)]"
              aria-label={copy.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center image + arrows */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-16">
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                className="absolute start-3 z-10 hidden h-11 w-11 items-center justify-center rounded-full border border-[var(--palette-gold)]/35 bg-black/50 text-[var(--palette-cream)] transition hover:border-[var(--palette-gold)] hover:bg-[var(--palette-burgundy)] sm:flex"
                aria-label={copy.prev}
              >
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
              </button>
            )}

            <img
              src={currentPhoto.image_url}
              alt={
                pickText(
                  locale,
                  currentPhoto.caption_en,
                  currentPhoto.caption_ar,
                ) || "Memory"
              }
              className="max-h-[68dvh] max-w-full rounded-[2px] border border-[var(--palette-cream)]/15 object-contain shadow-2xl"
            />

            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                className="absolute end-3 z-10 hidden h-11 w-11 items-center justify-center rounded-full border border-[var(--palette-gold)]/35 bg-black/50 text-[var(--palette-cream)] transition hover:border-[var(--palette-gold)] hover:bg-[var(--palette-burgundy)] sm:flex"
                aria-label={copy.next}
              >
                <ChevronRight className="h-5 w-5 rtl:rotate-180" />
              </button>
            )}
          </div>

          {/* Bottom caption panel */}
          <div className="mx-auto w-full max-w-3xl px-5 pb-6 pt-4 text-center">
            {pickText(
              locale,
              currentPhoto.caption_en,
              currentPhoto.caption_ar,
            ) && (
              <h3 className="font-editorial text-2xl text-[var(--palette-cream)]">
                {pickText(
                  locale,
                  currentPhoto.caption_en,
                  currentPhoto.caption_ar,
                )}
              </h3>
            )}
            {pickText(
              locale,
              currentPhoto.description_en,
              currentPhoto.description_ar,
            ) && (
              <p className="mt-2 text-sm leading-relaxed text-[var(--palette-cream)]/75">
                {pickText(
                  locale,
                  currentPhoto.description_en,
                  currentPhoto.description_ar,
                )}
              </p>
            )}
            <div className="mt-3 flex items-center justify-center gap-4 text-[11px] uppercase tracking-widest text-[var(--palette-gold)]/65">
              {currentPhoto.taken_date && (
                <span>
                  {formatDateLocalized(currentPhoto.taken_date, locale)}
                </span>
              )}
              {filteredPhotos.length > 1 && (
                <span className="sm:hidden">{copy.swipeHint}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
