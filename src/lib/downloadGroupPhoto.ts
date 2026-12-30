import type { GroupMember, GroupPhotoConfig, SiteSettings } from "./types";
import { pickOriginal } from "./i18n";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  posX = 50,
  posY = 45,
  scale = 1,
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
  } else {
    sh = img.naturalWidth / boxRatio;
  }

  const safeScale = Math.max(1, Math.min(2.2, scale || 1));
  sw /= safeScale;
  sh /= safeScale;

  const maxSx = Math.max(0, img.naturalWidth - sw);
  const maxSy = Math.max(0, img.naturalHeight - sh);
  const sx = maxSx * (Math.max(0, Math.min(100, posX)) / 100);
  const sy = maxSy * (Math.max(0, Math.min(100, posY)) / 100);

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadGroupMemory({
  groupPhoto,
  members,
  settings,
}: {
  groupPhoto: GroupPhotoConfig;
  members: GroupMember[];
  settings: SiteSettings;
}): Promise<"downloaded" | "opened" | "empty"> {
  const filenameBase = "the-usual-eight-2027-memory";

  // 1) Complete group photo uploaded — download directly
  if (groupPhoto.complete_photo_url) {
    try {
      const res = await fetch(groupPhoto.complete_photo_url, { mode: "cors" });
      if (!res.ok) throw new Error("fetch failed");
      const blob = await res.blob();
      const ext = blob.type.includes("png")
        ? "png"
        : blob.type.includes("webp")
          ? "webp"
          : "jpg";
      triggerDownload(blob, `${filenameBase}.${ext}`);
      return "downloaded";
    } catch {
      // Fallback: open direct link so the visitor can save manually
      window.open(groupPhoto.complete_photo_url, "_blank", "noopener,noreferrer");
      return "opened";
    }
  }

  // 2) No complete photo, check if any individual portraits exist
  const hasPortraits = members.some((m) => Boolean(m.portrait_url));
  if (!hasPortraits) {
    return "empty";
  }

  // Compose a crisp 1920x1200 vintage lineup keepsake PNG
  const W = 1920;
  const H = 1200;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "empty";

  // Background wall
  ctx.fillStyle = "#181512";
  ctx.fillRect(0, 0, W, H);

  if (groupPhoto.custom_background_url) {
    try {
      const bg = await loadImage(groupPhoto.custom_background_url);
      ctx.save();
      ctx.globalAlpha = 0.42;
      drawCover(ctx, bg, 0, 0, W, H);
      ctx.restore();
    } catch {
      // Ignore backdrop failure
    }
  }

  // Height ruler lines
  ctx.strokeStyle = "rgba(243, 235, 221, 0.08)";
  ctx.lineWidth = 1;
  for (let y = 160; y < H - 100; y += 56) {
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(W - 64, y);
    ctx.stroke();
  }

  // Outer antique gold frame
  ctx.strokeStyle = "rgba(197, 164, 109, 0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#C5A46D";
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText("CHRISTMAS & NEW YEAR 2027  ·  DIGITAL TIME CAPSULE", W / 2, 98);

  ctx.fillStyle = "#F3EBDD";
  ctx.font = '700 58px Georgia, serif';
  ctx.fillText((settings.site_title_en || "THE USUAL EIGHT").toUpperCase(), W / 2, 162);

  // 4x2 portrait cards
  const cols = 4;
  const gapX = 36;
  const gapY = 34;
  const padX = 96;
  const topY = 210;
  const cardW = (W - padX * 2 - gapX * (cols - 1)) / cols;
  const cardH = 415;
  const photoH = 335;

  for (let i = 0; i < 8; i++) {
    const m = members[i];
    if (!m) continue;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * (cardW + gapX);
    const y = topY + row * (cardH + gapY);

    // Cream placard card
    ctx.fillStyle = "#F3EBDD";
    ctx.fillRect(x, y, cardW, cardH);

    // Dark photo recess
    ctx.fillStyle = "#221e1b";
    ctx.fillRect(x + 12, y + 12, cardW - 24, photoH - 12);

    if (m.portrait_url) {
      try {
        const img = await loadImage(m.portrait_url);
        drawCover(
          ctx,
          img,
          x + 12,
          y + 12,
          cardW - 24,
          photoH - 12,
          m.pos_x,
          m.pos_y,
          m.scale,
        );
      } catch {
        ctx.fillStyle = "#C5A46D";
        ctx.font = "600 42px Georgia, serif";
        ctx.fillText(`#${m.suspect_number}`, x + cardW / 2, y + photoH / 2 + 12);
      }
    } else {
      ctx.fillStyle = "#C5A46D";
      ctx.font = "600 42px Georgia, serif";
      ctx.fillText(`#${m.suspect_number}`, x + cardW / 2, y + photoH / 2 + 12);
    }

    // Name & suspect number on cream bar
    ctx.textAlign = "center";
    ctx.fillStyle = "#641E2B";
    ctx.font = '600 16px monospace';
    ctx.fillText(`SUSPECT #${m.suspect_number}`, x + cardW / 2, y + photoH + 28);

    ctx.fillStyle = "#171717";
    ctx.font = '700 28px Georgia, serif';
    const name =
      pickOriginal(m.name_en, m.name_ar) ||
      `Member ${String(m.slot_number).padStart(2, "0")}`;
    ctx.fillText(name, x + cardW / 2, y + photoH + 62);
  }

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(243, 235, 221, 0.72)";
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText("Another year, us again.  ·  2026 → 2027", W / 2, H - 64);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve("empty");
        return;
      }
      triggerDownload(blob, `${filenameBase}.png`);
      resolve("downloaded");
    }, "image/png");
  });
}
