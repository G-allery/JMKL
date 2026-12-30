"use client";

import { useState } from "react";
import { Eye, Save, X } from "lucide-react";
import type { FinalLetter } from "@/lib/types";
import {
  Field,
  MediaUploader,
  SectionCard,
  ToggleSwitch,
  adminPost,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
  textareaClass,
} from "./AdminUi";

export function TabFinalLetter({
  letter: initialLetter,
  onSaved,
  notify,
}: {
  letter: FinalLetter;
  onSaved: (l: FinalLetter) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [letter, setLetter] = useState(initialLetter);
  const [saving, setSaving] = useState(false);
  const [previewLang, setPreviewLang] = useState<"en" | "ar" | null>(null);

  const setField = <K extends keyof FinalLetter>(
    key: K,
    val: FinalLetter[K],
  ) => setLetter((prev) => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminPost("save_final_letter", letter);
      onSaved(letter);
      notify("Final closing letter saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="The Final Sealed Letter — Suspect #001"
        subtitle="Reserved for Suspect #001 (the last sealed chapter after #002–#008). Automatically displays Suspect #001's portrait & seal on the public site."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewLang("en")}
              className={secondaryBtnClass}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview EN
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang("ar")}
              className={secondaryBtnClass}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview AR
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={primaryBtnClass}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Final Letter"}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          <ToggleSwitch
            label={
              letter.is_published
                ? "Published — envelope can be opened"
                : "Draft — envelope remains sealed"
            }
            checked={letter.is_published}
            onChange={(v) => setField("is_published", v)}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Section Title (EN)">
              <input
                className={inputClass}
                value={letter.section_title_en}
                onChange={(e) => setField("section_title_en", e.target.value)}
              />
            </Field>
            <Field label="Section Title (AR)">
              <input
                dir="rtl"
                className={inputClass}
                value={letter.section_title_ar}
                onChange={(e) => setField("section_title_ar", e.target.value)}
              />
            </Field>

            <Field label="Intro Line (EN)">
              <input
                className={inputClass}
                value={letter.intro_en}
                onChange={(e) => setField("intro_en", e.target.value)}
              />
            </Field>
            <Field label="Intro Line (AR)">
              <input
                dir="rtl"
                className={inputClass}
                value={letter.intro_ar}
                onChange={(e) => setField("intro_ar", e.target.value)}
              />
            </Field>

            <Field label="Letter Heading (EN)">
              <input
                className={inputClass}
                value={letter.title_en}
                onChange={(e) => setField("title_en", e.target.value)}
              />
            </Field>
            <Field label="Letter Heading (AR)">
              <input
                dir="rtl"
                className={inputClass}
                value={letter.title_ar}
                onChange={(e) => setField("title_ar", e.target.value)}
              />
            </Field>
          </div>

          <MediaUploader
            label="Optional Photograph Inside the Final Letter"
            value={letter.photo_url}
            folder="final"
            onChange={(url) => setField("photo_url", url)}
            onError={(m) => notify(m, true)}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label="Full Letter (EN)"
              hint="Use blank lines for paragraphs"
            >
              <textarea
                rows={12}
                className={textareaClass}
                value={letter.body_en}
                onChange={(e) => setField("body_en", e.target.value)}
                placeholder="Write your final message in English..."
              />
            </Field>
            <Field
              label="Full Letter (AR)"
              hint="اترك سطراً فارغاً بين الفقرات"
            >
              <textarea
                dir="rtl"
                rows={12}
                className={textareaClass}
                value={letter.body_ar}
                onChange={(e) => setField("body_ar", e.target.value)}
                placeholder="اكتب رسالتك الأخيرة بالعربية..."
              />
            </Field>

            <Field label="Closing Phrase (EN)">
              <input
                className={inputClass}
                value={letter.closing_phrase_en}
                onChange={(e) => setField("closing_phrase_en", e.target.value)}
                placeholder="e.g., Always grateful for the eight of us."
              />
            </Field>
            <Field label="Closing Phrase (AR)">
              <input
                dir="rtl"
                className={inputClass}
                value={letter.closing_phrase_ar}
                onChange={(e) => setField("closing_phrase_ar", e.target.value)}
              />
            </Field>

            <Field label="Signature (EN)">
              <input
                className={inputClass}
                value={letter.signature_en}
                onChange={(e) => setField("signature_en", e.target.value)}
              />
            </Field>
            <Field label="Signature (AR)">
              <input
                dir="rtl"
                className={inputClass}
                value={letter.signature_ar}
                onChange={(e) => setField("signature_ar", e.target.value)}
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      {previewLang && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
          onClick={() => setPreviewLang(null)}
        >
          <div
            className="animate-final-reveal relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#C5A46D]/60 bg-[#1b1514] p-8 text-[#F3EBDD] shadow-2xl sm:p-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewLang(null)}
              className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A46D]/35"
            >
              <X className="h-4 w-4" />
            </button>
            <div dir={previewLang === "ar" ? "rtl" : "ltr"}>
              <h3 className="font-editorial text-3xl text-[#C5A46D]">
                {previewLang === "ar"
                  ? letter.title_ar || letter.section_title_ar
                  : letter.title_en || letter.section_title_en}
              </h3>
              <div className="mt-6 space-y-4 whitespace-pre-wrap text-base leading-[2] text-[#F3EBDD]/88">
                {previewLang === "ar"
                  ? letter.body_ar || letter.body_en || "(No text yet)"
                  : letter.body_en || letter.body_ar || "(No text yet)"}
              </div>
              {(letter.closing_phrase_en || letter.closing_phrase_ar) && (
                <p className="mt-8 font-editorial text-xl italic text-[#C5A46D]">
                  {previewLang === "ar"
                    ? letter.closing_phrase_ar || letter.closing_phrase_en
                    : letter.closing_phrase_en || letter.closing_phrase_ar}
                </p>
              )}
              {(letter.signature_en || letter.signature_ar) && (
                <p className="mt-4 font-handwriting text-3xl text-[#C5A46D]">
                  —{" "}
                  {previewLang === "ar"
                    ? letter.signature_ar || letter.signature_en
                    : letter.signature_en || letter.signature_ar}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
