import React from "react";

export function WaxSeal({
  label = "8",
  color = "var(--palette-burgundy)",
  gold = false,
  size = "md",
  className = "",
}: {
  label?: string;
  color?: string;
  gold?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "sm"
      ? "h-10 w-10 text-xs"
      : size === "lg"
        ? "h-20 w-20 text-lg"
        : "h-14 w-14 text-sm";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full select-none shadow-[0_8px_18px_rgba(0,0,0,0.42),inset_0_2px_4px_rgba(255,255,255,0.22),inset_0_-3px_6px_rgba(0,0,0,0.4)] ${sizeClass} ${className}`}
      style={{
        background: gold
          ? "radial-gradient(circle at 35% 30%, #e4ca93 0%, #c5a46d 48%, #7e6030 100%)"
          : `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${color} 78%, #f3ebdd) 0%, ${color} 55%, color-mix(in srgb, ${color} 60%, #000) 100%)`,
      }}
      aria-hidden="true"
    >
      <span
        className={`absolute inset-[5px] rounded-full border ${
          gold ? "border-[#4b3818]/40" : "border-[var(--palette-gold)]/45"
        }`}
      />
      <span
        className={`font-editorial font-semibold tracking-wider ${
          gold ? "text-[#2c1f0a]" : "text-[var(--palette-cream)]"
        }`}
      >
        {label}
      </span>
    </span>
  );
}

export function FairyLights({ enabled = true }: { enabled?: boolean }) {
  if (!enabled) return null;
  const bulbs = [8, 22, 36, 50, 64, 78, 92];
  return (
    <div
      className="pointer-events-none relative mx-auto h-10 w-full max-w-6xl overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1000 40"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          d="M0,6 Q125,30 250,14 T500,18 T750,14 T1000,6"
          fill="none"
          stroke="rgba(197, 164, 109, 0.28)"
          strokeWidth="1.2"
        />
      </svg>
      <div className="absolute inset-0">
        {bulbs.map((left, idx) => (
          <span
            key={left}
            className="animate-fairy-glow absolute rounded-full"
            style={{
              left: `${left}%`,
              top: idx % 2 === 0 ? "18px" : "12px",
              width: "5px",
              height: "5px",
              backgroundColor: "#f0d49a",
              boxShadow:
                "0 0 10px 3px rgba(240, 212, 154, 0.55), 0 0 22px 6px rgba(197, 164, 109, 0.28)",
              animationDelay: `${idx * 0.55}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function PineCorner({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 120"
      className={`pointer-events-none select-none opacity-25 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0,10 Q60,28 150,86"
        stroke="#C5A46D"
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      {[18, 36, 56, 76, 96, 118].map((x, i) => (
        <g key={x} transform={`translate(${x}, ${14 + i * 11}) rotate(${14 + i * 4})`}>
          <line x1="0" y1="0" x2="26" y2="-16" stroke="#183D32" strokeWidth="2.2" />
          <line x1="0" y1="0" x2="18" y2="-22" stroke="#245344" strokeWidth="1.6" />
          <line x1="0" y1="0" x2="-8" y2="24" stroke="#183D32" strokeWidth="2" />
          <line x1="0" y1="0" x2="10" y2="20" stroke="#245344" strokeWidth="1.4" />
        </g>
      ))}
      <circle cx="48" cy="24" r="3" fill="#641E2B" />
      <circle cx="54" cy="29" r="2.6" fill="#7d2535" />
      <circle cx="44" cy="30" r="2.2" fill="#641E2B" />
    </svg>
  );
}

export function VintageDivider({
  symbol = "✦",
  light = false,
}: {
  symbol?: string;
  light?: boolean;
}) {
  return (
    <div className="mx-auto flex w-full max-w-xs items-center justify-center gap-4 py-2">
      <span
        className={`h-px flex-1 ${
          light ? "bg-[var(--palette-burgundy)]/25" : "bg-[var(--palette-gold)]/30"
        }`}
      />
      <span
        className={`text-xs ${
          light ? "text-[var(--palette-burgundy)]/70" : "text-[var(--palette-gold)]/80"
        }`}
      >
        {symbol}
      </span>
      <span
        className={`h-px flex-1 ${
          light ? "bg-[var(--palette-burgundy)]/25" : "bg-[var(--palette-gold)]/30"
        }`}
      />
    </div>
  );
}

export function ArchivalCorners({ className = "" }: { className?: string }) {
  return (
    <>
      <span
        className={`pointer-events-none absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-[var(--palette-gold)]/55 ${className}`}
        aria-hidden="true"
      />
      <span
        className={`pointer-events-none absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-[var(--palette-gold)]/55 ${className}`}
        aria-hidden="true"
      />
      <span
        className={`pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-[var(--palette-gold)]/55 ${className}`}
        aria-hidden="true"
      />
      <span
        className={`pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-[var(--palette-gold)]/55 ${className}`}
        aria-hidden="true"
      />
    </>
  );
}
