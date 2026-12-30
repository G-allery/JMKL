import type { CSSProperties } from "react";
import type { AppearanceSettings } from "./types";

export function buildPaletteStyle(
  appearance: AppearanceSettings,
): CSSProperties {
  return {
    ["--palette-burgundy" as string]: appearance.color_burgundy || "#641E2B",
    ["--palette-forest" as string]: appearance.color_forest || "#183D32",
    ["--palette-cream" as string]: appearance.color_cream || "#F3EBDD",
    ["--palette-gold" as string]: appearance.color_gold || "#C5A46D",
    ["--palette-charcoal" as string]: appearance.color_charcoal || "#171717",
  };
}
