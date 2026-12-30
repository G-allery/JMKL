"use client";

import { useEffect, useRef } from "react";
import type { MusicSettings } from "@/lib/types";

export interface SeamlessAudioHandle {
  unlockAndPlay: (trackUrl?: string | null) => void;
  switchTrack: (trackUrl: string | null) => void;
}

interface MusicPlayerProps {
  handleRef: React.MutableRefObject<SeamlessAudioHandle | null>;
  music: MusicSettings;
  activeTrackUrl: string | null;
}

/**
 * Finds the first and last audible sample positions in an AudioBuffer
 * so MP3 encoder padding / silent gaps don't create a blank pause when looping.
 */
function findTrimBounds(buffer: AudioBuffer, threshold = 0.003): {
  start: number;
  end: number;
} {
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const channels = buffer.numberOfChannels;

  let startSample = 0;
  let endSample = length - 1;

  // Scan up to first 6 seconds for leading silence
  const maxStartScan = Math.min(length, sampleRate * 6);
  outerStart: for (let i = 0; i < maxStartScan; i++) {
    for (let ch = 0; ch < channels; ch++) {
      if (Math.abs(buffer.getChannelData(ch)[i]) > threshold) {
        startSample = Math.max(0, i - Math.floor(sampleRate * 0.008));
        break outerStart;
      }
    }
  }

  // Scan up to last 8 seconds for trailing silence
  const minEndScan = Math.max(startSample + sampleRate, length - sampleRate * 8);
  outerEnd: for (let i = length - 1; i >= minEndScan; i--) {
    for (let ch = 0; ch < channels; ch++) {
      if (Math.abs(buffer.getChannelData(ch)[i]) > threshold) {
        endSample = Math.min(length - 1, i + Math.floor(sampleRate * 0.01));
        break outerEnd;
      }
    }
  }

  const start = startSample / sampleRate;
  const end = endSample / sampleRate;

  // Safety guard: never return an invalid or tiny loop region
  if (end - start < 1) {
    return { start: 0, end: buffer.duration };
  }
  return { start, end };
}

/**
 * Gapless Web Audio API background music engine with smooth fade-in.
 * - Preloads & decodes tracks into memory for zero-gap looping.
 * - Trims leading/trailing MP3 encoder silence automatically.
 * - Falls back to HTML5 <audio loop> if CORS blocks buffer decoding.
 */
