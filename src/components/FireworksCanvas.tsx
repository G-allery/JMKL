"use client";

import { useEffect, useRef } from "react";
import { playFireworkBurst } from "@/lib/sound";

interface FireworksCanvasProps {
  enabled: boolean;
  calm?: boolean;
  burstKey: number;
  active: boolean;
  sfxEnabled?: boolean;
  launchCoords?: { x: number; y: number; seq: number } | null;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
  pattern: "chrysanthemum" | "ring" | "willow" | "double";
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
  flicker: boolean;
  trail: { x: number; y: number }[];
}

interface Flash {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
}

const PALETTE = [
  "245, 214, 148", // champagne gold
  "212, 168, 96",  // antique gold
  "248, 240, 224", // warm ivory
  "224, 136, 128", // warm rose-burgundy
  "240, 178, 108", // amber lantern
  "168, 206, 186", // subtle pine silver-green
];

const PATTERNS: Rocket["pattern"][] = [
  "chrysanthemum",
  "ring",
  "willow",
  "double",
];

export function FireworksCanvas({
  enabled,
  calm = false,
  burstKey,
  active,
  sfxEnabled = false,
  launchCoords,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const flashesRef = useRef<Flash[]>([]);
  const launchRef = useRef<((tx?: number, ty?: number, playSound?: boolean) => void) | null>(null);
  const sfxRef = useRef(sfxEnabled);

  useEffect(() => {
    sfxRef.current = sfxEnabled;
  }, [sfxEnabled]);

  useEffect(() => {
    if (!enabled || calm) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent?.clientWidth ?? window.innerWidth;
      canvas.height = parent?.clientHeight ?? 620;
    };
    resize();
    window.addEventListener("resize", resize);

    const detonate = (
      x: number,
      y: number,
      color: string,
      pattern: Rocket["pattern"],
      withSound: boolean,
    ) => {
      if (withSound && sfxRef.current) {
        playFireworkBurst(0.24);
      }

      flashesRef.current.push({
        x,
        y,
        r: 90,
        life: 0,
        maxLife: 18,
        color,
      });

      const isMobile = canvas.width < 640;
      const baseCount = isMobile ? 48 : 76;
      const secondaryColor =
        PALETTE[Math.floor(Math.random() * PALETTE.length)];

      if (pattern === "ring") {
        for (let i = 0; i < baseCount; i++) {
          const angle = (Math.PI * 2 * i) / baseCount;
          const speed = 3.2 + (Math.random() - 0.5) * 0.28;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 62 + Math.random() * 20,
            color,
            size: 2.2,
            gravity: 0.035,
            drag: 0.968,
            flicker: false,
            trail: [],
          });
        }
      } else if (pattern === "willow") {
        for (let i = 0; i < baseCount; i++) {
          const angle = (Math.PI * 2 * i) / baseCount + (Math.random() - 0.5) * 0.25;
          const speed = 1.6 + Math.random() * 2.8;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.6,
            life: 0,
            maxLife: 92 + Math.random() * 34,
            color: "245, 214, 148",
            size: 1.8,
            gravity: 0.055,
            drag: 0.972,
            flicker: true,
            trail: [],
          });
        }
      } else if (pattern === "double") {
        // Outer burst
        for (let i = 0; i < baseCount; i++) {
          const angle = (Math.PI * 2 * i) / baseCount + (Math.random() - 0.5) * 0.14;
          const speed = 3.1 + Math.random() * 1.4;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 68 + Math.random() * 26,
            color,
            size: 2.1,
            gravity: 0.04,
            drag: 0.964,
            flicker: true,
            trail: [],
          });
        }
        // Inner core ring
        for (let i = 0; i < Math.floor(baseCount * 0.45); i++) {
          const angle = (Math.PI * 2 * i) / Math.floor(baseCount * 0.45);
          const speed = 1.4 + Math.random() * 0.5;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 56 + Math.random() * 20,
            color: secondaryColor,
            size: 2.3,
            gravity: 0.032,
            drag: 0.965,
            flicker: false,
            trail: [],
          });
        }
      } else {
        // Chrysanthemum
        for (let i = 0; i < baseCount; i++) {
          const angle = (Math.PI * 2 * i) / baseCount + (Math.random() - 0.5) * 0.22;
          const speed = 1.3 + Math.random() * 3.8;
          sparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 66 + Math.random() * 32,
            color: i % 4 === 0 ? secondaryColor : color,
            size: 1.7 + Math.random() * 1.4,
            gravity: 0.042,
            drag: 0.965,
            flicker: Math.random() > 0.45,
            trail: [],
          });
        }
      }
    };

    const launchRocket = (tx?: number, ty?: number, playSound = true) => {
      const w = canvas.width;
      const h = canvas.height;
      const targetX = tx ?? w * (0.14 + Math.random() * 0.72);
      const targetY = ty ?? h * (0.12 + Math.random() * 0.34);
      const startX = targetX + (Math.random() - 0.5) * 140;
      const startY = h * 0.92;
      const frames = 28 + Math.random() * 12;

      rocketsRef.current.push({
        x: startX,
        y: startY,
        vx: (targetX - startX) / frames,
        vy: (targetY - startY) / frames,
        targetY,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        trail: [],
        pattern: PATTERNS[Math.floor(Math.random() * PATTERNS.length)],
      });
      if (playSound && !sfxRef.current) return;
    };

    launchRef.current = launchRocket;

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw bloom flashes
      const nextFlashes: Flash[] = [];
      for (const fl of flashesRef.current) {
        fl.life += 1;
        if (fl.life >= fl.maxLife) continue;
        const a = (1 - fl.life / fl.maxLife) * 0.36;
        const grad = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.r);
        grad.addColorStop(0, `rgba(${fl.color}, ${a.toFixed(3)})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
        nextFlashes.push(fl);
      }
      flashesRef.current = nextFlashes;

      // Update & draw rising rockets
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (const pt of r.trail) ctx.lineTo(pt.x, pt.y);
          ctx.strokeStyle = `rgba(${r.color}, 0.65)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 248, 224, 0.95)";
        ctx.fill();

        if (r.y <= r.targetY) {
          detonate(r.x, r.y, r.color, r.pattern, true);
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      // Update & draw sparks with silky comet tails
      const nextSparks: Spark[] = [];
      for (const s of sparksRef.current) {
        s.life += 1;
        if (s.life >= s.maxLife) continue;
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;

        const progress = s.life / s.maxLife;
        const baseAlpha = Math.max(0, 1 - progress);
        const alpha =
          s.flicker && Math.random() > 0.72 ? baseAlpha * 0.35 : baseAlpha;

        if (s.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (const pt of s.trail) ctx.lineTo(pt.x, pt.y);
          ctx.strokeStyle = `rgba(${s.color}, ${(alpha * 0.52).toFixed(3)})`;
          ctx.lineWidth = s.size * 0.75;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * baseAlpha), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${(alpha * 0.95).toFixed(3)})`;
        ctx.fill();
        nextSparks.push(s);
      }
      sparksRef.current = nextSparks;

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    let timer: ReturnType<typeof setInterval> | null = null;
    if (active) {
      launchRocket(undefined, undefined, false);
      timer = setInterval(() => {
        if (Math.random() > 0.25) launchRocket(undefined, undefined, false);
      }, 3200);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (timer) clearInterval(timer);
      window.removeEventListener("resize", resize);
    };
  }, [enabled, calm, active]);

  // Grand multi-wave volley when user hits "Light the sky"
  useEffect(() => {
    if (burstKey === 0 || !launchRef.current) return;
    const delays = [0, 180, 380, 620, 920, 1180, 1520, 1860];
    const timers = delays.map((ms) =>
      setTimeout(() => launchRef.current?.(undefined, undefined, true), ms),
    );
    return () => timers.forEach(clearTimeout);
  }, [burstKey]);

  // Direct launch wherever user clicks/taps on the sky
  useEffect(() => {
    if (!launchCoords || !launchRef.current) return;
    launchRef.current(launchCoords.x, launchCoords.y, true);
  }, [launchCoords]);

  if (!enabled || calm) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
