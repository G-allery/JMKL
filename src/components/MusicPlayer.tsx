"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { UI_COPY, pickText } from "@/lib/i18n";
import type { Locale, MusicSettings } from "@/lib/types";

interface MusicPlayerProps {
  music: MusicSettings;
  locale: Locale;
  activeTrackUrl: string | null;
  playSignal: number;
}

export function MusicPlayer({
  music,
  locale,
  activeTrackUrl,
  playSignal,
}: MusicPlayerProps) {
  const copy = UI_COPY[locale].music;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(
    Math.min(1, Math.max(0.05, Number(music.default_volume ?? 0.45))),
  );
  const [panelOpen, setPanelOpen] = useState(false);

  const currentSrc =
    activeTrackUrl || music.main_track_url || music.intro_track_url || null;

  const rampVolume = (audio: HTMLAudioElement, target: number) => {
    if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    const start = audio.volume;
    const steps = 16;
    let currentStep = 0;
    fadeTimerRef.current = setInterval(() => {
      currentStep += 1;
      const t = currentStep / steps;
      audio.volume = Math.max(0, Math.min(1, start + (target - start) * t));
      if (currentStep >= steps && fadeTimerRef.current) {
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    }, 45);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSrc || !music.enabled) return;

    const absoluteTarget = new URL(currentSrc, window.location.origin).href;
    if (audio.src !== absoluteTarget) {
      audio.src = currentSrc;
      audio.load();
      if (isPlaying) {
        audio.volume = 0;
        audio
          .play()
          .then(() => {
            rampVolume(audio, isMuted ? 0 : volume);
          })
          .catch(() => setIsPlaying(false));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSrc, music.enabled]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!fadeTimerRef.current) {
      audio.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (playSignal === 0 || !music.enabled || !music.autoplay_after_interaction)
      return;
    const audio = audioRef.current;
    if (!audio || !currentSrc) return;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        rampVolume(audio, isMuted ? 0 : volume);
      })
      .catch(() => {
        setIsPlaying(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playSignal]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    };
  }, []);

  if (!music.enabled || !currentSrc) return null;

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      rampVolume(audio, 0);
      setTimeout(() => {
        audio.pause();
        setIsPlaying(false);
      }, 320);
    } else {
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          rampVolume(audio, isMuted ? 0 : volume);
        })
        .catch(() => setIsPlaying(false));
    }
  };

  const trackLabel =
    pickText(locale, music.track_title_en, music.track_title_ar) || copy.noTrack;

  return (
    <div className="fixed bottom-4 end-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:end-6">
      <audio ref={audioRef} loop preload="none" src={currentSrc} />

      {panelOpen && (
        <div className="flex w-56 flex-col gap-3 rounded-2xl border border-[var(--palette-gold)]/30 bg-[var(--palette-charcoal)]/92 p-3.5 text-[var(--palette-cream)] shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--palette-gold)]">
              <Music2 className="h-3.5 w-3.5" />
              {copy.settingsTitle}
            </span>
            <span className="truncate text-[var(--palette-cream)]/70">
              {trackLabel}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--palette-gold)]/30 text-[var(--palette-cream)]/85 transition hover:border-[var(--palette-gold)] hover:text-[var(--palette-gold)]"
              aria-label={isMuted ? copy.unmute : copy.mute}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                if (v > 0 && isMuted) setIsMuted(false);
              }}
              aria-label={copy.volume}
              className="h-1.5 flex-1 cursor-pointer accent-[var(--palette-gold)]"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-1.5 rounded-full border border-[var(--palette-gold)]/35 bg-[var(--palette-charcoal)]/88 p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--palette-burgundy)] text-[var(--palette-cream)] transition hover:brightness-110 active:scale-95"
          aria-label={isPlaying ? copy.pause : copy.play}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 translate-x-[1px]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setPanelOpen((o) => !o)}
          className="flex items-center gap-2 rounded-full px-2.5 py-1.5 text-xs tracking-wide text-[var(--palette-cream)]/85 transition hover:text-[var(--palette-gold)]"
          aria-expanded={panelOpen}
        >
          <span className="hidden max-w-[110px] truncate sm:inline">
            {trackLabel}
          </span>
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-[var(--palette-gold)]/70" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[var(--palette-gold)]" />
          )}
        </button>
      </div>
    </div>
  );
}
