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

const INITIAL_FADE_IN_SEC = 2.4;
const LOOP_CROSSFADE_SEC = 5.5;

/**
 * Finds the true audible start & end bounds using 50ms RMS energy windows.
 * Aggressively trims MP3 encoder padding, quiet intros, and long fade-out tails
 * (scans up to 20s from start and 28s from end).
 */
function findMusicalBounds(buffer: AudioBuffer): {
  start: number;
  end: number;
} {
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const channels = buffer.numberOfChannels;
  const winSize = Math.max(256, Math.floor(sr * 0.05));
  const rmsThreshold = 0.012;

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
  const maxStart = Math.min(len - winSize, sr * 20);
  for (let i = 0; i < maxStart; i += winSize) {
    if (windowRms(i) > rmsThreshold) {
      startSample = Math.max(0, i);
      break;
    }
  }

  let endSample = len;
  const minEnd = Math.max(startSample + sr * 4, len - sr * 28);
  for (let i = len - winSize; i >= minEnd; i -= winSize) {
    if (windowRms(i) > rmsThreshold) {
      endSample = Math.min(len, i + winSize);
      break;
    }
  }

  const start = startSample / sr;
  const end = endSample / sr;
  if (end - start < 6) {
    return { start: 0, end: buffer.duration };
  }
  return { start, end };
}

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
 * Instant-Start Hybrid Seamless Looper:
 * 1) Plays IMMEDIATELY (~100ms) on click/reload via streaming HTML5 <audio> (Deck A) — never waits for full download!
 * 2) Simultaneously unlocks AudioContext + Deck B inside that same user gesture (works on iOS Safari!).
 * 3) Decodes the MP3 in the background while Deck A is already playing.
 * 4) Once decoded, trims ALL silent padding / quiet fade-outs via RMS analysis and crossfades
 *    every loop round cleanly with dual equal-power Web Audio decks (zero gap, zero pause!).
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
  const bufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const boundsCacheRef = useRef<Map<string, { start: number; end: number }>>(new Map());

  const startedRef = useRef(false);
  const mutedRef = useRef(false);
  const activeUrlRef = useRef<string | null>(null);
  const sessionIdRef = useRef(0);
  const modeRef = useRef<"html" | "webaudio">("html");
  const activeDeckRef = useRef<"A" | "B">("A");
  const switchingRef = useRef(false);

  const activeNodesRef = useRef<{ source: AudioBufferSourceNode; gain: GainNode }[]>([]);
  const nextRoundTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const monitorTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeTimersRef = useRef<ReturnType<typeof setInterval>[]>([]);

  const defaultSrc =
    activeTrackUrl || music.main_track_url || music.intro_track_url || null;
  const targetVol = Math.min(
    1,
    Math.max(0.05, Number(music.default_volume ?? 0.45)),
  );

  const clearTimers = () => {
    if (nextRoundTimerRef.current) {
      clearTimeout(nextRoundTimerRef.current);
      nextRoundTimerRef.current = null;
    }
    if (monitorTimerRef.current) {
      clearInterval(monitorTimerRef.current);
      monitorTimerRef.current = null;
    }
    fadeTimersRef.current.forEach(clearInterval);
    fadeTimersRef.current = [];
  };

  const ensureContext = () => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.value = mutedRef.current ? 0 : 1;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  };

  const stopWebAudioNodes = (fadeSec = 0) => {
    const ctx = ctxRef.current;
    const nodes = activeNodesRef.current;
    activeNodesRef.current = [];
    for (const n of nodes) {
      try {
        if (ctx && fadeSec > 0) {
          const now = ctx.currentTime;
          n.gain.gain.cancelScheduledValues(now);
          n.gain.gain.setValueAtTime(Math.max(0.0001, n.gain.gain.value), now);
          n.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
          n.source.stop(now + fadeSec + 0.05);
        } else {
          n.source.stop();
          n.source.disconnect();
          n.gain.disconnect();
        }
      } catch {
        // Ignore
      }
    }
  };

  const fadeHtmlEl = (
    el: HTMLAudioElement,
    from: number,
    to: number,
    sec: number,
    onDone?: () => void,
  ) => {
    const steps = 28;
    const ms = Math.max(20, (sec * 1000) / steps);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      const t = Math.min(1, i / steps);
      const eased =
        to > from
          ? Math.sin(t * Math.PI * 0.5)
          : 1 - Math.cos(t * Math.PI * 0.5);
      const val = from + (to - from) * eased;
      el.volume = mutedRef.current ? 0 : Math.max(0, Math.min(1, val));
      if (i >= steps) {
        clearInterval(id);
        fadeTimersRef.current = fadeTimersRef.current.filter((x) => x !== id);
        onDone?.();
      }
    }, ms);
    fadeTimersRef.current.push(id);
  };

  const scheduleWebAudioRound = (
    buffer: AudioBuffer,
    bounds: { start: number; end: number },
    fadeInSec: number,
    offsetWithinRound: number,
    mySession: number,
  ) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || sessionIdRef.current !== mySession || !startedRef.current) {
      return;
    }

    const totalPlayable = Math.max(2, bounds.end - bounds.start);
    const startPos = Math.min(bounds.end - 1, bounds.start + Math.max(0, offsetWithinRound));
    const remaining = Math.max(1, bounds.end - startPos);
    const crossfadeSec = Math.min(LOOP_CROSSFADE_SEC, totalPlayable * 0.28);

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    source.connect(gain);
    gain.connect(master);

    const now = ctx.currentTime;
    const effFadeIn = Math.min(fadeInSec, remaining * 0.4);
    gain.gain.setValueCurveAtTime(
      buildEqualPowerCurve("in", targetVol),
      now,
      Math.max(0.12, effFadeIn),
    );

    const effFadeOut = Math.min(crossfadeSec, Math.max(0.25, remaining - effFadeIn - 0.1));
    const fadeOutAt = now + remaining - effFadeOut;
    if (fadeOutAt > now + effFadeIn) {
      gain.gain.setValueCurveAtTime(
        buildEqualPowerCurve("out", targetVol),
        fadeOutAt,
        effFadeOut,
      );
    }

    source.start(now, startPos, remaining);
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

    const nextDelayMs = Math.max(400, (remaining - effFadeOut) * 1000);
    nextRoundTimerRef.current = setTimeout(() => {
      scheduleWebAudioRound(buffer, bounds, crossfadeSec, 0, mySession);
    }, nextDelayMs);
  };

  /**
   * Monitors HTML5 Deck A/B for early crossfade AND safety-net fallback on `ended`.
   */
  const startHtmlMonitor = (mySession: number) => {
    if (monitorTimerRef.current) clearInterval(monitorTimerRef.current);
    monitorTimerRef.current = setInterval(() => {
      if (
        modeRef.current !== "html" ||
        sessionIdRef.current !== mySession ||
        !startedRef.current ||
        switchingRef.current
      ) {
        return;
      }

      const a = deckARef.current;
      const b = deckBRef.current;
      if (!a || !b) return;
      const curr = activeDeckRef.current === "A" ? a : b;
      const next = activeDeckRef.current === "A" ? b : a;

      const dur = curr.duration;
      const crossfadeSec = Number.isFinite(dur)
        ? Math.min(LOOP_CROSSFADE_SEC, Math.max(2.0, dur * 0.25))
        : LOOP_CROSSFADE_SEC;

      if (
        !curr.paused &&
        Number.isFinite(dur) &&
        dur > 4 &&
        dur - curr.currentTime <= crossfadeSec
      ) {
        switchingRef.current = true;
        next.currentTime = 0;
        next.volume = 0;
        next.muted = mutedRef.current;
        next
          .play()
          .then(() => {
            fadeHtmlEl(next, 0, targetVol, crossfadeSec);
            fadeHtmlEl(curr, curr.volume, 0, crossfadeSec, () => {
              curr.pause();
              curr.currentTime = 0;
              activeDeckRef.current =
                activeDeckRef.current === "A" ? "B" : "A";
              switchingRef.current = false;
            });
          })
          .catch(() => {
            switchingRef.current = false;
          });
      }
    }, 100);
  };

  /**
   * Fetches and decodes track in the background, then seamlessly hands off
   * from streaming HTML5 Deck A to sample-accurate Web Audio dual-deck crossfade!
   */
  const upgradeToWebAudioInBackground = (url: string, mySession: number) => {
    const startHandoff = (buffer: AudioBuffer) => {
      if (
        sessionIdRef.current !== mySession ||
        !startedRef.current ||
        modeRef.current === "webaudio"
      ) {
        return;
      }

      const bounds =
        boundsCacheRef.current.get(url) ?? findMusicalBounds(buffer);
      boundsCacheRef.current.set(url, bounds);

      const currHtml =
        activeDeckRef.current === "A" ? deckARef.current : deckBRef.current;
      const otherHtml =
        activeDeckRef.current === "A" ? deckBRef.current : deckARef.current;

      const currentPos = currHtml?.currentTime ?? 0;
      const offsetInRound = Math.max(0, currentPos - bounds.start);

      // If we're very close to the end, just jump cleanly to round start
      const effectiveOffset =
        bounds.start + offsetInRound >= bounds.end - 3 ? 0 : offsetInRound;

      modeRef.current = "webaudio";
      if (monitorTimerRef.current) {
        clearInterval(monitorTimerRef.current);
        monitorTimerRef.current = null;
      }

      // Smooth 1.2s handoff from HTML5 stream -> Web Audio exact loop engine
      scheduleWebAudioRound(buffer, bounds, 1.2, effectiveOffset, mySession);

      if (currHtml && !currHtml.paused) {
        fadeHtmlEl(currHtml, currHtml.volume, 0, 1.2, () => {
          currHtml.pause();
          currHtml.currentTime = 0;
        });
      }
      if (otherHtml) {
        otherHtml.pause();
        otherHtml.currentTime = 0;
      }
    };

    const cached = bufferCacheRef.current.get(url);
    if (cached) {
      startHandoff(cached);
      return;
    }

    fetch(url, { mode: "cors" })
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then(async (arr) => {
        if (!arr || sessionIdRef.current !== mySession) return;
        const ctx = ensureContext();
        if (!ctx) return;
        const decoded = await ctx.decodeAudioData(arr.slice(0));
        bufferCacheRef.current.set(url, decoded);
        startHandoff(decoded);
      })
      .catch(() => {
        // Stay seamlessly on dual HTML5 fallback monitor
      });
  };

  const playUrlInstant = (url: string, fadeSec: number) => {
    clearTimers();
    stopWebAudioNodes(0.4);
    switchingRef.current = false;
    activeUrlRef.current = url;
    sessionIdRef.current += 1;
    const mySession = sessionIdRef.current;

    // 1) Synchronously unlock Web Audio context inside the user gesture
    ensureContext();

    // 2) If buffer is already decoded in memory, start Web Audio immediately!
    const cached = bufferCacheRef.current.get(url);
    if (cached && ctxRef.current && masterGainRef.current) {
      const bounds =
        boundsCacheRef.current.get(url) ?? findMusicalBounds(cached);
      boundsCacheRef.current.set(url, bounds);
      modeRef.current = "webaudio";
      deckARef.current?.pause();
      deckBRef.current?.pause();
      scheduleWebAudioRound(cached, bounds, fadeSec, 0, mySession);
      return;
    }

    // 3) Otherwise start streaming IMMEDIATELY on Deck A (~100ms!) so user waits ZERO seconds
    modeRef.current = "html";
    activeDeckRef.current = "A";
    const a = deckARef.current;
    const b = deckBRef.current;
    if (!a || !b) return;

    const absUrl = new URL(url, window.location.origin).href;
    if (a.src !== absUrl) a.src = url;
    if (b.src !== absUrl) b.src = url;

    a.loop = false;
    b.loop = false;
    a.muted = mutedRef.current;
    b.muted = mutedRef.current;
    a.volume = 0;
    b.volume = 0;
    a.currentTime = 0;
    b.pause();
    b.currentTime = 0;

    // Safety net: if Deck A ever hits exact ended before crossfade, instantly restart
    a.onended = () => {
      if (
        modeRef.current === "html" &&
        sessionIdRef.current === mySession &&
        startedRef.current &&
        !switchingRef.current
      ) {
        a.currentTime = 0;
        a.play().catch(() => {});
      }
    };
    b.onended = () => {
      if (
        modeRef.current === "html" &&
        sessionIdRef.current === mySession &&
        startedRef.current &&
        !switchingRef.current
      ) {
        b.currentTime = 0;
        b.play().catch(() => {});
      }
    };

    const p = a.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        fadeHtmlEl(a, 0, targetVol, fadeSec);
        startHtmlMonitor(mySession);
        // Kick off background decode to upgrade to exact RMS-trimmed Web Audio crossfade loop
        upgradeToWebAudioInBackground(url, mySession);
      }).catch(() => {
        startedRef.current = false;
      });
    } else {
      fadeHtmlEl(a, 0, targetVol, fadeSec);
      startHtmlMonitor(mySession);
      upgradeToWebAudioInBackground(url, mySession);
    }
  };

  useEffect(() => {
    handleRef.current = {
      unlockAndPlay: (trackUrl?: string | null) => {
        if (!music.enabled) return;
        const url = trackUrl || defaultSrc;
        if (!url || startedRef.current) return;
        startedRef.current = true;
        playUrlInstant(url, INITIAL_FADE_IN_SEC);
      },
      switchTrack: (trackUrl: string | null) => {
        if (!music.enabled || !startedRef.current || !trackUrl) return;
        if (trackUrl === activeUrlRef.current) return;
        playUrlInstant(trackUrl, 2.0);
      },
      setMuted: (muted: boolean) => {
        mutedRef.current = muted;
        const ctx = ctxRef.current;
        const master = masterGainRef.current;
        if (ctx && master) {
          const now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(master.gain.value, now);
          master.gain.linearRampToValueAtTime(muted ? 0 : 1, now + 0.16);
        }
        if (deckARef.current) deckARef.current.muted = muted;
        if (deckBRef.current) deckBRef.current.muted = muted;
      },
      hasStarted: () => startedRef.current,
    };
  });

  useEffect(() => {
    if (startedRef.current && activeTrackUrl) {
      handleRef.current?.switchTrack(activeTrackUrl);
    }
  }, [activeTrackUrl, handleRef]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopWebAudioNodes(0);
      [deckARef.current, deckBRef.current].forEach((el) => {
        try {
          el?.pause();
        } catch {
          // Ignore
        }
      });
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
        src={defaultSrc}
        playsInline
        preload="auto"
        className="hidden"
        aria-hidden="true"
      />
      <audio
        ref={deckBRef}
        src={defaultSrc}
        playsInline
        preload="auto"
        className="hidden"
        aria-hidden="true"
      />
    </>
  );
}
