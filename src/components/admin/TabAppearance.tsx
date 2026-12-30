"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { CLASSIC_PALETTE } from "@/lib/defaults";
import type { AppearanceSettings } from "@/lib/types";
import {
  MediaUploader,
  SectionCard,
  ToggleSwitch,
  adminPost,
  primaryBtnClass,
  secondaryBtnClass,
} from "./AdminUi";

export function TabAppearance({
  appearance: initialAppearance,
  onSaved,
  notify,
}: {
  appearance: AppearanceSettings;
  onSaved: (a: AppearanceSettings) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [appearance, setAppearance] = useState(initialAppearance);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminPost("save_appearance", appearance);
      onSaved(appearance);
      notify("Appearance & visual effects saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  const colorFields: {
    key: keyof typeof CLASSIC_PALETTE;
    label: string;
  }[] = [
    { key: "color_burgundy", label: "Deep Burgundy" },
    { key: "color_forest", label: "Forest Green" },
    { key: "color_cream", label: "Warm Cream" },
    { key: "color_gold", label: "Antique Gold" },
    { key: "color_charcoal", label: "Dark Charcoal" },
  ];

  return (
    <SectionCard
      title="Palette, Backgrounds & Atmosphere"
      subtitle="Fine-tune the vintage Christmas color palette and subtle visual decorations."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAppearance({ ...appearance, ...CLASSIC_PALETTE })}
            className={secondaryBtnClass}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Classic Palette
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={primaryBtnClass}
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Appearance"}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {colorFields.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center gap-3 rounded-sm border border-[#C5A46D]/20 bg-black/30 p-3"
            >
              <input
                type="color"
                value={appearance[key]}
                onChange={(e) =>
                  setAppearance({ ...appearance, [key]: e.target.value })
                }
                className="h-9 w-11 cursor-pointer rounded border border-[#C5A46D]/30 bg-transparent"
              />
              <div>
                <span className="block text-xs text-[#F3EBDD]">{label}</span>
                <span className="font-mono text-[10px] text-[#C5A46D]/75">
                  {appearance[key]}
                </span>
              </div>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[#C5A46D]/15 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <ToggleSwitch
            label="Gentle snowfall particles"
            checked={appearance.enable_snowfall}
            onChange={(v) =>
              setAppearance({ ...appearance, enable_snowfall: v })
            }
          />
          <ToggleSwitch
            label="Subtle film grain texture"
            checked={appearance.enable_film_grain}
            onChange={(v) =>
              setAppearance({ ...appearance, enable_film_grain: v })
            }
          />
          <ToggleSwitch
            label="Warm fairy lights"
            checked={appearance.enable_fairy_lights}
            onChange={(v) =>
              setAppearance({ ...appearance, enable_fairy_lights: v })
            }
          />
          <ToggleSwitch
            label="New Year fireworks"
            checked={appearance.enable_fireworks}
            onChange={(v) =>
              setAppearance({ ...appearance, enable_fireworks: v })
            }
          />
          <ToggleSwitch
            label="Calm animations (reduced motion)"
            checked={appearance.calm_animations}
            onChange={(v) =>
              setAppearance({ ...appearance, calm_animations: v })
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-[#C5A46D]/15 pt-5 md:grid-cols-3">
          <MediaUploader
            label="Opening Scene Background"
            value={appearance.opening_background_url}
            folder="backgrounds"
            onChange={(url) =>
              setAppearance({ ...appearance, opening_background_url: url })
            }
            onError={(m) => notify(m, true)}
          />
          <MediaUploader
            label="Homepage Hero Background"
            value={appearance.hero_background_url}
            folder="backgrounds"
            onChange={(url) =>
              setAppearance({ ...appearance, hero_background_url: url })
            }
            onError={(m) => notify(m, true)}
          />
          <MediaUploader
            label="New Year Section Background"
            value={appearance.new_year_background_url}
            folder="backgrounds"
            onChange={(url) =>
              setAppearance({ ...appearance, new_year_background_url: url })
            }
            onError={(m) => notify(m, true)}
          />
        </div>
      </div>
    </SectionCard>
  );
}