export function MusicPlayer({
  handleRef,
  music,
  activeTrackUrl,
}: MusicPlayerProps) {
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const bufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const activeUrlRef = useRef<string | null>(null);
  const startedRef = useRef(false);
  const fallbackFadeRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const defaultSrc =
    activeTrackUrl || music.main_track_url || music.intro_track_url || null;
  const targetVol = Math.min(
    1,
    Math.max(0.05, Number(music.default_volume ?? 0.45)),
  );

  const ensureContext = () => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      gain.connect(ctx.destination);
      ctxRef.current = ctx;
      gainRef.current = gain;
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  };

  const fetchAndDecode = async (url: string): Promise<AudioBuffer | null> => {
    const cached = bufferCacheRef.current.get(url);
    if (cached) return cached;
    const ctx = ensureContext();
    if (!ctx) return null;
    try {
      const res = await fetch(url, { mode: "cors" });
      if (!res.ok) throw new Error("fetch failed");
      const arr = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      bufferCacheRef.current.set(url, decoded);
      return decoded;
    } catch {
      return null;
    }
  };

  const startBuffer = (buffer: AudioBuffer, fadeSeconds: number) => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    if (!ctx || !gain) return;

    try {
      sourceRef.current?.stop();
      sourceRef.current?.disconnect();
    } catch {
      // Already stopped
    }

    const { start, end } = findTrimBounds(buffer);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = start;
    source.loopEnd = end;
    source.connect(gain);

    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(targetVol, now + fadeSeconds);

    source.start(now, start);
    sourceRef.current = source;
  };

  const startFallbackHtmlAudio = (url: string, fadeSeconds: number) => {
    const audio = fallbackAudioRef.current;
    if (!audio) return;
    audio.src = url;
    audio.loop = true;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        if (fallbackFadeRef.current) clearInterval(fallbackFadeRef.current);
        const steps = 32;
        const stepMs = (fadeSeconds * 1000) / steps;
        let step = 0;
        fallbackFadeRef.current = setInterval(() => {
          step += 1;
          audio.volume = Math.min(targetVol, (step / steps) * targetVol);
          if (step >= steps && fallbackFadeRef.current) {
            clearInterval(fallbackFadeRef.current);
            fallbackFadeRef.current = null;
          }
        }, stepMs);
      })
      .catch(() => {});
  };

  const playUrl = (url: string, fadeSeconds = 3.0) => {
    activeUrlRef.current = url;
    const cached = bufferCacheRef.current.get(url);
    if (cached) {
      startBuffer(cached, fadeSeconds);
      return;
    }

    // Start decoding asynchronously; AudioContext is already unlocked by user click!
    fetchAndDecode(url).then((decoded) => {
      // Ignore if track changed while loading
      if (activeUrlRef.current !== url || !startedRef.current) return;
      if (decoded) {
        startBuffer(decoded, fadeSeconds);
      } else {
        startFallbackHtmlAudio(url, fadeSeconds);
      }
    });
  };

  // Expose imperative handle to ExperienceShell / OpeningScene
  useEffect(() => {
    handleRef.current = {
      unlockAndPlay: (trackUrl?: string | null) => {
        if (!music.enabled) return;
        const url = trackUrl || defaultSrc;
        if (!url) return;
        startedRef.current = true;
        // MUST run synchronously inside the click handler!
        ensureContext();
        playUrl(url, 3.0);
      },
      switchTrack: (trackUrl: string | null) => {
        if (!music.enabled || !startedRef.current || !trackUrl) return;
        if (trackUrl === activeUrlRef.current) return;
        const gain = gainRef.current;
        const ctx = ctxRef.current;
        if (gain && ctx && sourceRef.current) {
          const now = ctx.currentTime;
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(gain.gain.value, now);
          gain.gain.linearRampToValueAtTime(0.0001, now + 0.7);
          setTimeout(() => playUrl(trackUrl, 2.2), 720);
        } else {
          playUrl(trackUrl, 2.2);
        }
      },
    };
  });

  // Pre-fetch & pre-decode main track while user is still on the intro screen
  useEffect(() => {
    if (!music.enabled || !defaultSrc) return;
    let cancelled = false;
    fetch(defaultSrc, { mode: "cors" })
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then(async (arr) => {
        if (!arr || cancelled) return;
        if (typeof window === "undefined") return;
        // Decode with an OfflineAudioContext so we don't even touch autoplay before click
        const Offline =
          window.OfflineAudioContext ||
          (
            window as unknown as {
              webkitOfflineAudioContext?: typeof OfflineAudioContext;
            }
          ).webkitOfflineAudioContext;
        if (!Offline) return;
        const tmp = new Offline(2, 44100, 44100);
        const decoded = await tmp.decodeAudioData(arr);
        if (!cancelled) {
          bufferCacheRef.current.set(defaultSrc, decoded);
        }
      })
      .catch(() => {
        // Fallback audio element handles playback if CORS blocks pre-decode
      });
    return () => {
      cancelled = true;
    };
  }, [music.enabled, defaultSrc]);

  // Smoothly switch if activeTrackUrl changes (e.g. opening Final Letter with a finale track)
  useEffect(() => {
    if (startedRef.current && activeTrackUrl) {
      handleRef.current?.switchTrack(activeTrackUrl);
    }
  }, [activeTrackUrl, handleRef]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (fallbackFadeRef.current) clearInterval(fallbackFadeRef.current);
      try {
        sourceRef.current?.stop();
        sourceRef.current?.disconnect();
        ctxRef.current?.close();
      } catch {
        // Ignore
      }
    };
  }, []);

  if (!music.enabled || !defaultSrc) return null;

  return (
    <audio
      ref={fallbackAudioRef}
      loop
      playsInline
      preload="auto"
      className="hidden"
      aria-hidden="true"
    />
  );
}
