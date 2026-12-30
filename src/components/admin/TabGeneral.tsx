"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import type { GroupMember, SiteSettings } from "@/lib/types";
import {
  Field,
  SectionCard,
  adminPost,
  inputClass,
  primaryBtnClass,
  textareaClass,
} from "./AdminUi";

export function TabGeneral({
  settings: initialSettings,
  members: initialMembers,
  onSettingsSaved,
  onMembersSaved,
  notify,
}: {
  settings: SiteSettings;
  members: GroupMember[];
  onSettingsSaved: (s: SiteSettings) => void;
  onMembersSaved: (m: GroupMember[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [members, setMembers] = useState(initialMembers);
  const [saving, setSaving] = useState(false);

  const setField = <K extends keyof SiteSettings>(
    key: K,
    val: SiteSettings[K],
  ) => setSettings((prev) => ({ ...prev, [key]: val }));

  const saveAll = async () => {
    setSaving(true);
    try {
      await adminPost("save_settings", settings);
      await adminPost("save_members", members);
      onSettingsSaved(settings);
      onMembersSaved(members);
      notify("General settings & the eight member profiles saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Website Identity & Language"
        subtitle="Edit titles, greetings, and New Year settings in English and Arabic."
        action={
          <button
            type="button"
            onClick={saveAll}
            disabled={saving}
            className={primaryBtnClass}
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save All"}
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Group Name (EN)">
            <input
              className={inputClass}
              value={settings.group_name_en}
              onChange={(e) => setField("group_name_en", e.target.value)}
            />
          </Field>
          <Field label="Group Name (AR)">
            <input
              dir="rtl"
              className={inputClass}
              value={settings.group_name_ar}
              onChange={(e) => setField("group_name_ar", e.target.value)}
            />
          </Field>

          <Field label="Opening Title (EN)">
            <input
              className={inputClass}
              value={settings.site_title_en}
              onChange={(e) => setField("site_title_en", e.target.value)}
            />
          </Field>
          <Field label="Opening Title (AR)">
            <input
              dir="rtl"
              className={inputClass}
              value={settings.site_title_ar}
              onChange={(e) => setField("site_title_ar", e.target.value)}
            />
          </Field>

          <Field label="Opening Subtitle (EN)">
            <input
              className={inputClass}
              value={settings.site_subtitle_en}
              onChange={(e) => setField("site_subtitle_en", e.target.value)}
            />
          </Field>
          <Field label="Opening Subtitle (AR)">
            <input
              dir="rtl"
              className={inputClass}
              value={settings.site_subtitle_ar}
              onChange={(e) => setField("site_subtitle_ar", e.target.value)}
            />
          </Field>

          <Field label="Hero Heading (EN)">
            <input
              className={inputClass}
              value={settings.hero_heading_en}
              onChange={(e) => setField("hero_heading_en", e.target.value)}
            />
          </Field>
          <Field label="Hero Heading (AR)">
            <input
              dir="rtl"
              className={inputClass}
              value={settings.hero_heading_ar}
              onChange={(e) => setField("hero_heading_ar", e.target.value)}
            />
          </Field>

          <Field label="Hero Supporting Text (EN)">
            <textarea
              rows={3}
              className={textareaClass}
              value={settings.hero_body_en}
              onChange={(e) => setField("hero_body_en", e.target.value)}
            />
          </Field>
          <Field label="Hero Supporting Text (AR)">
            <textarea
              dir="rtl"
              rows={3}
              className={textareaClass}
              value={settings.hero_body_ar}
              onChange={(e) => setField("hero_body_ar", e.target.value)}
            />
          </Field>

          <Field label="New Year Greeting (EN)">
            <input
              className={inputClass}
              value={settings.new_year_greeting_en}
              onChange={(e) => setField("new_year_greeting_en", e.target.value)}
            />
          </Field>
          <Field label="New Year Greeting (AR)">
            <input
              dir="rtl"
              className={inputClass}
              value={settings.new_year_greeting_ar}
              onChange={(e) => setField("new_year_greeting_ar", e.target.value)}
            />
          </Field>

          <Field label="New Year Message (EN)">
            <textarea
              rows={2}
              className={textareaClass}
              value={settings.new_year_body_en}
              onChange={(e) => setField("new_year_body_en", e.target.value)}
            />
          </Field>
          <Field label="New Year Message (AR)">
            <textarea
              dir="rtl"
              rows={2}
              className={textareaClass}
              value={settings.new_year_body_ar}
              onChange={(e) => setField("new_year_body_ar", e.target.value)}
            />
          </Field>

          <Field label="Midnight Date / Time (ISO)">
            <input
              className={inputClass}
              value={settings.target_new_year_at}
              onChange={(e) => setField("target_new_year_at", e.target.value)}
              placeholder="2027-01-01T00:00:00+00:00"
            />
          </Field>
          <Field label="Default Language">
            <select
              className={inputClass}
              value={settings.default_language}
              onChange={(e) =>
                setField("default_language", e.target.value as "en" | "ar")
              }
            >
              <option value="en">English (LTR)</option>
              <option value="ar">العربية (RTL)</option>
            </select>
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="The Eight Group Members"
        subtitle="Configure exactly eight friends. Names remain editable anytime with no hardcoded values."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {members.map((m, idx) => (
            <div
              key={m.slot_number}
              className="rounded-sm border border-[#C5A46D]/20 bg-black/25 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#C5A46D]">
                  SLOT #{String(m.slot_number).padStart(2, "0")}
                </span>
                <input
                  type="color"
                  aria-label="Member accent color"
                  value={m.accent_color}
                  onChange={(e) => {
                    const next = [...members];
                    next[idx] = { ...m, accent_color: e.target.value };
                    setMembers(next);
                  }}
                  className="h-7 w-10 cursor-pointer rounded border border-[#C5A46D]/30 bg-transparent"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Name (EN)">
                  <input
                    className={inputClass}
                    value={m.name_en}
                    placeholder={`Member ${m.slot_number}`}
                    onChange={(e) => {
                      const next = [...members];
                      next[idx] = { ...m, name_en: e.target.value };
                      setMembers(next);
                    }}
                  />
                </Field>
                <Field label="Name (AR)">
                  <input
                    dir="rtl"
                    className={inputClass}
                    value={m.name_ar}
                    placeholder={`العضو ${m.slot_number}`}
                    onChange={(e) => {
                      const next = [...members];
                      next[idx] = { ...m, name_ar: e.target.value };
                      setMembers(next);
                    }}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
