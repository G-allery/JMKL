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

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  // Append remaining words truncated on last line if needed
  const consumed = lines.join(" ").split(/\s+/).length;
  if (consumed < words.length && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1]}…`;
  }
  return lines;
}

/**
 * Generates a custom 1080x1350 vintage mugshot booking keepsake poster
 * for a single suspect (portrait, suspect #, name, offense record & 2027 memory stamp).
 */
export async function downloadSuspectPoster({
  member,
  settings,
}: {
  member: GroupMember;
  settings: SiteSettings;
}): Promise<"downloaded" | "error"> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "error";

  const name =
    pickOriginal(member.name_en, member.name_ar) ||
    `Member ${String(member.slot_number).padStart(2, "0")}`;
  const charges = pickOriginal(member.charge_en, member.charge_ar)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const isNameAr = /[\u0600-\u06FF]/.test(name);
  const safeFileName = name
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/gi, "-")
    .replace(/^-|-$/g, "");

  // 1) Dark aged lineup wall background
  ctx.fillStyle = "#191613";
  ctx.fillRect(0, 0, W, H);

  // Subtle overhead interrogation spotlight
  const spot = ctx.createRadialGradient(W / 2, 120, 40, W / 2, 340, 740);
  spot.addColorStop(0, "rgba(197, 164, 109, 0.28)");
  spot.addColorStop(0.5, "rgba(100, 30, 43, 0.14)");
  spot.addColorStop(1, "rgba(0, 0, 0, 0.72)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  // Horizontal height-wall lines & ruler labels
  ctx.strokeStyle = "rgba(243, 235, 221, 0.085)";
  ctx.lineWidth = 1;
  const rulerTop = 210;
  const rulerBottom = 860;
  const marks = ["195", "190", "185", "180", "175", "170", "165", "160", "155", "150"];
  marks.forEach((mark, idx) => {
    const y = rulerTop + (idx * (rulerBottom - rulerTop)) / (marks.length - 1);
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(W - 64, y);
    ctx.stroke();

    ctx.fillStyle = "rgba(243, 235, 221, 0.28)";
    ctx.font = '500 16px monospace';
    ctx.textAlign = "left";
    ctx.fillText(mark, 72, y - 6);
    ctx.textAlign = "right";
    ctx.fillText(mark, W - 72, y - 6);
  });

  // 2) Double antique-gold archival border + corner brackets
  ctx.strokeStyle = "rgba(197, 164, 109, 0.72)";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = "rgba(197, 164, 109, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // 3) Top header
  ctx.textAlign = "center";
  ctx.fillStyle = "#C5A46D";
  ctx.font = '600 18px monospace';
  ctx.fillText("OFFICIAL BOOKING RECORD  ·  NEW YEAR 2027", W / 2, 104);

  ctx.fillStyle = "#F3EBDD";
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText(
    (settings.site_title_en || "THE USUAL EIGHT").toUpperCase(),
    W / 2,
    164,
  );

  // Gold divider rule
  ctx.strokeStyle = "rgba(197, 164, 109, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 188);
  ctx.lineTo(W - 220, 188);
  ctx.stroke();

  // 4) Framed Portrait Card (Polaroid / booking mount)
  const frameW = 540;
  const frameH = 660;
  const frameX = (W - frameW) / 2;
  const frameY = 224;
  const photoPad = 18;
  const photoH = 516;

  // Drop shadow behind frame
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#F3EBDD";
  ctx.fillRect(frameX, frameY, frameW, frameH);
  ctx.restore();

  // Inner dark photo backing
  ctx.fillStyle = "#221e1b";
  ctx.fillRect(
    frameX + photoPad,
    frameY + photoPad,
    frameW - photoPad * 2,
    photoH,
  );

  if (member.portrait_url) {
    try {
      const img = await loadImage(member.portrait_url);
      drawCover(
        ctx,
        img,
        frameX + photoPad,
        frameY + photoPad,
        frameW - photoPad * 2,
        photoH,
        member.pos_x,
        member.pos_y,
        member.scale,
      );
    } catch {
      ctx.fillStyle = "#C5A46D";
      ctx.font = '700 84px Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText(`#${member.suspect_number}`, W / 2, frameY + photoH / 2 + 24);
    }
  } else {
    ctx.fillStyle = "#C5A46D";
    ctx.font = '700 84px Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText(`#${member.suspect_number}`, W / 2, frameY + photoH / 2 + 24);
  }

  // Subtle dark vignette at bottom of portrait
  const vig = ctx.createLinearGradient(
    0,
    frameY + photoH - 120,
    0,
    frameY + photoPad + photoH,
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = vig;
  ctx.fillRect(
    frameX + photoPad,
    frameY + photoH - 120,
    frameW - photoPad * 2,
    138,
  );

  // Suspect number pill inside top-left of portrait
  ctx.fillStyle = "rgba(18, 15, 13, 0.82)";
  ctx.fillRect(frameX + photoPad + 14, frameY + photoPad + 14, 118, 36);
  ctx.strokeStyle = "rgba(197, 164, 109, 0.7)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(frameX + photoPad + 14, frameY + photoPad + 14, 118, 36);
  ctx.fillStyle = "#C5A46D";
  ctx.font = '700 18px monospace';
  ctx.textAlign = "center";
  ctx.fillText(
    `#${member.suspect_number}`,
    frameX + photoPad + 73,
    frameY + photoPad + 38,
  );

  // Distressed rotated burgundy rubber stamp "WANTED"
  ctx.save();
  ctx.translate(frameX + frameW - 36, frameY + 34);
  ctx.rotate(0.2);
  ctx.fillStyle = "rgba(100, 30, 43, 0.88)";
  ctx.fillRect(-84, -22, 168, 44);
  ctx.strokeStyle = "#f0c8c0";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-79, -17, 158, 34);
  ctx.fillStyle = "#f7e0da";
  ctx.font = '700 22px monospace';
  ctx.textAlign = "center";
  ctx.fillText("WANTED", 0, 8);
  ctx.restore();

  // Booking Placard text inside cream bottom bar
  ctx.textAlign = "center";
  ctx.fillStyle = "#641E2B";
  ctx.font = '700 17px monospace';
  const metaLine = member.height_label
    ? `SUSPECT #${member.suspect_number}  ·  HT ${member.height_label}`
    : `SUSPECT #${member.suspect_number}`;
  ctx.fillText(metaLine, W / 2, frameY + photoPad + photoH + 38);

  ctx.fillStyle = "#171717";
  ctx.font = isNameAr
    ? '700 44px "Amiri", "IBM Plex Sans Arabic", Arial, sans-serif'
    : '700 46px Georgia, serif';
  ctx.fillText(name, W / 2, frameY + photoPad + photoH + 88);

  // 5) Offense Record / Charges Sheet box
  const boxX = 110;
  const boxY = 928;
  const boxW = W - boxX * 2;
  const boxH = 258;

  ctx.fillStyle = "rgba(243, 235, 221, 0.06)";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = "rgba(197, 164, 109, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // Charges header
  ctx.fillStyle = "#C5A46D";
  ctx.font = '700 16px monospace';
  ctx.textAlign = "center";
  const countLabel =
    charges.length > 0 ? `OFFENSE RECORD  ·  ${charges.length} COUNT(S)` : "OFFENSE RECORD";
  ctx.fillText(countLabel, W / 2, boxY + 34);

  ctx.strokeStyle = "rgba(197, 164, 109, 0.25)";
  ctx.beginPath();
  ctx.moveTo(boxX + 36, boxY + 50);
  ctx.lineTo(boxX + boxW - 36, boxY + 50);
  ctx.stroke();

  if (charges.length === 0) {
    ctx.fillStyle = "rgba(243, 235, 221, 0.65)";
    ctx.font = 'italic 26px Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("Pending investigation — still at large.", W / 2, boxY + 148);
  } else {
    const shown = charges.slice(0, 4);
    let cy = boxY + 86;
    const rowStep = shown.length <= 2 ? 68 : shown.length === 3 ? 56 : 46;

    shown.forEach((charge, idx) => {
      const isAr = /[\u0600-\u06FF]/.test(charge);
      ctx.textAlign = "left";
      ctx.fillStyle = "#e3a4ad";
      ctx.font = '700 16px monospace';
      ctx.fillText(
        `COUNT ${String(idx + 1).padStart(2, "0")}`,
        boxX + 38,
        cy,
      );

      ctx.fillStyle = "#F3EBDD";
      ctx.font = isAr
        ? '500 22px "IBM Plex Sans Arabic", "Amiri", Arial, sans-serif'
        : '400 22px Georgia, serif';
      const lines = wrapLines(ctx, charge, boxW - 196, shown.length >= 3 ? 1 : 2);
      lines.forEach((ln, li) => {
        if (isAr) {
          ctx.textAlign = "right";
          ctx.fillText(ln, boxX + boxW - 38, cy + li * 26);
        } else {
          ctx.textAlign = "left";
          ctx.fillText(ln, boxX + 148, cy + li * 26);
        }
      });

      cy += rowStep;
    });

    if (charges.length > 4) {
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(197, 164, 109, 0.85)";
      ctx.font = '600 15px monospace';
      ctx.fillText(
        `+ ${charges.length - 4} MORE COUNT(S) ON FILE`,
        W / 2,
        boxY + boxH - 18,
      );
    }
  }

  // 6) Nostalgic Keepsake Footer
  ctx.textAlign = "center";
  ctx.fillStyle = "#F3EBDD";
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText("Another year, us again.   ·   2026 → 2027", W / 2, 1244);

  ctx.fillStyle = "rgba(197, 164, 109, 0.65)";
  ctx.font = '600 15px monospace';
  ctx.fillText(
    "CASE FILE № 2026-2027   ·   THE USUAL EIGHT",
    W / 2,
    1284,
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve("error");
        return;
      }
      triggerDownload(
        blob,
        `the-usual-eight-${member.suspect_number}-${safeFileName || "suspect"}-2027.png`,
      );
      resolve("downloaded");
    }, "image/png");
  });
}
