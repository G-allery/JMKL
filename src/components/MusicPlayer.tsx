"use client";

import { useEffect } from "react";
import type { MusicSettings } from "@/lib/types";

interface MusicPlayerProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  music: MusicSettings;
  activeTrackUrl: string | null;
}

/**
 * Invisible looping background audio engine.
 * Playback is started synchronously inside the "Enter our little world" click handler
 * so mobile and desktop browsers always allow autoplay cleanly.
 */
export function MusicPlayer({
  audioRef,
  music,
  activeTrackUrl,
}: MusicPlayerProps) {
  const currentSrc =
    activeTrackUrl || music.main_track_url || music.intro_track_url || null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSrc || !music.enabled) return;

    const absoluteTarget = new URL(currentSrc, window.location.origin).href;
    if (audio.src !== absoluteTarget) {
      const wasPlaying = !audio.paused;
      audio.src = currentSrc;
      audio.loop = true;
      audio.load();
      if (wasPlaying) {
        audio.play().catch(() => {});
      }
    }
  }, [audioRef, currentSrc, music.enabled]);

  if (!music.enabled || !currentSrc) return null;

  return (
    <audio
      ref={audioRef}
      src={currentSrc}
      loop
      playsInline
      preload="auto"
      className="hidden"
      aria-hidden="true"
    />
  );
}
