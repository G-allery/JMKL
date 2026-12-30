"use client";

import { useEffect, useRef } from "react";

interface FireworksCanvasProps {
  enabled: boolean;
  calm?: boolean;
  burstKey: number;
  active: boolean;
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
}

const COLORS = [
  "232, 204, 146", // antique gold highlight
  "197, 164, 109", // antique gold
  "243, 235, 221", // warm cream
  "214, 138, 128", // muted warm rose-burgundy
];

export function FireworksCanvas({
  enabled,
  calm = false,
  burstKey,
  active,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const spawnRef = useRef<((cx?: number, cy?: number) => void) | null>(null);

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
      canvas.height = parent?.clientHeight ?? 520;
    };
    resize();
    window.addEventListener("resize", resize);

    const spawnBurst = (cx?: number, cy?: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const originX = cx ?? w * (0.18 + Math.random() * 0.64);
      const originY = cy ?? h * (0.16 + Math.random() * 0.36);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = w < 640 ? 28 : 42;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.1 + Math.random() * 2.4;
        sparksRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 56 + Math.random() * 34,
          color,
          size: 1.1 + Math.random() * 1.4,
        });
      }
    };
    spawnRef.current = spawnBurst;

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const next: Spark[] = [];
      for (const s of sparksRef.current) {
        s.life += 1;
        if (s.life >= s.maxLife) continue;
        s.vx *= 0.98;
        s.vy = s.vy * 0.98 + 0.028;
        s.x += s.vx;
        s.y += s.vy;
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha + 0.35, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${(alpha * 0.85).toFixed(3)})`;
        ctx.fill();
        next.push(s);
      }
      sparksRef.current = next;
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    let timer: ReturnType<typeof setInterval> | null = null;
    if (active) {
      spawnBurst();
      timer = setInterval(() => {
        if (Math.random() > 0.25) spawnBurst();
      }, 3600);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (timer) clearInterval(timer);
      window.removeEventListener("resize", resize);
    };
  }, [enabled, calm, active]);

  useEffect(() => {
    if (burstKey > 0 && spawnRef.current) {
      spawnRef.current();
      const t = setTimeout(() => spawnRef.current?.(), 340);
      const t2 = setTimeout(() => spawnRef.current?.(), 720);
      return () => {
        clearTimeout(t);
        clearTimeout(t2);
      };
    }
  }, [burstKey]);

  if (!enabled || calm) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
