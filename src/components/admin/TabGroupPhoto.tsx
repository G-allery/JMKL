"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import type {
  GroupMember,
  GroupPhotoConfig,
  LineupDisplayMode,
} from "@/lib/types";
import {
  Field,
  MediaUploader,
  SectionCard,
  ToggleSwitch,
  adminPost,
  inputClass,
  primaryBtnClass,
} from "./AdminUi";

export function TabGroupPhoto({
  groupPhoto: initialConfig,
  members: initialMembers,
  onSaved,
  notify,
}: {
  groupPhoto: GroupPhotoConfig;
  members: GroupMember[];
  onSaved: (cfg: GroupPhotoConfig, m: GroupMember[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [config, setConfig] = useState(initialConfig);
  const [members, setMembers] = useState(initialMembers);
  const [saving, setSaving] = useState(false);

  const modes: { id: LineupDisplayMode; title: string; desc: string }[] = [
    {
      id: "complete",
      title: "Complete Group Photo",
      desc: "Upload one full lineup photograph of all eight friends together.",
    },
    {
      id: "individual",
      title: "8 Individual Portraits",
      desc: "Assemble eight separate portraits automatically inside the booking wall.",
    },
    {
      id: "custom_composite",
      title: "Custom Background + Portraits",
      desc: "Upload your own backdrop image and place all eight portraits across it.",
    },
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminPost("save_group_photo", config);
      await adminPost("save_members", members);
      onSaved(config, members);
      notify("Lineup display and portraits saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Group Photo Mode & Lineup Styling"
        subtitle="Switch freely between a single group photo, eight portraits, or a custom backdrop."
        action={
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={primaryBtnClass}
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Lineup"}
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {modes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setConfig({ ...config, display_mode: mode.id })}
              className={`rounded-sm border p-4 text-start transition ${
                config.display_mode === mode.id
                  ? "border-[#C5A46D] bg-[#641E2B]/35 text-[#F3EBDD]"
                  : "border-[#C5A46D]/20 bg-black/25 text-[#F3EBDD]/70 hover:border-[#C5A46D]/50"
              }`}
            >
              <p className="font-editorial text-lg text-[#F3EBDD]">
                {mode.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#F3EBDD]/60">
                {mode.desc}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#C5A46D]/15 pt-6 md:grid-cols-2">
          <MediaUploader
            label="Complete Group Photograph"
            value={config.complete_photo_url}
            folder="group"
            onChange={(url) =>
              setConfig({ ...config, complete_photo_url: url })
            }
            onError={(m) => notify(m, true)}
          />
          <MediaUploader
            label="Custom Lineup Background (Optional)"
            value={config.custom_background_url}
            folder="group"
            onChange={(url) =>
              setConfig({ ...config, custom_background_url: url })
            }
            onError={(m) => notify(m, true)}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#C5A46D]/15 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <ToggleSwitch
            label="Criminal lineup styling"
            checked={config.enable_lineup_style}
            onChange={(v) => setConfig({ ...config, enable_lineup_style: v })}
          />
          <ToggleSwitch
            label="Show height measurement wall"
            checked={config.show_height_wall}
            onChange={(v) => setConfig({ ...config, show_height_wall: v })}
          />
          <ToggleSwitch
            label="Show suspect numbers"
            checked={config.show_suspect_numbers}
            onChange={(v) => setConfig({ ...config, show_suspect_numbers: v })}
          />
          <ToggleSwitch
            label="Show fictional charges"
            checked={config.show_charges}
            onChange={(v) => setConfig({ ...config, show_charges: v })}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Individual Portraits, Cropping & Charges"
        subtitle="Upload each friend's portrait, fine-tune framing (X / Y / Zoom), and customize funny charges."
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {members.map((m, idx) => {
            const update = (patch: Partial<GroupMember>) => {
              const next = [...members];
              next[idx] = { ...m, ...patch };
              setMembers(next);
            };
            return (
              <div
                key={m.slot_number}
                className="flex flex-col gap-4 rounded-sm border border-[#C5A46D]/25 bg-black/30 p-4 sm:flex-row"
              >
                {/* Live Cropped Portrait Preview */}
                <div className="w-full shrink-0 sm:w-32">
                  <div className="aspect-[3/4] overflow-hidden rounded-sm border border-[#C5A46D]/35 bg-[#201c18]">
                    {m.portrait_url ? (
                      <img
                        src={m.portrait_url}
                        alt={m.name_en || `Member ${m.slot_number}`}
                        className="h-full w-full object-cover"
                        style={{
                          objectPosition: `${m.pos_x}% ${m.pos_y}%`,
                          transform: `scale(${m.scale || 1})`,
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-editorial text-2xl text-[#C5A46D]/45">
                        #{m.suspect_number}
                      </div>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-editorial text-lg text-[#F3EBDD]">
                      {m.name_en || m.name_ar || `Suspect #${m.slot_number}`}
                    </span>
                    <ToggleSwitch
                      label="Show charge"
                      checked={m.show_charge}
                      onChange={(v) => update({ show_charge: v })}
                    />
                  </div>

                  <MediaUploader
                    label="Portrait"
                    value={m.portrait_url}
                    folder="portraits"
                    onChange={(url) => update({ portrait_url: url })}
                    onError={(msg) => notify(msg, true)}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Suspect #">
                      <input
                        className={inputClass}
                        value={m.suspect_number}
                        onChange={(e) =>
                          update({ suspect_number: e.target.value })
                        }
                      />
                    </Field>
                    <Field label="Height Label">
                      <input
                        className={inputClass}
                        value={m.height_label}
                        onChange={(e) =>
                          update({ height_label: e.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[10px] text-[#C5A46D]">
                    <label>
                      X: {m.pos_x}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={m.pos_x}
                        onChange={(e) =>
                          update({ pos_x: Number(e.target.value) })
                        }
                        className="mt-1 w-full accent-[#C5A46D]"
                      />
                    </label>
                    <label>
                      Y: {m.pos_y}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={m.pos_y}
                        onChange={(e) =>
                          update({ pos_y: Number(e.target.value) })
                        }
                        className="mt-1 w-full accent-[#C5A46D]"
                      />
                    </label>
                    <label>
                      Zoom: {Number(m.scale).toFixed(2)}×
                      <input
                        type="range"
                        min={1}
                        max={2}
                        step={0.05}
                        value={m.scale}
                        onChange={(e) =>
                          update({ scale: Number(e.target.value) })
                        }
                        className="mt-1 w-full accent-[#C5A46D]"
                      />
                    </label>
                  </div>

                  <Field label="Charge (EN)">
                    <input
                      className={inputClass}
                      value={m.charge_en}
                      placeholder="e.g., Guilty of disappearing from the group chat."
                      onChange={(e) => update({ charge_en: e.target.value })}
                    />
                  </Field>
                  <Field label="Charge (AR)">
                    <input
                      dir="rtl"
                      className={inputClass}
                      value={m.charge_ar}
                      placeholder="مثال: متهم بالاختفاء من القروب."
                      onChange={(e) => update({ charge_ar: e.target.value })}
                    />
                  </Field>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
