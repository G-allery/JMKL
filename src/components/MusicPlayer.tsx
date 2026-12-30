"use client";

import { useEffect, useRef } from "react";
import type { MusicSettings } from "@/lib/types";

export interface SeamlessAudioHandle {
  unlockAndPlay: (trackUrl?: string | null) => void;
  switchTrack: (trackUrl: string | null) => void;
  setMuted: (muted: boolean) => void;
  hasStarted: () => boolean;
}

interface MusicPlayerProps {
  handleRef: React.MutableRefObject<SeamlessAudioHandle | null>;
  music: MusicSettings;
  activeTrackUrl: string | null;
}

const INITIAL_FADE_IN_SEC = 3.0;
const LOOP_CROSSFADE_SEC = 3.8;

/**
 * Finds the true audible start and end bounds of a decoded AudioBuffer.
 * Uses RMS window energy (not single sample spikes) so quiet fade-ins,
 * MP3 encoder padding, and long fade-out tails are cleanly trimmed.
 */
function findMusicalBounds(buffer: AudioBuffer): {
  start: number;
  end: number;
} {
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const channels = buffer.numberOfChannels;
  const winSize = Math.max(256, Math.floor(sr * 0.05)); // 50ms RMS window
  const rmsThreshold = 0.008; // ignores room hiss & encoder padding

  const windowRms = (offset: number): number => {
    const end = Math.min(len, offset + winSize);
    const count = end - offset;
    if (count <= 0) return 0;
    let sumSq = 0;
    for (let i = offset; i < end; i++) {
      for (let ch = 0; ch < channels; ch++) {
        const s = buffer.getChannelData(ch)[i];
        sumSq += s * s;
      }
    }
    return Math.sqrt(sumSq / (count * channels));
  };

  let startSample = 0;
  const maxStart = Math.min(len - winSize, sr * 15);
  for (let i = 0; i < maxStart; i += winSize) {
    if (windowRms(i) > rmsThreshold) {
      startSample = Math.max(0, i);
      break;
    }
  }

  let endSample = len;
  const minEnd = Math.max(startSample + sr * 2, len - sr * 18);
  for (let i = len - winSize; i >= minEnd; i -= winSize) {
    if (windowRms(i) > rmsThreshold) {
      endSample = Math.min(len, i + winSize);
      break;
    }
  }

  const start = startSample / sr;
  const end = endSample / sr;
  if (end - start < 4) {
    return { start: 0, end: buffer.duration };
  }
  return { start, end };
}

/**
 * Generates an equal-power fade-in or fade-out gain curve
 * so overlapping songs keep constant perceived loudness with zero dip or bump.
 */
function buildEqualPowerCurve(
  direction: "in" | "out",
  targetVol: number,
  steps = 64,
): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(new ArrayBuffer(steps * 4));
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const v =
      direction === "in"
        ? Math.sin(t * Math.PI * 0.5)
        : Math.cos(t * Math.PI * 0.5);
    curve[i] = Math.max(0.0001, v * targetVol);
  }
  return curve;
}

/**
 * Dual-Deck Seamless Crossfade Music Engine (Web Audio API + Dual HTML5 fallback).
 * Guarantees zero blank silence between loop rounds and a lush 3s fade-in on entry.
 */
