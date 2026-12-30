"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  FolderOpen,
  GripVertical,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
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

const FILTER_ALL = "__all__";
const FILTER_UNCAT = "__uncategorized__";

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
  const [albums, setAlbums] = useState<MemoryAlbum[]>(
    [...initialAlbums].sort((a, b) => a.sort_order - b.sort_order),
  );
  const [photos, setPhotos] = useState<MemoryPhoto[]>(
    [...initialPhotos].sort((a, b) => a.sort_order - b.sort_order),
  );

  // Default to the first album if one exists so admin sees a clean focused view immediately
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>(
    initialAlbums[0]?.id ?? FILTER_ALL,
  );

  const [newAlbumEn, setNewAlbumEn] = useState("");
  const [newAlbumAr, setNewAlbumAr] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Drag state for albums
  const [dragAlbumIdx, setDragAlbumIdx] = useState<number | null>(null);
  const [overAlbumIdx, setOverAlbumIdx] = useState<number | null>(null);

  // Drag state for photos
  const [dragPhotoId, setDragPhotoId] = useState<string | null>(null);
  const [overPhotoId, setOverPhotoId] = useState<string | null>(null);

  const sync = (nextAlbums: MemoryAlbum[], nextPhotos: MemoryPhoto[]) => {
    setAlbums(nextAlbums);
    setPhotos(nextPhotos);
    onChanged(nextAlbums, nextPhotos);
  };

  // Counts per album
  const albumCounts = useMemo(() => {
    const map = new Map<string, number>();
    let uncat = 0;
    const validIds = new Set(albums.map((a) => a.id));
    for (const p of photos) {
      if (p.album_id && validIds.has(p.album_id)) {
        map.set(p.album_id, (map.get(p.album_id) ?? 0) + 1);
      } else {
        uncat += 1;
      }
    }
    return { map, uncat };
  }, [albums, photos]);

  // Only show photos belonging to the selected album (or All / Uncategorized)
  const visiblePhotos = useMemo(() => {
    const validIds = new Set(albums.map((a) => a.id));
    if (selectedAlbumId === FILTER_ALL) return photos;
    if (selectedAlbumId === FILTER_UNCAT) {
      return photos.filter((p) => !p.album_id || !validIds.has(p.album_id));
    }
    return photos.filter((p) => p.album_id === selectedAlbumId);
  }, [albums, photos, selectedAlbumId]);

  const activeAlbum = albums.find((a) => a.id === selectedAlbumId) ?? null;

  const addAlbum = async () => {
    if (!newAlbumEn.trim() && !newAlbumAr.trim()) return;
    try {
      const res = await adminPost<{ data: MemoryAlbum }>("create_album", {
        title_en: newAlbumEn.trim() || newAlbumAr.trim(),
        title_ar: newAlbumAr.trim() || newAlbumEn.trim(),
        sort_order: albums.length,
        is_visible: true,
      });
      const next = [...albums, res.data];
      sync(next, photos);
      setSelectedAlbumId(res.data.id);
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
      const nextAlbums = albums
        .filter((a) => a.id !== id)
        .map((a, i) => ({ ...a, sort_order: i }));
      const nextPhotos = photos.map((p) =>
        p.album_id === id ? { ...p, album_id: null } : p,
      );
      sync(nextAlbums, nextPhotos);
      if (selectedAlbumId === id) {
        setSelectedAlbumId(nextAlbums[0]?.id ?? FILTER_ALL);
      }
      notify("Album deleted.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed.", true);
    }
  };

  const persistAlbumOrder = async (nextAlbums: MemoryAlbum[]) => {
    const reindexed = nextAlbums.map((a, i) => ({ ...a, sort_order: i }));
    sync(reindexed, photos);
    try {
      await adminPost(
        "reorder_albums",
        reindexed.map((a) => ({ id: a.id, sort_order: a.sort_order })),
      );
      notify("Album order saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Reorder failed.", true);
    }
  };

  const handleAlbumDrop = (targetIdx: number) => {
    if (dragAlbumIdx === null || dragAlbumIdx === targetIdx) {
      setDragAlbumIdx(null);
      setOverAlbumIdx(null);
      return;
    }
    const next = [...albums];
    const [moved] = next.splice(dragAlbumIdx, 1);
    next.splice(targetIdx, 0, moved);
    setDragAlbumIdx(null);
    setOverAlbumIdx(null);
    void persistAlbumOrder(next);
  };

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    const targetAlbumId =
      selectedAlbumId === FILTER_ALL || selectedAlbumId === FILTER_UNCAT
        ? null
        : selectedAlbumId;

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
            album_id: targetAlbumId,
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
        sync(albums, [...photos, ...created]);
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
      notify("Photograph saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed.", true);
    }
  };

  const persistPhotoOrder = async (nextFullPhotos: MemoryPhoto[]) => {
    const reindexed = nextFullPhotos.map((p, i) => ({ ...p, sort_order: i }));
    sync(albums, reindexed);
    try {
      await adminPost(
        "reorder_photos",
        reindexed.map((p) => ({ id: p.id, sort_order: p.sort_order })),
      );
      notify("Photo order saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Reorder failed.", true);
    }
  };

  const handlePhotoDrop = (targetId: string) => {
    if (!dragPhotoId || dragPhotoId === targetId) {
      setDragPhotoId(null);
      setOverPhotoId(null);
      return;
    }

    // Reorder within the full list so relative position updates cleanly across album filters too
    const next = [...photos];
    const fromIdx = next.findIndex((p) => p.id === dragPhotoId);
    const toIdx = next.findIndex((p) => p.id === targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDragPhotoId(null);
      setOverPhotoId(null);
      return;
    }
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setDragPhotoId(null);
    setOverPhotoId(null);
    void persistPhotoOrder(next);
  };

  const nudgePhoto = (photoId: string, dir: -1 | 1) => {
    const visIdx = visiblePhotos.findIndex((p) => p.id === photoId);
    const swap = visiblePhotos[visIdx + dir];
    if (!swap) return;
    const next = [...photos];
    const fromIdx = next.findIndex((p) => p.id === photoId);
    const toIdx = next.findIndex((p) => p.id === swap.id);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    void persistPhotoOrder(next);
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

  const selectedLabel = activeAlbum
    ? activeAlbum.title_en || activeAlbum.title_ar
    : selectedAlbumId === FILTER_UNCAT
      ? "Uncategorized"
      : "All Photos";

  return (
    <div className="space-y-6">
      {/* ALBUMS: Hold & Drag to Reorder + Click to Open Focused Album */}
      <SectionCard
        title="Memory Albums"
        subtitle="Drag any album by its handle to reorder how it appears on the website. Click an album to manage only its photos below."
      >
        <div className="flex flex-wrap items-end gap-3 border-b border-[#C5A46D]/15 pb-5">
          <div className="min-w-[160px] flex-1">
            <Field label="New Album (EN)">
              <input
                className={inputClass}
                value={newAlbumEn}
                onChange={(e) => setNewAlbumEn(e.target.value)}
                placeholder="e.g., Late Night Drives"
              />
            </Field>
          </div>
          <div className="min-w-[160px] flex-1">
            <Field label="New Album (AR)">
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
          {/* Draggable Album Pills */}
          {albums.map((a, idx) => {
            const isSelected = selectedAlbumId === a.id;
            const isDragging = dragAlbumIdx === idx;
            const isOver = overAlbumIdx === idx && dragAlbumIdx !== idx;
            const count = albumCounts.map.get(a.id) ?? 0;

            return (
              <div
                key={a.id}
                draggable
                onDragStart={(e) => {
                  setDragAlbumIdx(idx);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", a.id);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (overAlbumIdx !== idx) setOverAlbumIdx(idx);
                }}
                onDragLeave={() => {
                  if (overAlbumIdx === idx) setOverAlbumIdx(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleAlbumDrop(idx);
                }}
                onDragEnd={() => {
                  setDragAlbumIdx(null);
                  setOverAlbumIdx(null);
                }}
                className={`flex cursor-grab items-center gap-1.5 rounded-sm border px-2.5 py-2 text-xs transition active:cursor-grabbing select-none ${
                  isDragging
                    ? "opacity-40"
                    : isOver
                      ? "border-[#C5A46D] ring-2 ring-[#C5A46D]/60 bg-[#641E2B]/40"
                      : isSelected
                        ? "border-[#C5A46D] bg-[#641E2B]/65 text-[#F3EBDD] shadow-md"
                        : "border-[#C5A46D]/25 bg-black/35 text-[#F3EBDD]/80 hover:border-[#C5A46D]/60"
                }`}
              >
                <GripVertical
                  className="h-3.5 w-3.5 shrink-0 text-[#C5A46D]/70"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => setSelectedAlbumId(a.id)}
                  className="flex items-center gap-2 text-start"
                >
                  <span className="font-medium">{a.title_en}</span>
                  <span className="rounded-full bg-black/35 px-1.5 py-0.5 font-mono text-[10px] text-[#C5A46D]">
                    {count}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteAlbum(a.id);
                  }}
                  className="ms-1 text-[#F3EBDD]/40 transition hover:text-red-400"
                  aria-label="Delete album"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}

          {/* Uncategorized & All Quick Views */}
          {albumCounts.uncat > 0 && (
            <button
              type="button"
              onClick={() => setSelectedAlbumId(FILTER_UNCAT)}
              className={`inline-flex items-center gap-2 rounded-sm border px-3 py-2 text-xs transition ${
                selectedAlbumId === FILTER_UNCAT
                  ? "border-[#C5A46D] bg-[#183D32] text-[#F3EBDD]"
                  : "border-[#C5A46D]/20 bg-black/25 text-[#F3EBDD]/70 hover:border-[#C5A46D]/50"
              }`}
            >
              <FolderOpen className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>Uncategorized</span>
              <span className="rounded-full bg-black/35 px-1.5 py-0.5 font-mono text-[10px] text-[#C5A46D]">
                {albumCounts.uncat}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSelectedAlbumId(FILTER_ALL)}
            className={`inline-flex items-center gap-2 rounded-sm border px-3 py-2 text-xs transition ${
              selectedAlbumId === FILTER_ALL
                ? "border-[#C5A46D] bg-[#183D32] text-[#F3EBDD]"
                : "border-[#C5A46D]/20 bg-black/25 text-[#F3EBDD]/70 hover:border-[#C5A46D]/50"
            }`}
          >
            <span>All Photos</span>
            <span className="rounded-full bg-black/35 px-1.5 py-0.5 font-mono text-[10px] text-[#C5A46D]">
              {photos.length}
            </span>
          </button>
        </div>
      </SectionCard>

      {/* FOCUSED PHOTO GRID: Only Selected Album + Drag-and-Drop Reorder */}
      <SectionCard
        title={`${selectedLabel} (${visiblePhotos.length})`}
        subtitle="Hold and drag any photo card onto another to reorder. New uploads go directly into the selected album."
        action={
          <div className="flex flex-wrap items-center gap-2">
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
              {uploading
                ? `Uploading ${progress}...`
                : activeAlbum
                  ? `Upload to ${activeAlbum.title_en}`
                  : "Upload Photos"}
            </button>
          </div>
        }
      >
        {visiblePhotos.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#F3EBDD]/55">
            No photos in <strong className="text-[#C5A46D]">{selectedLabel}</strong> yet.
            Click upload above to add memories here.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePhotos.map((photo, visIdx) => {
              const isDragging = dragPhotoId === photo.id;
              const isOver = overPhotoId === photo.id && dragPhotoId !== photo.id;

              const updateLocal = (patch: Partial<MemoryPhoto>) => {
                setPhotos((prev) =>
                  prev.map((item) =>
                    item.id === photo.id ? { ...item, ...patch } : item,
                  ),
                );
              };

              return (
                <div
                  key={photo.id}
                  draggable
                  onDragStart={(e) => {
                    setDragPhotoId(photo.id);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", photo.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (overPhotoId !== photo.id) setOverPhotoId(photo.id);
                  }}
                  onDragLeave={() => {
                    if (overPhotoId === photo.id) setOverPhotoId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePhotoDrop(photo.id);
                  }}
                  onDragEnd={() => {
                    setDragPhotoId(null);
                    setOverPhotoId(null);
                  }}
                  className={`flex flex-col overflow-hidden rounded-sm border bg-black/35 transition ${
                    isDragging
                      ? "scale-[0.98] opacity-40 border-[#C5A46D]"
                      : isOver
                        ? "border-[#C5A46D] ring-2 ring-[#C5A46D]/70"
                        : "border-[#C5A46D]/22 hover:border-[#C5A46D]/55"
                  }`}
                >
                  {/* Draggable Header Strip */}
                  <div className="flex cursor-grab items-center justify-between border-b border-[#C5A46D]/15 bg-black/45 px-3 py-2 text-[10px] text-[#C5A46D] active:cursor-grabbing select-none">
                    <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider">
                      <GripVertical className="h-3.5 w-3.5" />
                      #{visIdx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => nudgePhoto(photo.id, -1)}
                        disabled={visIdx === 0}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#C5A46D]/25 hover:border-[#C5A46D] disabled:opacity-25"
                        aria-label="Move earlier"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgePhoto(photo.id, 1)}
                        disabled={visIdx === visiblePhotos.length - 1}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#C5A46D]/25 hover:border-[#C5A46D] disabled:opacity-25"
                        aria-label="Move later"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1a1714]">
                    <img
                      src={photo.image_url}
                      alt={photo.caption_en || "Memory"}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Compact Controls */}
                  <div className="flex flex-1 flex-col gap-2.5 p-3">
                    <input
                      dir="auto"
                      className={inputClass}
                      value={photo.caption_en || photo.caption_ar}
                      placeholder="Caption (optional)"
                      onChange={(e) =>
                        updateLocal({
                          caption_en: e.target.value,
                          caption_ar: "",
                        })
                      }
                    />

                    <div className="grid grid-cols-2 gap-2">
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
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
                      <ToggleSwitch
                        label={photo.is_published ? "Live" : "Hidden"}
                        checked={photo.is_published}
                        onChange={(v) => updateLocal({ is_published: v })}
                      />

                      <div className="flex items-center gap-1.5">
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
                          className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-sm border border-[#641E2B]/70 text-[#F3EBDD]/75 hover:bg-[#641E2B]"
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
