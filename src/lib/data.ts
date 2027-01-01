import snapshotData from "./snapshot.json";
import {
  DEFAULT_ALBUMS,
  DEFAULT_APPEARANCE,
  DEFAULT_FINAL_LETTER,
  DEFAULT_GROUP_PHOTO,
  DEFAULT_MEMBERS,
  DEFAULT_MESSAGES,
  DEFAULT_MUSIC,
  DEFAULT_SITE_SETTINGS,
} from "./defaults";
import { isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";
import type {
  AppearanceSettings,
  FinalLetter,
  GroupMember,
  GroupMessage,
  GroupPhotoConfig,
  MemoryAlbum,
  MemoryPhoto,
  MusicSettings,
  SiteBundle,
  SiteSettings,
} from "./types";

function mergeMembers(rows: GroupMember[] | null): GroupMember[] {
  if (!rows || rows.length === 0) return DEFAULT_MEMBERS;
  const bySlot = new Map(rows.map((r) => [r.slot_number, r]));
  return Array.from({ length: 8 }, (_, idx) => {
    const slot = idx + 1;
    return bySlot.get(slot) ?? DEFAULT_MEMBERS[idx];
  });
}

function mergeMessages(
  rows: GroupMessage[] | null,
  includeUnpublished: boolean,
): GroupMessage[] {
  if (!rows) return DEFAULT_MESSAGES;
  if (includeUnpublished) {
    const bySlot = new Map(
      rows.filter((r) => r.slot_number >= 1 && r.slot_number <= 7).map((r) => [r.slot_number, r]),
    );
    return Array.from({ length: 7 }, (_, idx) => {
      const slot = idx + 1;
      return bySlot.get(slot) ?? DEFAULT_MESSAGES[idx];
    }).sort((a, b) => a.sort_order - b.sort_order);
  }
  const bySlot = new Map(
    rows
      .filter((r) => r.is_published && r.slot_number >= 1 && r.slot_number <= 7)
      .map((r) => [r.slot_number, r]),
  );
  return Array.from({ length: 7 }, (_, idx) => {
    const slot = idx + 1;
    const found = bySlot.get(slot);
    if (found) return found;
    return {
      ...DEFAULT_MESSAGES[idx],
      is_published: false,
    };
  }).sort((a, b) => a.sort_order - b.sort_order);
}

// Archive mode: serves the complete exported local snapshot (src/lib/snapshot.json + public/snapshot/*)
// so the website works permanently even after Supabase is closed or deleted.
// Set to false only if you reconnect a live Supabase database and want live reads again.
const USE_LOCAL_SNAPSHOT = true;

function getLocalSnapshotBundle(): SiteBundle {
  const snap = snapshotData as unknown as Partial<SiteBundle>;
  return {
    configured: false,
    settings: snap.settings ?? DEFAULT_SITE_SETTINGS,
    members: mergeMembers(snap.members ?? null),
    groupPhoto: snap.groupPhoto ?? DEFAULT_GROUP_PHOTO,
    albums: snap.albums ?? DEFAULT_ALBUMS,
    photos: snap.photos ?? [],
    messages: mergeMessages(snap.messages ?? null, false),
    finalLetter: snap.finalLetter ?? DEFAULT_FINAL_LETTER,
    music: snap.music ?? DEFAULT_MUSIC,
    appearance: snap.appearance ?? DEFAULT_APPEARANCE,
  };
}

export async function loadSiteBundle(options?: {
  includeUnpublished?: boolean;
}): Promise<SiteBundle> {
  const includeUnpublished = options?.includeUnpublished ?? false;

  if ((USE_LOCAL_SNAPSHOT && !includeUnpublished) || !isSupabaseConfigured()) {
    return getLocalSnapshotBundle();
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return getLocalSnapshotBundle();

    const [
      settingsRes,
      membersRes,
      groupPhotoRes,
      albumsRes,
      photosRes,
      messagesRes,
      finalLetterRes,
      musicRes,
      appearanceRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("group_members").select("*").order("slot_number"),
      supabase.from("group_photo_config").select("*").eq("id", 1).maybeSingle(),
      includeUnpublished
        ? supabase.from("memory_albums").select("*").order("sort_order")
        : supabase
            .from("memory_albums")
            .select("*")
            .eq("is_visible", true)
            .order("sort_order"),
      includeUnpublished
        ? supabase
            .from("memory_photos")
            .select("*")
            .order("sort_order")
            .order("created_at", { ascending: false })
        : supabase
            .from("memory_photos")
            .select("*")
            .eq("is_published", true)
            .order("sort_order")
            .order("created_at", { ascending: false }),
      includeUnpublished
        ? supabase
            .from("group_messages")
            .select("*")
            .order("sort_order")
            .order("slot_number")
        : supabase
            .from("group_messages")
            .select("*")
            .eq("is_published", true)
            .order("sort_order")
            .order("slot_number"),
      supabase.from("final_letter").select("*").eq("id", 1).maybeSingle(),
      supabase.from("music_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("appearance_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    const finalLetterRow = finalLetterRes.data as FinalLetter | null;
    const finalLetter: FinalLetter = finalLetterRow
      ? includeUnpublished || finalLetterRow.is_published
        ? finalLetterRow
        : {
            ...DEFAULT_FINAL_LETTER,
            section_title_en: finalLetterRow.section_title_en,
            section_title_ar: finalLetterRow.section_title_ar,
            intro_en: finalLetterRow.intro_en,
            intro_ar: finalLetterRow.intro_ar,
            is_published: false,
          }
      : DEFAULT_FINAL_LETTER;

    return {
      configured: true,
      settings: (settingsRes.data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS,
      members: mergeMembers(membersRes.data as GroupMember[] | null),
      groupPhoto:
        (groupPhotoRes.data as GroupPhotoConfig | null) ?? DEFAULT_GROUP_PHOTO,
      albums: (albumsRes.data as MemoryAlbum[] | null) ?? DEFAULT_ALBUMS,
      photos: (photosRes.data as MemoryPhoto[] | null) ?? [],
      messages: mergeMessages(
        messagesRes.data as GroupMessage[] | null,
        includeUnpublished,
      ),
      finalLetter,
      music: (musicRes.data as MusicSettings | null) ?? DEFAULT_MUSIC,
      appearance:
        (appearanceRes.data as AppearanceSettings | null) ?? DEFAULT_APPEARANCE,
    };
  } catch (err) {
    console.error("Failed to load Supabase site bundle, using local snapshot:", err);
    return getLocalSnapshotBundle();
  }
}