export function MusicPlayer({
  handleRef,
  music,
  activeTrackUrl,
}: MusicPlayerProps) {
  const deckARef = useRef<HTMLAudioElement | null>(null);
  const deckBRef = useRef<HTMLAudioElement | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const mutedRef = useRef(false);
  const bufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const activeUrlRef = useRef<string | null>(null);
  const startedRef = useRef(false);
  const sessionIdRef = useRef(0);

  // Active Web Audio deck nodes
  const activeNodesRef = useRef<{ source: AudioBufferSourceNode; gain: GainNode }[]>([]);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Dual HTML5 fallback state
  const htmlMonitorRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const htmlActiveDeckRef = useRef<"A" | "B">("A");
  const htmlSwitchingRef = useRef(false);
  const htmlFadeTimersRef = useRef<ReturnType<typeof setInterval>[]>([]);

  const defaultSrc =
    activeTrackUrl || music.main_track_url || music.intro_track_url || null;
  const targetVol = Math.min(
    1,
    Math.max(0.05, Number(music.default_volume ?? 0.45)),
  );

  const clearTimers = () => {
    if (nextTimerRef.current) {
      clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    if (htmlMonitorRef.current) {
      clearInterval(htmlMonitorRef.current);
      htmlMonitorRef.current = null;
    }
    htmlFadeTimersRef.current.forEach(clearInterval);
    htmlFadeTimersRef.current = [];
  };

  const stopAllWebAudio = (fadeOutSec = 0) => {
    const ctx = ctxRef.current;
    const nodes = activeNodesRef.current;
    activeNodesRef.current = [];
    for (const n of nodes) {
      try {
        if (ctx && fadeOutSec > 0) {
          const now = ctx.currentTime;
          n.gain.gain.cancelScheduledValues(now);
          n.gain.gain.setValueAtTime(Math.max(0.0001, n.gain.gain.value), now);
          n.gain.gain.linearRampToValueAtTime(0.0001, now + fadeOutSec);
          n.source.stop(now + fadeOutSec + 0.05);
        } else {
          n.source.stop();
          n.source.disconnect();
          n.gain.disconnect();
        }
      } catch {
        // Already stopped
      }
    }
  };

  const stopAllHtmlAudio = () => {
    [deckARef.current, deckBRef.current].forEach((el) => {
      if (!el) return;
      try {
        el.pause();
        el.currentTime = 0;
        el.volume = 0;
      } catch {
        // Ignore
      }
    });
  };

  const ensureContext = () => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      ctxRef.current = new Ctx();
      const master = ctxRef.current.createGain();
      master.gain.value = mutedRef.current ? 0 : 1;
      master.connect(ctxRef.current.destination);
      masterGainRef.current = master;
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  };

  /**
   * Schedules one round of a Web Audio buffer and recursively queues
   * an overlapping equal-power crossfade into the next round BEFORE it ends.
   */
  const playWebAudioRound = (
    buffer: AudioBuffer,
    bounds: { start: number; end: number },
    fadeInSec: number,
    mySession: number,
  ) => {
    const ctx = ctxRef.current;
    if (!ctx || sessionIdRef.current !== mySession || !startedRef.current) {
      return;
    }

    const playableLen = Math.max(1, bounds.end - bounds.start);
    const crossfadeSec = Math.min(LOOP_CROSSFADE_SEC, playableLen * 0.25);

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    source.connect(gain);
    gain.connect(masterGainRef.current ?? ctx.destination);

    const now = ctx.currentTime;
    const effectiveFadeIn = Math.min(fadeInSec, playableLen * 0.35);

    // Fade in smoothly using equal-power curve
    gain.gain.setValueCurveAtTime(
      buildEqualPowerCurve("in", targetVol),
      now,
      Math.max(0.1, effectiveFadeIn),
    );

    // Schedule fade-out at tail so it overlaps next round seamlessly
    const fadeOutStart = now + playableLen - crossfadeSec;
    gain.gain.setValueCurveAtTime(
      buildEqualPowerCurve("out", targetVol),
      Math.max(now + effectiveFadeIn + 0.05, fadeOutStart),
      crossfadeSec,
    );

    source.start(now, bounds.start, playableLen);
    const entry = { source, gain };
    activeNodesRef.current.push(entry);

    source.onended = () => {
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
      activeNodesRef.current = activeNodesRef.current.filter((x) => x !== entry);
    };

    // Queue next overlapping deck slightly early to guarantee zero gap
    const nextDelayMs = Math.max(500, (playableLen - crossfadeSec) * 1000);
    nextTimerRef.current = setTimeout(() => {
      playWebAudioRound(buffer, bounds, crossfadeSec, mySession);
    }, nextDelayMs);
  };

  /**
   * Dual HTML5 <audio> crossfade fallback (used only if CORS blocks Web Audio decode).
   */
  const startHtmlDualLoop = (url: string, mySession: number) => {
    const a = deckARef.current;
    const b = deckBRef.current;
    if (!a || !b) return;

    a.src = url;
    b.src = url;
    a.muted = mutedRef.current;
    b.muted = mutedRef.current;
    a.loop = false;
    b.loop = false;
    a.volume = 0;
    b.volume = 0;
    htmlActiveDeckRef.current = "A";
    htmlSwitchingRef.current = false;

    const fadeElement = (
      el: HTMLAudioElement,
      from: number,
      to: number,
      sec: number,
      onDone?: () => void,
    ) => {
      const steps = 28;
      const ms = (sec * 1000) / steps;
      let i = 0;
      const id = setInterval(() => {
        i += 1;
        const t = i / steps;
        const eased =
          to > from
            ? Math.sin(t * Math.PI * 0.5)
            : Math.cos(t * Math.PI * 0.5);
        el.volume = Math.max(
          0,
          Math.min(1, to > from ? from + (to - from) * eased : to + (from - to) * eased),
        );
        if (i >= steps) {
          clearInterval(id);
          onDone?.();
        }
      }, ms);
      htmlFadeTimersRef.current.push(id);
    };

    a.play()
      .then(() => {
        fadeElement(a, 0, targetVol, INITIAL_FADE_IN_SEC);
      })
      .catch(() => {});

    htmlMonitorRef.current = setInterval(() => {
      if (sessionIdRef.current !== mySession || !startedRef.current) return;
      const curr = htmlActiveDeckRef.current === "A" ? a : b;
      const next = htmlActiveDeckRef.current === "A" ? b : a;
      if (
        !htmlSwitchingRef.current &&
        curr.duration > 6 &&
        curr.duration - curr.currentTime <= LOOP_CROSSFADE_SEC
      ) {
        htmlSwitchingRef.current = true;
        next.currentTime = 0;
        next.volume = 0;
        next
          .play()
          .then(() => {
            fadeElement(next, 0, targetVol, LOOP_CROSSFADE_SEC);
            fadeElement(curr, curr.volume, 0, LOOP_CROSSFADE_SEC, () => {
              curr.pause();
              curr.currentTime = 0;
              htmlActiveDeckRef.current =
                htmlActiveDeckRef.current === "A" ? "B" : "A";
              htmlSwitchingRef.current = false;
            });
          })
          .catch(() => {
            htmlSwitchingRef.current = false;
          });
      }
    }, 150);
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
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      bufferCacheRef.current.set(url, decoded);
      return decoded;
    } catch {
      return null;
    }
  };

  const playTrack = (url: string, fadeInSec: number) => {
    clearTimers();
    stopAllWebAudio(0.6);
    stopAllHtmlAudio();

    activeUrlRef.current = url;
    sessionIdRef.current += 1;
    const mySession = sessionIdRef.current;

    const cached = bufferCacheRef.current.get(url);
    if (cached) {
      const bounds = findMusicalBounds(cached);
      playWebAudioRound(cached, bounds, fadeInSec, mySession);
      return;
    }

    // Decode into Web Audio buffer (AudioContext is already unlocked by click)
    fetchAndDecode(url).then((decoded) => {
      if (sessionIdRef.current !== mySession || !startedRef.current) return;
      if (decoded) {
        const bounds = findMusicalBounds(decoded);
        playWebAudioRound(decoded, bounds, fadeInSec, mySession);
      } else {
        startHtmlDualLoop(url, mySession);
      }
    });
  };

  // Expose imperative handle
  useEffect(() => {
    handleRef.current = {
      unlockAndPlay: (trackUrl?: string | null) => {
        if (!music.enabled) return;
        const url = trackUrl || defaultSrc;
        if (!url || startedRef.current) return;
        startedRef.current = true;
        // Unlock AudioContext synchronously inside user click gesture!
        ensureContext();
        playTrack(url, INITIAL_FADE_IN_SEC);
      },
      switchTrack: (trackUrl: string | null) => {
        if (!music.enabled || !startedRef.current || !trackUrl) return;
        if (trackUrl === activeUrlRef.current) return;
        playTrack(trackUrl, 2.4);
      },
      setMuted: (muted: boolean) => {
        mutedRef.current = muted;
        const ctx = ctxRef.current;
        const master = masterGainRef.current;
        if (ctx && master) {
          const now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(master.gain.value, now);
          master.gain.linearRampToValueAtTime(muted ? 0 : 1, now + 0.18);
        }
        if (deckARef.current) deckARef.current.muted = muted;
        if (deckBRef.current) deckBRef.current.muted = muted;
      },
      hasStarted: () => startedRef.current,
    };
  });

  // Pre-fetch raw audio bytes while user views the prison intro screen
  useEffect(() => {
    if (!music.enabled || !defaultSrc) return;
    let cancelled = false;
    fetch(defaultSrc, { mode: "cors" })
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then(async (arr) => {
        if (!arr || cancelled || typeof window === "undefined") return;
        const Offline =
          window.OfflineAudioContext ||
          (
            window as unknown as {
              webkitOfflineAudioContext?: typeof OfflineAudioContext;
            }
          ).webkitOfflineAudioContext;
        if (!Offline) return;
        const decoder = new Offline(2, 1, 44100);
        const decoded = await decoder.decodeAudioData(arr.slice(0));
        if (!cancelled) {
          bufferCacheRef.current.set(defaultSrc, decoded);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [music.enabled, defaultSrc]);

  // Smoothly crossfade if activeTrackUrl changes (e.g. finale track)
  useEffect(() => {
    if (startedRef.current && activeTrackUrl) {
      handleRef.current?.switchTrack(activeTrackUrl);
    }
  }, [activeTrackUrl, handleRef]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      stopAllWebAudio(0);
      stopAllHtmlAudio();
      try {
        ctxRef.current?.close();
      } catch {
        // Ignore
      }
    };
  }, []);

  if (!music.enabled || !defaultSrc) return null;

  return (
    <>
      <audio
        ref={deckARef}
        playsInline
        preload="auto"
        className="hidden"
        aria-hidden="true"
      />
      <audio
        ref={deckBRef}
        playsInline
        preload="auto"
        className="hidden"
        aria-hidden="true"
      />
    </>
  );
}
