"use client";

import { useEffect, useRef } from "react";

interface SnowCanvasProps {
  enabled: boolean;
  calm?: boolean;
  density?: "light" | "medium";
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  opacity: number;
  phase: number;
}

export function SnowCanvas({
  enabled,
  calm = false,
  density = "light",
  className = "pointer-events-none fixed inset-0 z-20",
}: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const count =
      density === "medium"
        ? isMobile
          ? 36
          : 68
        : isMobile
          ? 24
          : 44;

    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.1 + 0.6,
      speedY: Math.random() * 0.55 + 0.22,
      speedX: (Math.random() - 0.5) * 0.22,
      opacity: Math.random() * 0.5 + 0.16,
      phase: Math.random() * Math.PI * 2,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let tick = 0;
    const draw = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(tick + f.phase) * 0.22;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 235, 221, ${f.opacity})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled, calm, density]);

  if (!enabled || calm) return null;

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
