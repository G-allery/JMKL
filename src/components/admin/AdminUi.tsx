"use client";

import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { PhotoOrientation } from "@/lib/types";

export async function adminPost<T = Record<string, unknown>>(
  action: string,
  payload: unknown,
): Promise<T> {
  const res = await fetch("/api/admin/content", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, payload }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Failed to save changes.");
  }
  return data as T;
}

async function compressImageForUpload(file: File): Promise<{
  blob: Blob;
  ext: string;
  contentType: string;
  orientation: PhotoOrientation;
}> {
  const MAX_DIM = 1920;

  const fallbackExt =
    file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const fallbackMime = file.type || "image/jpeg";

  // Keep GIFs untouched to preserve animation
  if (file.type === "image/gif") {
    return {
      blob: file,
      ext: "gif",
      contentType: "image/gif",
      orientation: "landscape",
    };
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const natW = img.naturalWidth || 1;
      const natH = img.naturalHeight || 1;
      const ratio = natW / natH;
      const orientation: PhotoOrientation =
        ratio > 1.15 ? "landscape" : ratio < 0.85 ? "portrait" : "square";

      const scale = Math.min(1, MAX_DIM / Math.max(natW, natH));
      const targetW = Math.max(1, Math.round(natW * scale));
      const targetH = Math.max(1, Math.round(natH * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({
          blob: file,
          ext: fallbackExt,
          contentType: fallbackMime,
          orientation,
        });
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);

      // Prefer WebP (~60-80% smaller), fall back to JPEG if browser lacks WebP encode
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 0) {
            resolve({
              blob,
              ext: "webp",
              contentType: "image/webp",
              orientation,
            });
          } else {
            canvas.toBlob(
              (jpegBlob) => {
                if (jpegBlob && jpegBlob.size > 0) {
                  resolve({
                    blob: jpegBlob,
                    ext: "jpg",
                    contentType: "image/jpeg",
                    orientation,
                  });
                } else {
                  resolve({
                    blob: file,
                    ext: fallbackExt,
                    contentType: fallbackMime,
                    orientation,
                  });
                }
              },
              "image/jpeg",
              0.85,
            );
          }
        },
        "image/webp",
        0.84,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        blob: file,
        ext: fallbackExt,
        contentType: fallbackMime,
        orientation: "landscape",
      });
    };
    img.src = objectUrl;
  });
}

export async function adminUploadFileWithMeta(
  file: File,
  folder:
    | "group"
    | "portraits"
    | "memories"
    | "messages"
    | "final"
    | "music"
    | "backgrounds",
): Promise<{ url: string; orientation: PhotoOrientation }> {
  const isAudio = folder === "music";

  let uploadBlob: Blob = file;
  let ext =
    file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
    (isAudio ? "mp3" : "jpg");
  let contentType = file.type || (isAudio ? "audio/mpeg" : "image/jpeg");
  let orientation: PhotoOrientation = "landscape";

  if (!isAudio) {
    const optimized = await compressImageForUpload(file);
    uploadBlob = optimized.blob;
    ext = optimized.ext;
    contentType = optimized.contentType;
    orientation = optimized.orientation;
  }

  const objectPath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

  // 1) Preferred path: direct Browser -> Supabase Storage upload
  //    (bypasses Vercel's 4.5MB serverless request body limit!)
  const supabase = createSupabaseBrowserClient();
  if (supabase) {
    const { error: uploadError } = await supabase.storage
      .from("media")
      .upload(objectPath, uploadBlob, {
        contentType,
        upsert: false,
        cacheControl: "31536000",
      });

    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from("media")
        .getPublicUrl(objectPath);
      return { url: urlData.publicUrl, orientation };
    }

    // Fall back to server API only if not a clear policy/bucket error
    const lower = uploadError.message.toLowerCase();
    if (lower.includes("row-level security") || lower.includes("bucket not found")) {
      throw new Error(`Storage error: ${uploadError.message}`);
    }
  }

  // 2) Fallback: server upload API (compressed image is well under 4.5MB)
  const uploadFile = new File([uploadBlob], `upload.${ext}`, {
    type: contentType,
  });
  const form = new FormData();
  form.append("file", uploadFile);
  form.append("folder", folder);
  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    let message = `Upload failed (HTTP ${res.status}).`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      const text = await res.text().catch(() => "");
      if (res.status === 413) {
        message = "File is too large for serverless upload. Try a smaller file.";
      } else if (text) {
        message = `Upload failed (${res.status}): ${text.slice(0, 120)}`;
      }
    }
    throw new Error(message);
  }

  const data = await res.json();
  return { url: data.url as string, orientation };
}

