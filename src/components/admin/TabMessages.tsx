"use client";

import { useState } from "react";
import { Eye, Save, X } from "lucide-react";
import type { GroupMessage } from "@/lib/types";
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

export function TabMessages({
  messages: initialMessages,
  onSaved,
  notify,
}: {
  messages: GroupMessage[];
  onSaved: (m: GroupMessage[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [selectedSlot, setSelectedSlot] = useState(initialMessages[0]?.slot_number ?? 1);
  const [saving, setSaving] = useState(false);
  const [previewLang, setPreviewLang] = useState<"en" | "ar" | null>(null);

  const currentIdx = messages.findIndex((m) => m.slot_number === selectedSlot);
  const current = messages[currentIdx];

  const updateCurrent = (patch: Partial<GroupMessage>) => {
    const next = [...messages];
    next[currentIdx] = { ...current, ...patch };
    setMessages(next);
  };

  const handleSave = async () => {
    if (!current) return;
    setSaving(true);
    try {
      await adminPost("save_message", current);
      onSaved(messages);
      notify(`Letter #${current.slot_number} saved.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="The Seven Group Messages (Letter #08 is Final Letter)"
        subtitle="Add the seven friends' messages here. Switching the site between English and Arabic translates the website UI only — names and messages always stay in their original writing. Lineup portraits appear automatically above each name unless you upload a custom photo here."
      >
        {/* Slot selector strip */}
        <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {messages.slice(0, 7).map((m) => (
            <button
              key={m.slot_number}
              type="button"
              onClick={() => setSelectedSlot(m.slot_number)}
              className={`rounded-sm border px-3 py-2.5 text-center transition ${
                m.slot_number === selectedSlot
                  ? "border-[#C5A46D] bg-[#641E2B]/55 text-[#F3EBDD]"
                  : "border-[#C5A46D]/20 bg-black/30 text-[#F3EBDD]/70 hover:border-[#C5A46D]/50"
              }`}
            >
              <span className="block font-mono text-[10px] text-[#C5A46D]">
                #{String(m.slot_number).padStart(2, "0")}
              </span>
              <span className="mt-0.5 block truncate text-xs font-medium">
                {m.author_name_en || m.author_name_ar || `Empty`}
              </span>
              <span
                className={`mt-1 inline-block h-1.5 w-1.5 rounded-full ${
                  m.is_published ? "bg-emerald-400" : "bg-[#F3EBDD]/25"
                }`}
              />
            </button>
          ))}
        </div>

        {current && (
          <div className="space-y-5 border-t border-[#C5A46D]/15 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ToggleSwitch
                label={
                  current.is_published
                    ? "Published (visible to visitors)"
                    : "Draft (hidden from visitors)"
                }
                checked={current.is_published}
                onChange={(v) => updateCurrent({ is_published: v })}
              />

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
                  {saving ? "Saving..." : "Save Letter"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Author Name (EN)">
                <input
                  className={inputClass}
                  value={current.author_name_en}
                  onChange={(e) =>
                    updateCurrent({ author_name_en: e.target.value })
                  }
                />
              </Field>
              <Field label="Author Name (AR)">
                <input
                  dir="rtl"
                  className={inputClass}
                  value={current.author_name_ar}
                  onChange={(e) =>
                    updateCurrent({ author_name_ar: e.target.value })
                  }
                />
              </Field>
              <Field label="Display Order">
                <input
                  type="number"
                  min={1}
                  max={7}
                  className={inputClass}
                  value={current.sort_order}
                  onChange={(e) =>
                    updateCurrent({ sort_order: Number(e.target.value) })
                  }
                />
              </Field>
              <div className="flex items-end gap-3">
                <Field label="Seal Label">
                  <input
                    className={inputClass}
                    maxLength={4}
                    value={current.seal_label}
                    onChange={(e) =>
                      updateCurrent({ seal_label: e.target.value })
                    }
                  />
                </Field>
                <label className="space-y-1.5">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                    Tint
                  </span>
                  <input
                    type="color"
                    value={current.accent_color}
                    onChange={(e) =>
                      updateCurrent({ accent_color: e.target.value })
                    }
                    className="h-[38px] w-12 cursor-pointer rounded border border-[#C5A46D]/30 bg-transparent"
                  />
                </label>
              </div>
            </div>

            <MediaUploader
              label="Author / Memory Photo (Optional)"
              value={current.photo_url}
              folder="messages"
              onChange={(url) => updateCurrent({ photo_url: url })}
              onError={(m) => notify(m, true)}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Optional Title (EN)">
                <input
                  className={inputClass}
                  value={current.title_en}
                  onChange={(e) => updateCurrent({ title_en: e.target.value })}
                />
              </Field>
              <Field label="Optional Title (AR)">
                <input
                  dir="rtl"
                  className={inputClass}
                  value={current.title_ar}
                  onChange={(e) => updateCurrent({ title_ar: e.target.value })}
                />
              </Field>

              <Field label="Message Body (EN — preserved as written)">
                <textarea
                  rows={8}
                  className={textareaClass}
                  value={current.body_en}
                  onChange={(e) => updateCurrent({ body_en: e.target.value })}
                  placeholder="Write or paste the friend's English message here..."
                />
              </Field>
              <Field label="Message Body (AR — preserved as written)">
                <textarea
                  dir="rtl"
                  rows={8}
                  className={textareaClass}
                  value={current.body_ar}
                  onChange={(e) => updateCurrent({ body_ar: e.target.value })}
                  placeholder="اكتب أو الصق رسالة الصديق بالعربية هنا..."
                />
              </Field>

              <Field label="Signature (EN)">
                <input
                  className={inputClass}
                  value={current.signature_en}
                  onChange={(e) =>
                    updateCurrent({ signature_en: e.target.value })
                  }
                />
              </Field>
              <Field label="Signature (AR)">
                <input
                  dir="rtl"
                  className={inputClass}
                  value={current.signature_ar}
                  onChange={(e) =>
                    updateCurrent({ signature_ar: e.target.value })
                  }
                />
              </Field>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Preview Modal */}
      {previewLang && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewLang(null)}
        >
          <div
            className="paper-ruled relative max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-sm border border-[#C5A46D]/60 p-8 text-[#171717] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewLang(null)}
              className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#171717]/20"
            >
              <X className="h-4 w-4" />
            </button>
            <div
              dir={previewLang === "ar" ? "rtl" : "ltr"}
              className={previewLang === "ar" ? "lang-ar-text" : "lang-en-text"}
            >
              <h3 className="text-2xl font-semibold text-[#641E2B]">
                {(previewLang === "ar"
                  ? current.title_ar || current.title_en
                  : current.title_en || current.title_ar) ||
                  (previewLang === "ar"
                    ? current.author_name_ar || current.author_name_en
                    : current.author_name_en || current.author_name_ar)}
              </h3>
              <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed">
                {previewLang === "ar"
                  ? current.body_ar || current.body_en || "(No message yet)"
                  : current.body_en || current.body_ar || "(No message yet)"}
              </p>
              {(current.signature_en || current.signature_ar) && (
                <p className="mt-8 text-2xl text-[#641E2B] font-handwriting">
                  —{" "}
                  {previewLang === "ar"
                    ? current.signature_ar || current.signature_en
                    : current.signature_en || current.signature_ar}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
