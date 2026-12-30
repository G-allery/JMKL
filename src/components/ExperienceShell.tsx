"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { buildPaletteStyle } from "@/lib/palette";
import { UI_COPY, pickText } from "@/lib/i18n";
import type { Locale, SiteBundle } from "@/lib/types";
import { FinalLetterSection } from "./FinalLetterSection";
import { HeroScrapbook } from "./HeroScrapbook";
import { MemoryRoom } from "./MemoryRoom";
import { MessagesSection } from "./MessagesSection";
import { MusicPlayer, type SeamlessAudioHandle } from "./MusicPlayer";
import { NewYearSection } from "./NewYearSection";
import { OpeningScene } from "./OpeningScene";
import { SnowCanvas } from "./SnowCanvas";
import { SuspectsLineup } from "./SuspectsLineup";

interface ExperienceShellProps {
  bundle: SiteBundle;
}

const INTRO_SESSION_KEY = "usual_eight_entered_2027";
const LOCALE_STORAGE_KEY = "usual_eight_locale";
const READ_MESSAGES_KEY = "usual_eight_read_messages";

export function ExperienceShell({ bundle }: ExperienceShellProps) {
  const {
    settings,
    members,
    groupPhoto,
    albums,
    photos,
    messages,
    finalLetter,
    music,
    appearance,
  } = bundle;

  const [locale, setLocale] = useState<Locale>(settings.default_language || "en");
  const [entered, setEntered] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [activeTrackUrl, setActiveTrackUrl] = useState<string | null>(
    music.main_track_url || music.intro_track_url,
  );
  const [finalOpen, setFinalOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioHandleRef = useRef<SeamlessAudioHandle | null>(null);

  const mainTrackUrl = music.main_track_url || music.intro_track_url || null;

  // Restore visit preferences
  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "en" || savedLocale === "ar") {
        setLocale(savedLocale);
      }
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1") {
        setEntered(true);
        setActiveTrackUrl(music.main_track_url || music.intro_track_url);
      }
      const savedRead = window.localStorage.getItem(READ_MESSAGES_KEY);
      if (savedRead) {
        const parsed = JSON.parse(savedRead);
        if (Array.isArray(parsed)) setReadIds(parsed);
      }
    } catch {
      // Ignore storage errors in private browsing
    }
    setHydrated(true);
  }, [music.main_track_url, music.intro_track_url]);

  // Apply language & RTL direction to <html>
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore
    }
  }, [locale]);

  // Header scroll state
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scene-aware audio track transition for Final Letter
  useEffect(() => {
    if (!entered) return;
    if (finalOpen && music.finale_track_url) {
      setActiveTrackUrl(music.finale_track_url);
    } else {
      setActiveTrackUrl(music.main_track_url || music.intro_track_url);
    }
  }, [entered, finalOpen, music.finale_track_url, music.main_track_url, music.intro_track_url]);

  // Synchronously starts the gapless looping track with smooth 3s fade-in
  const handleUnlockAudio = () => {
    audioHandleRef.current?.unlockAndPlay(mainTrackUrl);
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      audioHandleRef.current?.setMuted(next);
      return next;
    });
  };

  // If the visitor bypassed the intro (e.g. reload on same session), start music on first interaction
  useEffect(() => {
    if (!hydrated || !entered || !music.enabled || !mainTrackUrl) return;
    if (audioHandleRef.current?.hasStarted()) return;

    const tryStart = () => {
      if (!audioHandleRef.current?.hasStarted()) {
        audioHandleRef.current?.unlockAndPlay(mainTrackUrl);
      }
      window.removeEventListener("pointerdown", tryStart);
      window.removeEventListener("touchstart", tryStart);
      window.removeEventListener("keydown", tryStart);
    };

    window.addEventListener("pointerdown", tryStart, { passive: true });
    window.addEventListener("touchstart", tryStart, { passive: true });
    window.addEventListener("keydown", tryStart);
    return () => {
      window.removeEventListener("pointerdown", tryStart);
      window.removeEventListener("touchstart", tryStart);
      window.removeEventListener("keydown", tryStart);
    };
  }, [hydrated, entered, music.enabled, mainTrackUrl]);

  const toggleLocale = () => {
    setLocale((prev) => (prev === "en" ? "ar" : "en"));
  };

  const handleEnter = () => {
    setEntered(true);
    setActiveTrackUrl(mainTrackUrl);
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore
    }
  };

  const handleReplayIntro = () => {
    try {
      window.sessionStorage.removeItem(INTRO_SESSION_KEY);
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    setEntered(false);
    setActiveTrackUrl(music.intro_track_url || music.main_track_url);
  };

  const handleMarkRead = (id: string) => {
    setReadIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(READ_MESSAGES_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const copy = UI_COPY[locale];
  const publishedMessages = messages.slice(0, 7).filter((m) => m.is_published);
  const allMessagesRead =
    publishedMessages.length > 0 &&
    publishedMessages.every((m) => readIds.includes(m.id));

  const hasMusic = Boolean(
    music.enabled &&
      (music.main_track_url || music.intro_track_url || music.finale_track_url),
  );

  const navItems = [
    { href: "#home", label: copy.nav.home },
    { href: "#lineup", label: copy.nav.lineup },
    { href: "#memories", label: copy.nav.memories },
    { href: "#messages", label: copy.nav.messages },
    { href: "#final-letter", label: copy.nav.final },
    { href: "#new-year", label: copy.nav.newYear },
  ];

  return (
    <div
      style={buildPaletteStyle(appearance)}
      className={`dark-scrapbook relative min-h-screen w-full text-[var(--palette-cream)] ${
        appearance.calm_animations ? "calm-motion" : ""
      }`}
    >
      {/* Subtle film grain overlay */}
      {appearance.enable_film_grain && (
        <div
          className="film-grain pointer-events-none fixed inset-0 z-30 opacity-[0.14]"
          aria-hidden="true"
        />
      )}

      {/* Ambient gentle snowfall */}
      {entered && (
        <SnowCanvas
          enabled={appearance.enable_snowfall}
          calm={appearance.calm_animations}
          density="light"
        />
      )}

      {/* Opening Cinematic Scene */}
      {hydrated && !entered && (
        <OpeningScene
          settings={settings}
          appearance={appearance}
          locale={locale}
          hasMusic={hasMusic}
          sfxEnabled={music.sound_effects_enabled}
          onEnter={handleEnter}
          onUnlockAudio={handleUnlockAudio}
          onToggleLocale={toggleLocale}
        />
      )}

      {/* Floating Header */}
      <header
        className={`fixed inset-x-0 top-0 z-30 transition duration-300 ${
          scrolled
            ? "border-b border-[var(--palette-gold)]/20 bg-[#12100e]/88 backdrop-blur-md"
            : "bg-gradient-to-b from-black/55 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <a
            href="#home"
            className="flex items-center gap-2.5 text-[var(--palette-cream)] transition hover:text-[var(--palette-gold)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--palette-gold)]/45 bg-[var(--palette-burgundy)]/70 font-editorial text-sm text-[var(--palette-gold)]">
              {copy.brandShort}
            </span>
            <span className="font-editorial hidden text-sm uppercase tracking-[0.2em] sm:inline">
              {pickText(locale, settings.group_name_en, settings.group_name_ar)}
            </span>
          </a>

          {/* Desktop nav */}
          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="Primary"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs uppercase tracking-[0.16em] text-[var(--palette-cream)]/78 transition hover:text-[var(--palette-gold)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="min-h-[38px] rounded-full border border-[var(--palette-gold)]/40 bg-black/30 px-3.5 py-1 text-xs font-medium tracking-wider text-[var(--palette-cream)] transition hover:border-[var(--palette-gold)] hover:text-[var(--palette-gold)]"
              aria-label={copy.langLabel}
            >
              {copy.langSwitch}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--palette-gold)]/35 bg-black/30 text-[var(--palette-cream)] md:hidden"
              aria-label={menuOpen ? copy.nav.close : copy.nav.menu}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <nav
            className="border-t border-[var(--palette-gold)]/20 bg-[#14110f]/96 px-5 py-4 backdrop-blur-md md:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-sm px-3 text-sm tracking-wide text-[var(--palette-cream)]/88 transition hover:bg-[var(--palette-burgundy)]/35 hover:text-[var(--palette-gold)]"
                >
                  {item.label}
                </a>
              ))}

              {hasMusic && (
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="mt-2 flex min-h-[44px] items-center gap-2.5 rounded-sm border-t border-[var(--palette-gold)]/20 px-3 pt-2 text-start text-sm tracking-wide text-[var(--palette-gold)] transition hover:bg-[var(--palette-burgundy)]/25"
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4 shrink-0" />
                  ) : (
                    <Volume2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {muted
                      ? locale === "ar"
                        ? "تشغيل الصوت"
                        : "Unmute sound"
                      : locale === "ar"
                        ? "كتم الصوت"
                        : "Mute sound"}
                  </span>
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* Main Experience */}
      <main>
        <HeroScrapbook
          settings={settings}
          groupPhoto={groupPhoto}
          members={members}
          appearance={appearance}
          locale={locale}
        />

        <SuspectsLineup
          settings={settings}
          groupPhoto={groupPhoto}
          members={members}
          locale={locale}
        />

        <MemoryRoom
          settings={settings}
          albums={albums}
          photos={photos}
          locale={locale}
        />

        <MessagesSection
          settings={settings}
          members={members}
          messages={messages}
          locale={locale}
          sfxEnabled={music.sound_effects_enabled}
          readIds={readIds}
          onMarkRead={handleMarkRead}
        />

        <FinalLetterSection
          letter={finalLetter}
          members={members}
          locale={locale}
          sfxEnabled={music.sound_effects_enabled}
          allMessagesRead={allMessagesRead}
          onOpenChange={setFinalOpen}
        />
      </main>

      <NewYearSection
        settings={settings}
        groupPhoto={groupPhoto}
        members={members}
        appearance={appearance}
        locale={locale}
        sfxEnabled={music.sound_effects_enabled}
        onReplayIntro={handleReplayIntro}
      />

      {/* Gapless Looping Background Music with smooth fade-in */}
      <MusicPlayer
        handleRef={audioHandleRef}
        music={music}
        activeTrackUrl={activeTrackUrl}
      />
    </div>
  );
}
