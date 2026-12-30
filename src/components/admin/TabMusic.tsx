"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import type { MusicSettings } from "@/lib/types";
import {
  Field,
  MediaUploader,
  SectionCard,
  ToggleSwitch,
  adminPost,
  inputClass,
  primaryBtnClass,
} from "./AdminUi";

export function TabMusic({
  music: initialMusic,
  onSaved,
  notify,
}: {
  music: MusicSettings;
  onSaved: (m: MusicSettings) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [music, setMusic] = useState(initialMusic);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminPost("save_music", music);
      onSaved(music);
      notify("Music & audio settings saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard
      title="Music & Sound Atmosphere"
      subtitle="Upload warm background audio (MP3, M4A, WAV, OGG up to 15MB). Browser autoplay rules are always respected."
      action={
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={primaryBtnClass}
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save Audio"}
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ToggleSwitch
            label="Enable background music"
            checked={music.enabled}
            onChange={(v) => setMusic({ ...music, enabled: v })}
          />
          <ToggleSwitch
            label="Start after visitor enters"
            checked={music.autoplay_after_interaction}
            onChange={(v) =>
              setMusic({ ...music, autoplay_after_interaction: v })
            }
          />
          <ToggleSwitch
            label="Wax seal & paper sound effects"
            checked={music.sound_effects_enabled}
            onChange={(v) => setMusic({ ...music, sound_effects_enabled: v })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Track Label (EN)">
            <input
              className={inputClass}
              value={music.track_title_en}
              onChange={(e) =>
                setMusic({ ...music, track_title_en: e.target.value })
              }
            />
          </Field>
          <Field label="Track Label (AR)">
            <input
              dir="rtl"
              className={inputClass}
              value={music.track_title_ar}
              onChange={(e) =>
                setMusic({ ...music, track_title_ar: e.target.value })
              }
            />
          </Field>
        </div>

        <div className="max-w-sm">
          <Field
            label={`Default Volume: ${Math.round(music.default_volume * 100)}%`}
          >
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={music.default_volume}
              onChange={(e) =>
                setMusic({ ...music, default_volume: Number(e.target.value) })
              }
              className="w-full accent-[#C5A46D]"
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-[#C5A46D]/15 pt-5 md:grid-cols-3">
          <MediaUploader
            label="Main Background Track"
            value={music.main_track_url}
            folder="music"
            isAudio
            accept="audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/wav,audio/ogg"
            onChange={(url) => setMusic({ ...music, main_track_url: url })}
            onError={(m) => notify(m, true)}
          />
          <MediaUploader
            label="Opening Scene Track (Optional)"
            value={music.intro_track_url}
            folder="music"
            isAudio
            accept="audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/wav,audio/ogg"
            onChange={(url) => setMusic({ ...music, intro_track_url: url })}
            onError={(m) => notify(m, true)}
          />
          <MediaUploader
            label="Final Letter Track (Optional)"
            value={music.finale_track_url}
            folder="music"
            isAudio
            accept="audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/wav,audio/ogg"
            onChange={(url) => setMusic({ ...music, finale_track_url: url })}
            onError={(m) => notify(m, true)}
          />
        </div>
      </div>
    </SectionCard>
  );
}
