"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import type { MemoryAlbum, MemoryPhoto, PhotoOrientation } from "@/lib/types";
import {
  Field,
  SectionCard,
  ToggleSwitch,
  adminPost,
  adminUploadFileWithMeta,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./AdminUi";

export function TabMemories({
  albums: initialAlbums,
  photos: initialPhotos,
  onChanged,
  notify,
}: {
  albums: MemoryAlbum[];
  photos: MemoryPhoto[];
  onChanged: (a: MemoryAlbum[], p: MemoryPhoto[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [albums, setAlbums] = useState(initialAlbums);
  const [photos, setPhotos] = useState(initialPhotos);
  const [newAlbumEn, setNewAlbumEn] = useState("");
  const [newAlbumAr, setNewAlbumAr] = useState("");
  const [uploadAlbumId, setUploadAlbumId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<string>("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const sync = (nextAlbums: MemoryAlbum[], nextPhotos: MemoryPhoto[]) => {
    setAlbums(nextAlbums);
    setPhotos(nextPhotos);
    onChanged(nextAlbums, nextPhotos);
  };

  const addAlbum = async () => {
    if (!newAlbumEn.trim() && !newAlbumAr.trim()) return;
    try {
      const res = await adminPost<{ data: MemoryAlbum }>("create_album", {
        title_en: newAlbumEn.trim() || newAlbumAr.trim(),
        title_ar: newAlbumAr.trim() || newAlbumEn.trim(),
        sort_order: albums.length + 1,
        is_visible: true,
      });
      sync([...albums, res.data], photos);
      setNewAlbumEn("");
      setNewAlbumAr("");
      notify("Album created.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create album.", true);
    }
  };

  const deleteAlbum = async (id: string) => {
    try {
      await adminPost("delete_album", { id });
      sync(
        albums.filter((a) => a.id !== id),
        photos.map((p) => (p.album_id === id ? { ...p, album_id: null } : p)),
      );
      notify("Album deleted.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", true);
    }
  };

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    const created: MemoryPhoto[] = [];
    const errors: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(`${i + 1}/${files.length}`);
        try {
          const { url, orientation } = await adminUploadFileWithMeta(
            file,
            "memories",
          );
          const res = await adminPost<{ data: MemoryPhoto }>("create_photo", {
            album_id: uploadAlbumId || null,
            image_url: url,
            orientation,
            sort_order: photos.length + created.length,
            is_published: true,
          });
          created.push(res.data);
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Upload failed.";
          errors.push(`${file.name}: ${msg}`);
        }
      }

      if (created.length > 0) {
        sync(albums, [...created, ...photos]);
      }

      if (errors.length > 0 && created.length === 0) {
        notify(errors[0], true);
      } else if (errors.length > 0) {
        notify(
          `Uploaded ${created.length} photo(s). ${errors.length} failed (${errors[0]}).`,
          true,
        );
      } else {
        notify(`Uploaded ${created.length} photograph(s).`);
      }
    } finally {
      setUploading(false);
      setProgress("");
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const savePhoto = async (photo: MemoryPhoto) => {
    try {
      await adminPost("update_photo", photo);
      notify("Photograph updated.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", true);
    }
  };

  const movePhoto = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= photos.length) return;
    const next = [...photos];
    const [moved] = next.splice(idx, 1);
    next.splice(swapIdx, 0, moved);
    const reindexed = next.map((p, i) => ({ ...p, sort_order: i }));
    sync(albums, reindexed);
    try {
      await Promise.all([
        adminPost("update_photo", reindexed[idx]),
        adminPost("update_photo", reindexed[swapIdx]),
      ]);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Reorder failed.", true);
    }
  };

  const removePhoto = async (id: string) => {
    try {
      await adminPost("delete_photo", { id });
      sync(
        albums,
        photos.filter((p) => p.id !== id),
      );
      notify("Photograph deleted.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Album Categories */}
      <SectionCard
        title="Memory Albums"
        subtitle="Create or remove categories. Empty albums are automatically hidden on the public page."
      >
        <div className="flex flex-wrap items-end gap-3 pb-5 border-b border-[#C5A46D]/15">
          <div className="min-w-[180px] flex-1">
            <Field label="Album Title (EN)">
              <input
                className={inputClass}
                value={newAlbumEn}
                onChange={(e) => setNewAlbumEn(e.target.value)}
                placeholder="e.g., Late Night Drives"
              />
            </Field>
          </div>
          <div className="min-w-[180px] flex-1">
            <Field label="Album Title (AR)">
              <input
                dir="rtl"
                className={inputClass}
                value={newAlbumAr}
                onChange={(e) => setNewAlbumAr(e.target.value)}
                placeholder="مثال: مشاوير آخر الليل"
              />
            </Field>
          </div>
          <button type="button" onClick={addAlbum} className={primaryBtnClass}>
            <Plus className="h-3.5 w-3.5" />
            Add Album
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {albums.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-2 rounded-sm border border-[#C5A46D]/25 bg-black/30 px-3 py-2 text-xs text-[#F3EBDD]"
            >
              <span>{a.title_en}</span>
              <span className="text-[#C5A46D]/50">/</span>
              <span dir="rtl">{a.title_ar}</span>
              <button
                type="button"
                onClick={() => deleteAlbum(a.id)}
                className="ms-1 text-[#F3EBDD]/45 transition hover:text-red-400"
                aria-label="Delete album"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Multi-photo upload & gallery management */}
      <SectionCard
        title="Memory Photographs"
        subtitle="Upload multiple images at once, add bilingual captions and dates, or reorder."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadAlbumId}
              onChange={(e) => setUploadAlbumId(e.target.value)}
              className="rounded-sm border border-[#C5A46D]/30 bg-black/50 px-3 py-2 text-xs text-[#F3EBDD]"
            >
              <option value="">No album</option>
              {albums.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title_en}
                </option>
              ))}
            </select>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleMultiUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className={primaryBtnClass}
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? `Uploading ${progress}...` : "Upload Photos"}
            </button>
          </div>
        }
      >
        {photos.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#F3EBDD]/55">
            No memory photographs uploaded yet. Click Upload Photos above to begin.
          </p>
        ) : (
          <div className="space-y-4">
            {photos.map((photo, idx) => {
              const updateLocal = (patch: Partial<MemoryPhoto>) => {
                const next = [...photos];
                next[idx] = { ...photo, ...patch };
                setPhotos(next);
              };

              return (
                <div
                  key={photo.id}
                  className="flex flex-col gap-4 rounded-sm border border-[#C5A46D]/20 bg-black/30 p-4 md:flex-row"
                >
                  <img
                    src={photo.image_url}
                    alt={photo.caption_en || "Memory"}
                    className="h-36 w-full rounded-sm object-cover md:w-44 md:shrink-0"
                  />

                  <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Caption">
                      <input
                        dir="auto"
                        className={inputClass}
                        value={photo.caption_en || photo.caption_ar}
                        placeholder="Optional caption"
                        onChange={(e) =>
                          updateLocal({
                            caption_en: e.target.value,
                            caption_ar: "",
                          })
                        }
                      />
                    </Field>
                    <Field label="Album">
                      <select
                        className={inputClass}
                        value={photo.album_id ?? ""}
                        onChange={(e) =>
                          updateLocal({ album_id: e.target.value || null })
                        }
                      >
                        <option value="">Uncategorized</option>
                        {albums.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.title_en}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Date">
                        <input
                          type="date"
                          className={inputClass}
                          value={photo.taken_date ?? ""}
                          onChange={(e) =>
                            updateLocal({ taken_date: e.target.value || null })
                          }
                        />
                      </Field>
                      <Field label="Frame">
                        <select
                          className={inputClass}
                          value={photo.orientation}
                          onChange={(e) =>
                            updateLocal({
                              orientation: e.target.value as PhotoOrientation,
                            })
                          }
                        >
                          <option value="landscape">Landscape</option>
                          <option value="portrait">Portrait</option>
                          <option value="square">Square</option>
                        </select>
                      </Field>
                    </div>

                    <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                      <ToggleSwitch
                        label="Published"
                        checked={photo.is_published}
                        onChange={(v) => updateLocal({ is_published: v })}
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, -1)}
                          disabled={idx === 0}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#C5A46D]/25 text-[#F3EBDD]/75 disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, 1)}
                          disabled={idx === photos.length - 1}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#C5A46D]/25 text-[#F3EBDD]/75 disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => savePhoto(photo)}
                          className={secondaryBtnClass}
                        >
                          <Save className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#641E2B]/70 text-[#F3EBDD]/75 hover:bg-[#641E2B]"
                          aria-label="Delete photo"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
