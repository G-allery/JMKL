"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Images,
  Lock,
  X,
} from "lucide-react";
import {
  UI_COPY,
  formatDateLocalized,
  isArabicScript,
  pickOriginal,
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

const INITIAL_BATCH = 6;
const LOAD_STEP = 9;
const DONE_ALBUMS_KEY = "usual_eight_done_albums";

export function MemoryRoom({
  settings,
  albums,
  photos,
  locale,
}: MemoryRoomProps) {
  const copy = UI_COPY[locale].memories;
  // "shelves" = compact album cover grid (never dumps 100 photos down the page!)
  // "all" = paginated all photos
  // or specific album id / "__uncategorized__"
  const [view, setView] = useState<string>("shelves");
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [doneAlbumIds, setDoneAlbumIds] = useState<string[]>([]);
  const touchStartX = useRef<number | null>(null);
  const scrollBeforeExpandRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DONE_ALBUMS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setDoneAlbumIds(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const markAlbumDone = (albumId: string) => {
    if (!albumId || albumId === "shelves" || albumId === "all") return;
    setDoneAlbumIds((prev) => {
      if (prev.includes(albumId)) return prev;
      const next = [...prev, albumId];
      try {
        window.localStorage.setItem(DONE_ALBUMS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const albumMap = useMemo(
    () => new Map(albums.map((a) => [a.id, a])),
    [albums],
  );

  // Build album stacks only for populated albums so empty categories never clutter
  const albumStacks = useMemo(() => {
    const groups = new Map<string, MemoryPhoto[]>();
    for (const p of photos) {
      const key = p.album_id && albumMap.has(p.album_id) ? p.album_id : "__uncategorized__";
      const arr = groups.get(key) ?? [];
      arr.push(p);
      groups.set(key, arr);
    }

    const ordered: {
      id: string;
      titleEn: string;
      titleAr: string;
      photos: MemoryPhoto[];
    }[] = [];

    for (const a of albums) {
      if (!a.is_visible) continue;
      const list = groups.get(a.id);
      if (list && list.length > 0) {
        ordered.push({
          id: a.id,
          titleEn: a.title_en,
          titleAr: a.title_ar,
          photos: list,
        });
      }
    }

    const uncat = groups.get("__uncategorized__");
    if (uncat && uncat.length > 0) {
      ordered.push({
        id: "__uncategorized__",
        titleEn: UI_COPY.en.memories.uncategorized,
        titleAr: UI_COPY.ar.memories.uncategorized,
        photos: uncat,
      });
    }
    return ordered;
  }, [albums, albumMap, photos]);

  // If there's only 0 or 1 album stack and few photos, open directly into photo grid
  const useShelves = view === "shelves" && albumStacks.length > 1;

  const activePhotos = useMemo(() => {
    if (view === "all" || view === "shelves") return photos;
    if (view === "__uncategorized__") {
      return photos.filter((p) => !p.album_id || !albumMap.has(p.album_id));
    }
    return photos.filter((p) => p.album_id === view);
  }, [photos, view, albumMap]);

  const displayedPhotos = activePhotos.slice(0, visibleCount);
  const remaining = Math.max(0, activePhotos.length - displayedPhotos.length);

  const currentPhoto =
    lightboxIdx !== null ? activePhotos[lightboxIdx] ?? null : null;

  const selectView = (nextView: string, shouldScrollTop = false) => {
    // Leaving an open album via pills, top "All albums", or bottom button marks it CASE CLOSED
    if (view !== "shelves" && view !== "all" && nextView !== view) {
      markAlbumDone(view);
    }
    scrollBeforeExpandRef.current = null;
    setView(nextView);
    setVisibleCount(INITIAL_BATCH);
    if (shouldScrollTop && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const finishAlbumToShelves = () => {
    if (view !== "shelves" && view !== "all") {
      markAlbumDone(view);
    }
    selectView("shelves", true);
  };

  const handleLoadMore = () => {
    if (scrollBeforeExpandRef.current === null) {
      scrollBeforeExpandRef.current = window.scrollY;
    }
    setVisibleCount((c) => c + LOAD_STEP);
  };

  const handleShowLess = () => {
    setVisibleCount(INITIAL_BATCH);
    const savedY = scrollBeforeExpandRef.current;
    scrollBeforeExpandRef.current = null;
    requestAnimationFrame(() => {
      if (savedY !== null) {
        window.scrollTo({ top: savedY, behavior: "smooth" });
      } else if (sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  // Auto-mark album as done if the visitor views the very last photo in the lightbox
  useEffect(() => {
    if (
      lightboxIdx !== null &&
      view !== "shelves" &&
      view !== "all" &&
      activePhotos.length > 0 &&
      lightboxIdx === activePhotos.length - 1
    ) {
      markAlbumDone(view);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIdx, view, activePhotos.length]);

  const goNext = () => {
    if (activePhotos.length === 0) return;
    setLightboxIdx((i) =>
      i === null ? 0 : (i + 1) % activePhotos.length,
    );
  };

  const goPrev = () => {
    if (activePhotos.length === 0) return;
    setLightboxIdx((i) =>
      i === null ? 0 : (i - 1 + activePhotos.length) % activePhotos.length,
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
  }, [lightboxIdx, activePhotos.length, locale]);

  const activeStack = albumStacks.find((s) => s.id === view);

  return (
    <section
      ref={sectionRef}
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

          {photos.length > 0 && (
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[var(--palette-gold)]/75">
              {copy.photoCount(photos.length)}
              {albumStacks.length > 1 && (
                <span> · {copy.albumCountLabel(albumStacks.length)}</span>
              )}
            </p>
          )}
        </div>

        {/* Empty State */}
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
        ) : (
          <>
            {/* Compact Scrollable Album Bar (works effortlessly with 10+ albums) */}
            {albumStacks.length > 1 && (
              <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center">
                <button
                  type="button"
                  onClick={() => selectView("shelves")}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs tracking-wide transition ${
                    view === "shelves"
                      ? "border-[var(--palette-gold)] bg-[var(--palette-burgundy)] text-[var(--palette-cream)]"
                      : "border-[var(--palette-gold)]/25 bg-transparent text-[var(--palette-cream)]/75 hover:border-[var(--palette-gold)]/60 hover:text-[var(--palette-cream)]"
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>{copy.backToAlbums}</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectView("all")}
                  className={`min-h-[40px] shrink-0 rounded-full border px-4 py-1.5 text-xs tracking-wide transition ${
                    view === "all"
                      ? "border-[var(--palette-gold)] bg-[var(--palette-burgundy)] text-[var(--palette-cream)]"
                      : "border-[var(--palette-gold)]/25 bg-transparent text-[var(--palette-cream)]/75 hover:border-[var(--palette-gold)]/60 hover:text-[var(--palette-cream)]"
                  }`}
                >
                  {copy.allAlbums} ({photos.length})
                </button>

                {albumStacks.map((stack) => (
                  <button
                    key={stack.id}
                    type="button"
                    onClick={() => selectView(stack.id)}
                    className={`min-h-[40px] shrink-0 rounded-full border px-4 py-1.5 text-xs tracking-wide transition ${
                      view === stack.id
                        ? "border-[var(--palette-gold)] bg-[var(--palette-burgundy)] text-[var(--palette-cream)]"
                        : "border-[var(--palette-gold)]/25 bg-transparent text-[var(--palette-cream)]/75 hover:border-[var(--palette-gold)]/60 hover:text-[var(--palette-cream)]"
                    }`}
                  >
                    {pickText(locale, stack.titleEn, stack.titleAr)}{" "}
                    <span className="opacity-65">({stack.photos.length})</span>
                  </button>
                ))}
              </div>
            )}

            {/* VIEW A: Stacked Polaroid Album Shelves (compact overview for 100+ photos!) */}
            {useShelves ? (
              <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {albumStacks.map((stack, idx) => {
                  const cover = stack.photos[0];
                  const second = stack.photos[1];
                  const title = pickText(locale, stack.titleEn, stack.titleAr);
                  const isDone = doneAlbumIds.includes(stack.id);
                  return (
                    <button
                      key={stack.id}
                      type="button"
                      onClick={() => selectView(stack.id)}
                      className="group relative flex flex-col items-center text-center focus:outline-none"
                    >
                      {/* Stacked physical Polaroid pile */}
                      <div className="relative aspect-[4/3] w-full max-w-sm">
                        {second && (
                          <div
                            className={`absolute inset-0 rounded-[2px] bg-[var(--palette-cream)]/90 p-2 pb-6 shadow-lg transition duration-300 ${
                              idx % 2 === 0
                                ? "-rotate-3 group-hover:-rotate-6 group-hover:-translate-x-2"
                                : "rotate-3 group-hover:rotate-6 group-hover:translate-x-2"
                            }`}
                            aria-hidden="true"
                          >
                            <img
                              src={second.image_url}
                              alt=""
                              loading="lazy"
                              className={`h-full w-full object-cover opacity-75 ${
                                isDone ? "grayscale-[65%] brightness-75" : ""
                              }`}
                            />
                          </div>
                        )}
                        <div
                          className={`relative z-10 h-full w-full rounded-[2px] bg-[var(--palette-cream)] p-2.5 pb-7 shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition duration-300 group-hover:-translate-y-1.5 group-hover:rotate-0 ${
                            idx % 2 === 0 ? "rotate-1" : "-rotate-1"
                          }`}
                        >
                          <div className="relative h-full w-full overflow-hidden bg-[#1e1b18]">
                            <img
                              src={cover.image_url}
                              alt={title}
                              loading="lazy"
                              className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                                isDone ? "grayscale-[70%] brightness-60" : ""
                              }`}
                            />

                            {/* Jail / Iron Bars overlay when album is seen & done */}
                            {isDone && (
                              <div
                                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/28"
                                aria-hidden="true"
                              >
                                <div className="absolute inset-0 flex justify-evenly">
                                  {Array.from({ length: 6 }, (_, b) => (
                                    <span
                                      key={b}
                                      className="prison-bar h-full w-[5px] opacity-80"
                                    />
                                  ))}
                                </div>
                                <span className="absolute inset-x-0 top-[26%] h-[3px] bg-gradient-to-b from-[#453e37] to-[#0a0908] opacity-80" />
                                <span className="absolute inset-x-0 bottom-[26%] h-[3px] bg-gradient-to-b from-[#453e37] to-[#0a0908] opacity-80" />
                                <span className="relative z-10 -rotate-12 rounded-sm border-2 border-[#b5374a] bg-[#641E2B]/90 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#f7ddd4] shadow-xl">
                                  {copy.caseClosedStamp}
                                </span>
                              </div>
                            )}

                            <span className="absolute end-2.5 top-2.5 z-20 rounded-sm border border-[var(--palette-gold)]/55 bg-[var(--palette-charcoal)]/85 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[var(--palette-gold)] backdrop-blur-sm">
                              {copy.photoCount(stack.photos.length)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <h3 className="font-editorial mt-5 text-2xl text-[var(--palette-cream)] transition group-hover:text-[var(--palette-gold)]">
                        {title}
                      </h3>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] ${
                          isDone
                            ? "text-[#e39ca6]"
                            : "text-[var(--palette-gold)]/70"
                        }`}
                      >
                        {isDone && <Lock className="h-3 w-3" />}
                        {isDone ? copy.reopenAlbum : copy.openAlbum}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* VIEW B: Paginated Scrapbook Grid inside Selected Album or All */
              <div className="mt-9">
                {activeStack && albumStacks.length > 1 && (
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--palette-gold)]/20 pb-3">
                    <button
                      type="button"
                      onClick={() => selectView("shelves", true)}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[var(--palette-gold)] transition hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                      <span>{copy.backToAlbums}</span>
                    </button>
                    <p className="font-editorial text-xl text-[var(--palette-cream)]">
                      {pickText(locale, activeStack.titleEn, activeStack.titleAr)}{" "}
                      <span className="text-sm text-[var(--palette-gold)]/75">
                        · {copy.photoCount(activeStack.photos.length)}
                      </span>
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {displayedPhotos.map((photo, idx) => {
                    const caption = pickOriginal(
                      photo.caption_en,
                      photo.caption_ar,
                    );
                    const dateLabel = formatDateLocalized(
                      photo.taken_date,
                      locale,
                    );
                    const tilt = TILTS[idx % TILTS.length];
                    const album = photo.album_id
                      ? albumMap.get(photo.album_id)
                      : undefined;

                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className={`group relative block w-full rounded-[2px] bg-[var(--palette-cream)] p-2.5 pb-4 text-start shadow-[0_14px_32px_rgba(0,0,0,0.5)] transition duration-300 hover:z-10 hover:rotate-0 hover:-translate-y-1 hover:shadow-[0_22px_42px_rgba(0,0,0,0.65)] ${tilt}`}
                      >
                        <span
                          className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 bg-[var(--palette-gold)]/35"
                          aria-hidden="true"
                        />

                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1e1b18]">
                          {album && (
                            <span className="pointer-events-none absolute start-2.5 top-2.5 z-10 rounded-sm border border-[var(--palette-gold)]/55 bg-[var(--palette-charcoal)]/82 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--palette-cream)] shadow-md backdrop-blur-sm">
                              {pickText(locale, album.title_en, album.title_ar)}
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
                            <p
                              dir={isArabicScript(caption) ? "rtl" : "ltr"}
                              className={`line-clamp-1 text-lg leading-snug text-[var(--palette-burgundy)] ${
                                isArabicScript(caption)
                                  ? "lang-ar-serif"
                                  : "font-handwriting"
                              }`}
                            >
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

                {/* Load More / Show Less / Back to All Albums controls */}
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  {activePhotos.length > INITIAL_BATCH && remaining > 0 && (
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--palette-gold)]/55 bg-[var(--palette-burgundy)]/85 px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--palette-cream)] transition hover:bg-[var(--palette-burgundy)]"
                    >
                      <ChevronDown className="h-4 w-4 text-[var(--palette-gold)]" />
                      <span>{copy.loadMore(remaining)}</span>
                    </button>
                  )}

                  {activePhotos.length > INITIAL_BATCH &&
                    visibleCount > INITIAL_BATCH && (
                      <button
                        type="button"
                        onClick={handleShowLess}
                        className="min-h-[44px] rounded-full border border-[var(--palette-gold)]/30 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--palette-cream)]/75 transition hover:border-[var(--palette-gold)] hover:text-[var(--palette-gold)]"
                      >
                        {copy.showLess}
                      </button>
                    )}

                  {albumStacks.length > 1 && (
                    <button
                      type="button"
                      onClick={finishAlbumToShelves}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--palette-gold)]/55 bg-[var(--palette-forest)]/80 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--palette-cream)] transition hover:bg-[var(--palette-forest)]"
                    >
                      <FolderOpen className="h-4 w-4 text-[var(--palette-gold)]" />
                      <span>{copy.finishAlbumBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Full-screen Lightbox Viewer — swipes across ALL photos in the album */}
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
          <div className="flex items-center justify-between px-4 py-4 sm:px-8">
            <div className="text-xs tracking-widest text-[var(--palette-gold)]/85">
              {lightboxIdx + 1} / {activePhotos.length}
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

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-16">
            {activePhotos.length > 1 && (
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
                pickOriginal(currentPhoto.caption_en, currentPhoto.caption_ar) ||
                "Memory"
              }
              className="max-h-[68dvh] max-w-full rounded-[2px] border border-[var(--palette-cream)]/15 object-contain shadow-2xl"
            />

            {activePhotos.length > 1 && (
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

          <div className="mx-auto w-full max-w-3xl px-5 pb-6 pt-4 text-center">
            {pickOriginal(currentPhoto.caption_en, currentPhoto.caption_ar) && (
              <h3
                dir={
                  isArabicScript(
                    pickOriginal(currentPhoto.caption_en, currentPhoto.caption_ar),
                  )
                    ? "rtl"
                    : "ltr"
                }
                className="font-editorial text-2xl text-[var(--palette-cream)]"
              >
                {pickOriginal(currentPhoto.caption_en, currentPhoto.caption_ar)}
              </h3>
            )}
            {pickOriginal(
              currentPhoto.description_en,
              currentPhoto.description_ar,
            ) && (
              <p className="mt-2 text-sm leading-relaxed text-[var(--palette-cream)]/75">
                {pickOriginal(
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
              {activePhotos.length > 1 && (
                <span className="sm:hidden">{copy.swipeHint}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
