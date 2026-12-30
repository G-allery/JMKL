import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/server";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/wav",
  "audio/ogg",
]);

const ALLOWED_FOLDERS = new Set([
  "group",
  "portraits",
  "memories",
  "messages",
  "final",
  "music",
  "backgrounds",
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB

function safeExt(filename: string, mime: string): string {
  const raw = filename.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (raw && raw.length <= 5) return raw;
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/mp4": "m4a",
    "audio/x-m4a": "m4a",
    "audio/wav": "wav",
    "audio/ogg": "ogg",
  };
  return map[mime] ?? "bin";
}

export async function POST(req: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "memories");
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "memories";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const isAudio = folder === "music";
    const allowedSet = isAudio ? ALLOWED_AUDIO_TYPES : ALLOWED_IMAGE_TYPES;
    const maxBytes = isAudio ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;

    if (!allowedSet.has(file.type)) {
      return NextResponse.json(
        {
          error: isAudio
            ? "Invalid audio type. Use MP3, M4A, WAV, or OGG."
            : "Invalid image type. Use JPEG, PNG, WebP, or GIF.",
        },
        { status: 400 },
      );
    }

    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: `File is too large. Maximum allowed is ${isAudio ? "15MB" : "10MB"}.`,
        },
        { status: 400 },
      );
    }

    const ext = safeExt(file.name, file.type);
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const objectPath = `${folder}/${uniqueName}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await auth.supabase.storage
      .from("media")
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: urlData } = auth.supabase.storage
      .from("media")
      .getPublicUrl(objectPath);

    return NextResponse.json({
      url: urlData.publicUrl,
      path: objectPath,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
