import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/supabase/server";

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return base || `album-${Date.now()}`;
}

export async function POST(req: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { action, payload } = body ?? {};
    const { supabase } = auth;

    switch (action) {
      case "save_settings": {
        const { error } = await supabase
          .from("site_settings")
          .upsert({ ...payload, id: 1, updated_at: new Date().toISOString() });
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "save_members": {
        const members = Array.isArray(payload) ? payload : [];
        for (const m of members) {
          const { error } = await supabase.from("group_members").upsert(
            {
              slot_number: m.slot_number,
              name_en: m.name_en ?? "",
              name_ar: m.name_ar ?? "",
              suspect_number: m.suspect_number ?? String(m.slot_number).padStart(3, "0"),
              portrait_url: m.portrait_url || null,
              charge_en: m.charge_en ?? "",
              charge_ar: m.charge_ar ?? "",
              show_charge: Boolean(m.show_charge),
              height_label: m.height_label ?? "175 cm",
              pos_x: Number(m.pos_x ?? 50),
              pos_y: Number(m.pos_y ?? 45),
              scale: Number(m.scale ?? 1),
              accent_color: m.accent_color || "#641E2B",
              updated_at: new Date().toISOString(),
            },
            { onConflict: "slot_number" },
          );
          if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        }
        break;
      }

      case "save_group_photo": {
        const { error } = await supabase
          .from("group_photo_config")
          .upsert({ ...payload, id: 1, updated_at: new Date().toISOString() });
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "create_album": {
        const slug = payload.slug || slugify(payload.title_en || payload.title_ar || "album");
        const { data, error } = await supabase
          .from("memory_albums")
          .insert({
            slug,
            title_en: payload.title_en ?? "",
            title_ar: payload.title_ar ?? "",
            description_en: payload.description_en ?? "",
            description_ar: payload.description_ar ?? "",
            sort_order: Number(payload.sort_order ?? 0),
            is_visible: payload.is_visible !== false,
          })
          .select("*")
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        revalidatePath("/");
        return NextResponse.json({ ok: true, data });
      }

      case "update_album": {
        const { error } = await supabase
          .from("memory_albums")
          .update({
            title_en: payload.title_en ?? "",
            title_ar: payload.title_ar ?? "",
            description_en: payload.description_en ?? "",
            description_ar: payload.description_ar ?? "",
            sort_order: Number(payload.sort_order ?? 0),
            is_visible: Boolean(payload.is_visible),
          })
          .eq("id", payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "delete_album": {
        const { error } = await supabase
          .from("memory_albums")
          .delete()
          .eq("id", payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "reorder_albums": {
        const items = Array.isArray(payload) ? payload : [];
        for (const item of items) {
          const { error } = await supabase
            .from("memory_albums")
            .update({ sort_order: Number(item.sort_order ?? 0) })
            .eq("id", item.id);
          if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        }
        break;
      }

      case "reorder_photos": {
        const items = Array.isArray(payload) ? payload : [];
        for (const item of items) {
          const { error } = await supabase
            .from("memory_photos")
            .update({ sort_order: Number(item.sort_order ?? 0) })
            .eq("id", item.id);
          if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        }
        break;
      }

      case "create_photo": {
        const { data, error } = await supabase
          .from("memory_photos")
          .insert({
            album_id: payload.album_id || null,
            image_url: payload.image_url,
            caption_en: payload.caption_en ?? "",
            caption_ar: payload.caption_ar ?? "",
            description_en: payload.description_en ?? "",
            description_ar: payload.description_ar ?? "",
            taken_date: payload.taken_date || null,
            orientation: payload.orientation ?? "landscape",
            sort_order: Number(payload.sort_order ?? 0),
            is_published: payload.is_published !== false,
          })
          .select("*")
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        revalidatePath("/");
        return NextResponse.json({ ok: true, data });
      }

      case "update_photo": {
        const { error } = await supabase
          .from("memory_photos")
          .update({
            album_id: payload.album_id || null,
            caption_en: payload.caption_en ?? "",
            caption_ar: payload.caption_ar ?? "",
            description_en: payload.description_en ?? "",
            description_ar: payload.description_ar ?? "",
            taken_date: payload.taken_date || null,
            orientation: payload.orientation ?? "landscape",
            sort_order: Number(payload.sort_order ?? 0),
            is_published: Boolean(payload.is_published),
          })
          .eq("id", payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "delete_photo": {
        const { error } = await supabase
          .from("memory_photos")
          .delete()
          .eq("id", payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "save_message": {
        const { error } = await supabase.from("group_messages").upsert(
          {
            slot_number: payload.slot_number,
            author_name_en: payload.author_name_en ?? "",
            author_name_ar: payload.author_name_ar ?? "",
            title_en: payload.title_en ?? "",
            title_ar: payload.title_ar ?? "",
            body_en: payload.body_en ?? "",
            body_ar: payload.body_ar ?? "",
            signature_en: payload.signature_en ?? "",
            signature_ar: payload.signature_ar ?? "",
            photo_url: payload.photo_url || null,
            accent_color: payload.accent_color || "#641E2B",
            seal_label:
              payload.seal_label || String(payload.slot_number + 1).padStart(3, "0"),
            sort_order: Number(payload.sort_order ?? payload.slot_number),
            is_published: Boolean(payload.is_published),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "slot_number" },
        );
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "save_messages_bulk": {
        const list = Array.isArray(payload) ? payload : [];
        for (const m of list) {
          const { error } = await supabase.from("group_messages").upsert(
            {
              slot_number: m.slot_number,
              author_name_en: m.author_name_en ?? "",
              author_name_ar: m.author_name_ar ?? "",
              title_en: m.title_en ?? "",
              title_ar: m.title_ar ?? "",
              body_en: m.body_en ?? "",
              body_ar: m.body_ar ?? "",
              signature_en: m.signature_en ?? "",
              signature_ar: m.signature_ar ?? "",
              photo_url: m.photo_url || null,
              accent_color: m.accent_color || "#641E2B",
              seal_label:
                m.seal_label || String(m.slot_number + 1).padStart(3, "0"),
              sort_order: Number(m.sort_order ?? m.slot_number),
              is_published: Boolean(m.is_published),
              updated_at: new Date().toISOString(),
            },
            { onConflict: "slot_number" },
          );
          if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        }
        break;
      }

      case "save_final_letter": {
        const { error } = await supabase
          .from("final_letter")
          .upsert({
            id: 1,
            section_title_en: payload.section_title_en ?? "ONE LAST THING...",
            section_title_ar: payload.section_title_ar ?? "شيءٌ أخير...",
            intro_en: payload.intro_en ?? "",
            intro_ar: payload.intro_ar ?? "",
            title_en: payload.title_en ?? "",
            title_ar: payload.title_ar ?? "",
            body_en: payload.body_en ?? "",
            body_ar: payload.body_ar ?? "",
            closing_phrase_en: payload.closing_phrase_en ?? "",
            closing_phrase_ar: payload.closing_phrase_ar ?? "",
            signature_en: payload.signature_en ?? "",
            signature_ar: payload.signature_ar ?? "",
            photo_url: payload.photo_url || null,
            is_published: Boolean(payload.is_published),
            updated_at: new Date().toISOString(),
          });
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "save_music": {
        const { error } = await supabase
          .from("music_settings")
          .upsert({
            ...payload,
            id: 1,
            default_volume: Math.min(1, Math.max(0, Number(payload.default_volume ?? 0.45))),
            updated_at: new Date().toISOString(),
          });
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      case "save_appearance": {
        const { error } = await supabase
          .from("appearance_settings")
          .upsert({
            ...payload,
            id: 1,
            updated_at: new Date().toISOString(),
          });
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        break;
      }

      default:
        return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin API error:", err);
    return NextResponse.json({ error: "Request failed." }, { status: 500 });
  }
}