export async function adminUploadFile(
  file: File,
  folder:
    | "group"
    | "portraits"
    | "memories"
    | "messages"
    | "final"
    | "music"
    | "backgrounds",
): Promise<string> {
  const { url } = await adminUploadFileWithMeta(file, folder);
  return url;
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C5A46D]">
          {label}
        </span>
        {hint && <span className="text-[10px] text-[#F3EBDD]/45">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-sm border border-[#C5A46D]/25 bg-black/40 px-3 py-2 text-sm text-[#F3EBDD] outline-none transition placeholder:text-[#F3EBDD]/30 focus:border-[#C5A46D]";

export const textareaClass =
  "w-full rounded-sm border border-[#C5A46D]/25 bg-black/40 px-3 py-2.5 text-sm leading-relaxed text-[#F3EBDD] outline-none transition placeholder:text-[#F3EBDD]/30 focus:border-[#C5A46D]";

export const primaryBtnClass =
  "inline-flex min-h-[40px] items-center justify-center gap-2 rounded-sm border border-[#C5A46D]/60 bg-[#641E2B] px-5 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#F3EBDD] transition hover:brightness-110 disabled:opacity-50";

export const secondaryBtnClass =
  "inline-flex min-h-[38px] items-center justify-center gap-2 rounded-sm border border-[#C5A46D]/30 bg-black/35 px-4 py-1.5 text-xs uppercase tracking-[0.14em] text-[#F3EBDD]/85 transition hover:border-[#C5A46D] hover:text-[#C5A46D] disabled:opacity-50";

export function SectionCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-sm border border-[#C5A46D]/25 bg-[#1b1715]/90 p-5 shadow-lg sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[#C5A46D]/15 pb-4">
        <div>
          <h2 className="font-editorial text-2xl text-[#F3EBDD]">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-xs text-[#F3EBDD]/60">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-start text-xs text-[#F3EBDD]/85"
      role="switch"
      aria-checked={checked}
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${
          checked
            ? "border-[#C5A46D] bg-[#183D32]"
            : "border-[#C5A46D]/30 bg-black/50"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-[#F3EBDD] transition ${
            checked ? "translate-x-5" : "translate-x-1"
          }`}
        />
      </span>
      <span>{label}</span>
    </button>
  );
}

export function MediaUploader({
  label,
  value,
  folder,
  accept = "image/jpeg,image/png,image/webp,image/gif",
  isAudio = false,
  onChange,
  onError,
}: {
  label: string;
  value: string | null;
  folder:
    | "group"
    | "portraits"
    | "memories"
    | "messages"
    | "final"
    | "music"
    | "backgrounds";
  accept?: string;
  isAudio?: boolean;
  onChange: (url: string | null) => void;
  onError: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await adminUploadFile(file, folder);
      onChange(url);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#C5A46D]">
        {label}
      </span>

      <div className="flex flex-wrap items-center gap-3">
        {value && !isAudio && (
          <img
            src={value}
            alt={label}
            className="h-16 w-20 rounded-sm border border-[#C5A46D]/35 object-cover"
          />
        )}
        {value && isAudio && (
          <audio controls src={value} className="h-9 max-w-[240px]" />
        )}

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={secondaryBtnClass}
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          {uploading ? "Uploading..." : value ? "Replace" : "Upload"}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#641E2B]/60 text-[#F3EBDD]/70 transition hover:bg-[#641E2B] hover:text-[#F3EBDD]"
            aria-label="Remove file"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
