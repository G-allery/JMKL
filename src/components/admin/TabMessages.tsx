"use client";

import { useState } from "react";
import { CheckCircle2, Eye, Save, Send, X } from "lucide-react";
import { isArabicScript } from "@/lib/i18n";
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
  const [messages, setMessages] = useState(initialMessages.slice(0, 7));
  const [selectedSlot, setSelectedSlot] = useState(
    initialMessages[0]?.slot_number ?? 1,
  );
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const currentIdx = messages.findIndex((m) => m.slot_number === selectedSlot);
  const current = messages[currentIdx];

  const updateCurrent = (patch: Partial<GroupMessage>) => {
    const next = [...messages];
    next[currentIdx] = { ...current, ...patch };
    setMessages(next);
  };

  const handleSave = async (forcePublish?: boolean) => {
    if (!current) return;
    setSaving(true);
    try {
      const toSave: GroupMessage =
        forcePublish === undefined
          ? current
          : { ...current, is_published: forcePublish };
      await adminPost("save_message", toSave);
      const next = [...messages];
      next[currentIdx] = toSave;
      setMessages(next);
      onSaved(next);
      notify(
        toSave.is_published
          ? `Letter #${String(toSave.slot_number + 1).padStart(3, "0")} saved & published live!`
          : `Letter #${String(toSave.slot_number + 1).padStart(3, "0")} saved as draft.`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed.", true);
    } finally {
      setSaving(false);
    }
  };

  const handlePublishAll = async () => {
    setSaving(true);
    try {
      const next = messages.map((m) => {
        const hasBody = Boolean(m.body_en.trim() || m.body_ar.trim());
        return hasBody ? { ...m, is_published: true } : m;
      });
      await adminPost("save_messages_bulk", next);
      setMessages(next);
      onSaved(next);
      const count = next.filter((m) => m.is_published).length;
      notify(`Saved & published ${count} filled letter(s) live!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Bulk publish failed.", true);
    } finally {
      setSaving(false);
    }
  };

  const liveCount = messages.filter((m) => m.is_published).length;
  const previewBody = current ? current.body_en || current.body_ar : "";
  const previewIsAr = isArabicScript(previewBody);

  return (
    <div className="space-y-6">
      <SectionCard
        title="Group Messages (#002–#008) — #001 is the Sealed Final Letter"
        subtitle={`${liveCount} of 7 letters currently published live. Names and messages stay exactly as typed in both English and Arabic views.`}
        action={
          <button
            type="button"
            onClick={handlePublishAll}
            disabled={saving}
            className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-sm border border-[#C5A46D]/60 bg-[#183D32] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F3EBDD] transition hover:brightness-110 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5 text-[#C5A46D]" />
            Save & Publish All
          </button>
        }
      >
        {/* Slot selector strip */}
        <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {messages.map((m) => (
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
                #{String(m.slot_number + 1).padStart(3, "0")}
              </span>
              <span className="mt-0.5 block truncate text-xs font-medium">
                {m.author_name_en || m.author_name_ar || "Empty"}
              </span>
              <span
                className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${
                  m.is_published
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-[#F3EBDD]/10 text-[#F3EBDD]/45"
                }`}
              >
                {m.is_published ? "LIVE" : "DRAFT"}
              </span>
            </button>
          ))}
        </div>

        {current && (
          <div className="space-y-5 border-t border-[#C5A46D]/15 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#C5A46D]/20 bg-black/25 p-3.5">
              <ToggleSwitch
                label={
                  current.is_published
                    ? "LIVE — visible to visitors on the website"
                    : "DRAFT — hidden until published"
                }
                checked={current.is_published}
                onChange={(v) => updateCurrent({ is_published: v })}
              />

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
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Author Name">
                <input
                  dir="auto"
                  className={inputClass}
                  value={current.author_name_en || current.author_name_ar}
                  onChange={(e) =>
                    updateCurrent({
                      author_name_en: e.target.value,
                      author_name_ar: "",
                    })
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
              label="Optional Portrait Override (leave empty to use lineup portrait)"
              value={current.photo_url}
              folder="messages"
              onChange={(url) => updateCurrent({ photo_url: url })}
              onError={(m) => notify(m, true)}
            />

            <Field label="Optional Title">
              <input
                dir="auto"
                className={inputClass}
                value={current.title_en || current.title_ar}
                onChange={(e) =>
                  updateCurrent({ title_en: e.target.value, title_ar: "" })
                }
              />
            </Field>

            <Field label="Message Body — preserved as written">
              <textarea
                dir="auto"
                rows={10}
                className={textareaClass}
                value={current.body_en || current.body_ar}
                onChange={(e) =>
                  updateCurrent({ body_en: e.target.value, body_ar: "" })
                }
                placeholder="Write or paste the message here (English or Arabic)..."
              />
            </Field>

            <Field label="Signature">
              <input
                dir="auto"
                className={inputClass}
                value={current.signature_en || current.signature_ar}
                onChange={(e) =>
                  updateCurrent({
                    signature_en: e.target.value,
                    signature_ar: "",
                  })
                }
              />
            </Field>
          </div>
        )}
      </SectionCard>

      {previewOpen && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="paper-ruled relative max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-sm border border-[#C5A46D]/60 p-8 text-[#171717] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#171717]/20"
            >
              <X className="h-4 w-4" />
            </button>
            <div
              dir={previewIsAr ? "rtl" : "ltr"}
              className={previewIsAr ? "lang-ar-text" : "lang-en-text"}
            >
              <h3 className="text-2xl font-semibold text-[#641E2B]">
                {current.title_en ||
                  current.title_ar ||
                  current.author_name_en ||
                  current.author_name_ar}
              </h3>
              <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed">
                {previewBody || "(No message yet)"}
              </p>
              {(current.signature_en || current.signature_ar) && (
                <p className="mt-8 font-handwriting text-2xl text-[#641E2B]">
                  — {current.signature_en || current.signature_ar}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
