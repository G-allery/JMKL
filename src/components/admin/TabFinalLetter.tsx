"use client";

import { useState } from "react";
import { CheckCircle2, Eye, Save, X } from "lucide-react";
import { isArabicScript } from "@/lib/i18n";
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
  const [previewOpen, setPreviewOpen] = useState(false);

  const setField = <K extends keyof FinalLetter>(
    key: K,
    val: FinalLetter[K],
  ) => setLetter((prev) => ({ ...prev, [key]: val }));

  const handleSave = async (forcePublish?: boolean) => {
    setSaving(true);
    try {
      const toSave: FinalLetter =
        forcePublish === undefined
          ? letter
          : { ...letter, is_published: forcePublish };
      await adminPost("save_final_letter", toSave);
      setLetter(toSave);
      onSaved(toSave);
      notify(
        toSave.is_published
          ? "Final sealed letter (#001) saved & published live!"
          : "Final letter saved as draft.",
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  const previewBody = letter.body_en || letter.body_ar;
  const previewIsAr = isArabicScript(previewBody);

  return (
    <div className="space-y-6">
      <SectionCard
        title="The Final Sealed Letter — Suspect #001"
        subtitle="Reserved for Suspect #001 (the last sealed chapter after #002–#008). Letter content stays exactly as written in both English and Arabic views."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className={secondaryBtnClass}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving}
              className={secondaryBtnClass}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              disabled={saving}
              className={primaryBtnClass}
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#C5A46D]" />
              {saving ? "Publishing..." : "Save & Publish"}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="rounded-sm border border-[#C5A46D]/20 bg-black/25 p-3.5">
            <ToggleSwitch
              label={
                letter.is_published
                  ? "LIVE — envelope can be opened by visitors"
                  : "DRAFT — envelope remains locked & hidden"
              }
              checked={letter.is_published}
              onChange={(v) => setField("is_published", v)}
            />
          </div>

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
          </div>

          <MediaUploader
            label="Optional Photograph Inside the Final Letter"
            value={letter.photo_url}
            folder="final"
            onChange={(url) => setField("photo_url", url)}
            onError={(m) => notify(m, true)}
          />

          <Field label="Letter Heading">
            <input
              dir="auto"
              className={inputClass}
              value={letter.title_en || letter.title_ar}
              onChange={(e) =>
                setLetter((prev) => ({
                  ...prev,
                  title_en: e.target.value,
                  title_ar: "",
                }))
              }
            />
          </Field>

          <Field label="Full Letter" hint="Use blank lines for paragraphs">
            <textarea
              dir="auto"
              rows={12}
              className={textareaClass}
              value={letter.body_en || letter.body_ar}
              onChange={(e) =>
                setLetter((prev) => ({
                  ...prev,
                  body_en: e.target.value,
                  body_ar: "",
                }))
              }
              placeholder="Write your final message here (English or Arabic)..."
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Closing Phrase">
              <input
                dir="auto"
                className={inputClass}
                value={letter.closing_phrase_en || letter.closing_phrase_ar}
                onChange={(e) =>
                  setLetter((prev) => ({
                    ...prev,
                    closing_phrase_en: e.target.value,
                    closing_phrase_ar: "",
                  }))
                }
                placeholder="e.g., Always grateful for the eight of us."
              />
            </Field>
            <Field label="Signature">
              <input
                dir="auto"
                className={inputClass}
                value={letter.signature_en || letter.signature_ar}
                onChange={(e) =>
                  setLetter((prev) => ({
                    ...prev,
                    signature_en: e.target.value,
                    signature_ar: "",
                  }))
                }
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="animate-final-reveal relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#C5A46D]/60 bg-[#1b1514] p-8 text-[#F3EBDD] shadow-2xl sm:p-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A46D]/35"
            >
              <X className="h-4 w-4" />
            </button>
            <div dir={previewIsAr ? "rtl" : "ltr"}>
              <h3 className="font-editorial text-3xl text-[#C5A46D]">
                {letter.title_en || letter.title_ar || letter.section_title_en}
              </h3>
              <div className="mt-6 space-y-4 whitespace-pre-wrap text-base leading-[2] text-[#F3EBDD]/88">
                {previewBody || "(No text yet)"}
              </div>
              {(letter.closing_phrase_en || letter.closing_phrase_ar) && (
                <p className="mt-8 font-editorial text-xl italic text-[#C5A46D]">
                  {letter.closing_phrase_en || letter.closing_phrase_ar}
                </p>
              )}
              {(letter.signature_en || letter.signature_ar) && (
                <p className="mt-4 font-handwriting text-3xl text-[#C5A46D]">
                  — {letter.signature_en || letter.signature_ar}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
