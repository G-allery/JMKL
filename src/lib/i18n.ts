import type { Locale } from "./types";

export const UI_COPY = {
  en: {
    brandShort: "VIII",
    nav: {
      home: "Home",
      lineup: "The Eight",
      memories: "Memories",
      messages: "Messages",
      final: "Letter #001",
      newYear: "2027",
      menu: "Menu",
      close: "Close",
    },
    langSwitch: "العربية",
    langLabel: "Switch language to Arabic",
    intro: {
      skip: "Skip intro",
      edition: "CASE FILE № 2026-2027 · CELL BLOCK VIII",
      stampTop: "DETAINED",
      stampBottom: "08 / 08 ACCOMPLICES · ZERO ALIBIS",
      statusLine: "RELEASE SCHEDULED: MIDNIGHT 2027",
      cellLabel: "DEPT. OF BAD DECISIONS & GOOD MEMORIES",
      soundNote: "Best experienced with sound",
      unlocking: "Unlocking cell block...",
    },
    hero: {
      exploreLineup: "See the lineup",
      exploreMemories: "Open the memories",
      exploreMessages: "Read the messages",
      exploreFinal: "Letter #001",
      frameEmptyTitle: "Group Photograph",
      frameEmptyBody:
        "Our centerpiece photograph will appear here once uploaded from the admin dashboard.",
      stampLabel: "ARCHIVED · DEC 2026",
      capsuleNote: "Eight people. Countless memories. One more year together.",
    },
    lineup: {
      badge: "OFFICIAL RECORD",
      suspectPrefix: "SUSPECT",
      chargesLabel: "CHARGE(S)",
      heightLabel: "HT",
      noPortrait: "Awaiting Portrait",
      noGroupPhoto: "No group photograph uploaded yet",
      noGroupPhotoSub:
        "Upload one complete lineup photo, eight individual portraits, or a custom background in the admin dashboard.",
      emptyCharge: "Pending investigation",
      moreCharges: (n: number) => `+${n} more`,
      countPrefix: "COUNT",
      chargeSheetTitle: "OFFENSE RECORD",
      guiltyStamp: "GUILTY",
      bailDenied: "BAIL: DENIED UNTIL 2027",
      verdicts: ["GUILTY", "NO ALIBI", "CAUGHT LIVE", "UNREPENTANT"],
      downloadCard: "Save booking poster",
      savedCard: "Poster saved!",
      memberPlaceholder: (n: number) => `Member ${String(n).padStart(2, "0")}`,
      viewDossier: "View file",
      closeDossier: "Close file",
      fileStatus: "STATUS: STILL AT LARGE",
      bookedFor: "YEARBOOK EDITION 2026–2027",
      modeNote: {
        complete: "Evidence Exhibit A — Full Group Lineup",
        individual: "Suspect Files — Individual Mugshots",
        custom_composite: "Reconstructed Lineup — Custom Backdrop",
      },
      downloadBtn: "Download group photo",
    },
    memories: {
      badge: "SCRAPBOOK ARCHIVE",
      allAlbums: "All Moments",
      emptyTitle: "The darkroom is waiting.",
      emptyBody:
        "Photographs uploaded through the admin dashboard will be arranged here like pages in our winter scrapbook.",
      emptyAlbum: "No photographs have been placed in this album yet.",
      photoCount: (n: number) => (n === 1 ? "1 moment" : `${n} moments`),
      prev: "Previous photo",
      next: "Next photo",
      close: "Close viewer",
      swipeHint: "Swipe or use arrow keys",
      backToAlbums: "All albums",
      openAlbum: "Open album",
      reopenAlbum: "Revisit album",
      caseClosedStamp: "CASE CLOSED",
      albumDoneNote: "Seen & locked up",
      finishAlbumBtn: "All albums",
      loadMore: (remaining: number) => `Show more (${remaining} left)`,
      showLess: "Show less",
      uncategorized: "Other Moments",
      viewAllPhotos: "Browse all photos",
      albumCountLabel: (n: number) => (n === 1 ? "1 album" : `${n} albums`),
    },
    messages: {
      badge: "PERSONAL CORRESPONDENCE · #002–#008",
      openLetter: "Open letter",
      opened: "Read",
      sealedPending: "Sealed · Coming soon",
      awaitingTitle: "Awaiting letter",
      awaitingNote:
        "This envelope is reserved for one of the group. Only the administrator can add and publish messages.",
      letterOf: (n: string | number) => `Suspect #${String(n).padStart(3, "0")}`,
      readAltLang: "View other version",
      readPrimaryLang: "View original",
      closeLetter: "Fold & close",
      progress: (read: number, total: number) =>
        `${read} of ${total} letters opened`,
      eighthTeaserTitle: "File #001",
      eighthTeaserBody: "The final sealed letter waits below.",
      eighthTeaserCta: "Scroll to #001",
      allReadHint:
        "You have opened letters #002–#008. One last sealed letter (#001) waits below.",
      goToFinal: "Open Letter #001",
    },
    final: {
      badge: "SUSPECT #001 · FINAL SEALED LETTER",
      openEnvelope: "Break the seal",
      pendingTitle: "Letter #001, still sealed.",
      pendingBody:
        "The final sealed letter will appear here once it is written and published from the admin dashboard.",
      hintBeforeMessages:
        "Read suspects #002–#008 above — whenever you are ready, break the seal on #001.",
      hintAfterMessages:
        "Suspects #002–#008 have spoken. Now, the final sealed letter from #001.",
      closeLetter: "Close Letter #001",
      writtenSeparately: "FILE № 001 · SEALED",
      readAltLang: "View other version",
      readPrimaryLang: "View original",
    },
    newYear: {
      badge: "MIDNIGHT CHAPTER",
      countdownTitle: "Countdown to midnight",
      sinceTitle: "Time capsule active since midnight",
      days: "Days",
      hours: "Hours",
      minutes: "Minutes",
      seconds: "Seconds",
      fireworksBtn: "Light the sky",
      fireworksHint: "Tap anywhere on the night sky to launch more bursts",
      fireworksCheers: [
        "To the eight of us! ✨",
        "Another year of zero alibis!",
        "Cheers to 2027!",
        "Make a wish, suspects.",
        "One more round of memories!",
      ],
      downloadCardTitle: "Keep This Memory Forever",
      downloadCardBody:
        "Save our group photograph straight to your device as a keepsake from Christmas & New Year 2027.",
      downloadBtn: "Download group photo",
      downloading: "Preparing memory...",
      downloaded: "Saved to your device!",
      downloadEmpty: "Upload a group photo or portraits first to enable download.",
      downloadError: "Could not download the image — opening in a new tab.",
      transitionLabel: "2026 → 2027",
      footerTag: "Made solely for the eight of us.",
      replayIntro: "Replay intro",
      foreverNote: "Still open as our time capsule.",
    },
    music: {
      play: "Play music",
      pause: "Pause music",
      mute: "Mute",
      unmute: "Unmute",
      volume: "Volume",
      noTrack: "Ambient chimes",
      settingsTitle: "Audio",
    },
  },
  ar: {
    brandShort: "٨",
    nav: {
      home: "الرئيسية",
      lineup: "الثمانية",
      memories: "الذكريات",
      messages: "الرسائل",
      final: "الرسالة ٠٠١",
      newYear: "٢٠٢٧",
      menu: "القائمة",
      close: "إغلاق",
    },
    langSwitch: "EN",
    langLabel: "التبديل إلى اللغة الإنجليزية",
    intro: {
      skip: "تخطي المقدمة",
      edition: "ملف القضية رقم ٢٠٢٦-٢٠٢٧ · عنبر ٨",
      stampTop: "محتجزون",
      stampBottom: "٨ من ٨ شركاء · بلا أعذار",
      statusLine: "موعد الإفراج: منتصف ليل ٢٠٢٧",
      cellLabel: "قسم القرارات السيئة والذكريات الجميلة",
      soundNote: "يفضّل تصفحها مع الصوت",
      unlocking: "جارٍ فتح أبواب العنبر...",
    },
    hero: {
      exploreLineup: "شاهد صورة الثمانية",
      exploreMemories: "افتح الذكريات",
      exploreMessages: "اقرأ الرسائل",
      exploreFinal: "الرسالة ٠٠١",
      frameEmptyTitle: "الصورة الجماعية",
      frameEmptyBody:
        "ستظهر صورتنا الرئيسية هنا فور رفعها من لوحة التحكم.",
      stampLabel: "مؤرشف · ديسمبر ٢٠٢٦",
      capsuleNote: "ثمانية أشخاص. ذكريات لا تُحصى. وسنة أخرى معاً.",
    },
    lineup: {
      badge: "سجل رسمي",
      suspectPrefix: "مشتبه به",
      chargesLabel: "التهم",
      heightLabel: "الطول",
      noPortrait: "بانتظار الصورة",
      noGroupPhoto: "لم تُرفع الصورة الجماعية بعد",
      noGroupPhotoSub:
        "يمكنك رفع صورة جماعية كاملة، أو ثماني صور فردية، أو خلفية مخصصة من لوحة التحكم.",
      emptyCharge: "قيد التحقيق",
      moreCharges: (n: number) => `+${toArabicDigits(String(n))} أخرى`,
      countPrefix: "تهمة",
      chargeSheetTitle: "سجل المخالفات",
      guiltyStamp: "مذنب",
      bailDenied: "الكفالة: مرفوضة حتى ٢٠٢٧",
      verdicts: ["مذنب", "بلا عذر", "بالجرم المشهود", "غير نادم"],
      downloadCard: "احفظ بطاقتك",
      savedCard: "تم الحفظ!",
      memberPlaceholder: (n: number) => `عضو ${toArabicDigits(String(n).padStart(2, "0"))}`,
      viewDossier: "عرض الملف",
      closeDossier: "إغلاق الملف",
      fileStatus: "الحالة: لا يزال طليقاً",
      bookedFor: "إصدار الكتاب السنوي ٢٠٢٦–٢٠٢٧",
      modeNote: {
        complete: "الدليل (أ) — الصورة الجماعية الكاملة",
        individual: "ملفات المشتبه بهم — صور فردية",
        custom_composite: "طابور العرض — خلفية مخصصة",
      },
      downloadBtn: "تحميل الصورة الجماعية",
    },
    memories: {
      badge: "أرشيف الألبوم",
      allAlbums: "كل اللحظات",
      emptyTitle: "غرفة التحميض بانتظار الصور.",
      emptyBody:
        "ستُرتَّب الصور التي تُرفع عبر لوحة التحكم هنا كصفحات من ألبومنا الشتوي.",
      emptyAlbum: "لا توجد صور في هذا الألبوم حتى الآن.",
      photoCount: (n: number) =>
        n === 1 ? "لحظة واحدة" : `${toArabicDigits(String(n))} لحظات`,
      prev: "الصورة السابقة",
      next: "الصورة التالية",
      close: "إغلاق العارض",
      swipeHint: "اسحب أو استخدم الأسهم للتنقل",
      backToAlbums: "كل الألبومات",
      openAlbum: "افتح الألبوم",
      reopenAlbum: "افتح مجدداً",
      caseClosedStamp: "أُغلق الملف",
      albumDoneNote: "تمت المشاهدة",
      finishAlbumBtn: "كل الألبومات",
      loadMore: (remaining: number) =>
        `عرض المزيد (متبقي ${toArabicDigits(String(remaining))})`,
      showLess: "عرض أقل",
      uncategorized: "لحظات أخرى",
      viewAllPhotos: "تصفح كل الصور",
      albumCountLabel: (n: number) =>
        n === 1 ? "ألبوم واحد" : `${toArabicDigits(String(n))} ألبومات`,
    },
    messages: {
      badge: "مراسلات شخصية · ٠٠٢–٠٠٨",
      openLetter: "افتح الرسالة",
      opened: "تمت قراءتها",
      sealedPending: "مختومة · قريباً",
      awaitingTitle: "بانتظار الرسالة",
      awaitingNote:
        "هذا الظرف مخصص لأحد الأصدقاء. المسؤول وحده يستطيع إضافة الرسائل ونشرها.",
      letterOf: (n: string | number) =>
        `مشتبه به #${toArabicDigits(String(n).padStart(3, "0"))}`,
      readAltLang: "عرض النسخة الأخرى",
      readPrimaryLang: "عرض الأصل",
      closeLetter: "طيّ وإغلاق",
      progress: (read: number, total: number) =>
        `قرأت ${toArabicDigits(String(read))} من أصل ${toArabicDigits(String(total))} رسائل`,
      eighthTeaserTitle: "ملف #٠٠١",
      eighthTeaserBody: "الرسالة الأخيرة المختومة تنتظرك بالأسفل.",
      eighthTeaserCta: "انتقل إلى #٠٠١",
      allReadHint: "لقد قرأت رسائل ٠٠٢–٠٠٨. الرسالة الأخيرة المختومة (#٠٠١) تنتظرك بالأسفل.",
      goToFinal: "افتح الرسالة #٠٠١",
    },
    final: {
      badge: "مشتبه به #٠٠١ · الرسالة الأخيرة المختومة",
      openEnvelope: "فضّ الختم",
      pendingTitle: "الرسالة #٠٠١، ما زالت مختومة.",
      pendingBody:
        "ستظهر الرسالة الأخيرة المختومة هنا بمجرد كتابتها ونشرها من لوحة التحكم.",
      hintBeforeMessages:
        "اقرأ رسائل ٠٠٢–٠٠٨ أعلاه — ومتى كنت مستعداً، فضّ ختم #٠٠١.",
      hintAfterMessages: "بعد رسائل ٠٠٢–٠٠٨... بقيت الرسالة الأخيرة المختومة من #٠٠١.",
      closeLetter: "إغلاق الرسالة #٠٠١",
      writtenSeparately: "ملف رقم ٠٠١ · مختوم",
      readAltLang: "عرض النسخة الأخرى",
      readPrimaryLang: "عرض الأصل",
    },
    newYear: {
      badge: "لحظة منتصف الليل",
      countdownTitle: "العد التنازلي لمنتصف الليل",
      sinceTitle: "كبسولتنا الزمنية مفتوحة منذ منتصف الليل",
      days: "أيام",
      hours: "ساعات",
      minutes: "دقائق",
      seconds: "ثوانٍ",
      fireworksBtn: "أضئ السماء",
      fireworksHint: "اضغط في أي مكان بالسماء لإطلاق المزيد",
      fireworksCheers: [
        "لنا نحن الثمانية! ✨",
        "سنة جديدة بلا أعذار!",
        "عام ٢٠٢٧ سعيد!",
        "تمنّ أمنية أيها المشتبه به.",
        "جولة أخرى من الذكريات!",
      ],
      downloadCardTitle: "احتفظ بهذه الذكرى للأبد",
      downloadCardBody:
        "احفظ صورتنا الجماعية على جهازك كتذكار من عيد الميلاد ورأس السنة ٢٠٢٧.",
      downloadBtn: "تحميل الصورة الجماعية",
      downloading: "جارٍ تجهيز الذكرى...",
      downloaded: "تم الحفظ على جهازك!",
      downloadEmpty: "ارفع الصورة الجماعية أو الصور الفردية أولاً لتفعيل التحميل.",
      downloadError: "تعذر التحميل المباشر — سيتم فتح الصورة في نافذة جديدة.",
      transitionLabel: "٢٠٢٦ ← ٢٠٢٧",
      footerTag: "صُنع فقط من أجلنا نحن الثمانية.",
      replayIntro: "إعادة المقدمة",
      foreverNote: "ستظل هذه الصفحة مفتوحة دائماً ككبسولة زمنية لنا.",
    },
    music: {
      play: "تشغيل الموسيقى",
      pause: "إيقاف مؤقت",
      mute: "كتم الصوت",
      unmute: "تشغيل الصوت",
      volume: "مستوى الصوت",
      noTrack: "أجواء هادئة",
      settingsTitle: "الصوت",
    },
  },
} as const;

export function toArabicDigits(input: string | number): string {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(input).replace(/\d/g, (d) => digits[Number(d)]);
}

/**
 * Use for website UI strings that should translate with the site switcher.
 * Do NOT use for friends' names or personal messages (keep those in original text).
 */
export function pickText(
  locale: Locale,
  enValue: string | null | undefined,
  arValue: string | null | undefined,
): string {
  const en = (enValue ?? "").trim();
  const ar = (arValue ?? "").trim();
  if (locale === "ar") return ar || en;
  return en || ar;
}

/**
 * Preserves the original value regardless of active UI language.
 * Falls back to the other field only if the primary one is blank.
 */
export function pickOriginal(
  primary: string | null | undefined,
  fallback: string | null | undefined,
): string {
  return (primary ?? "").trim() || (fallback ?? "").trim();
}

export function isArabicScript(text: string | null | undefined): boolean {
  if (!text) return false;
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

export function formatDateLocalized(
  dateStr: string | null | undefined,
  locale: Locale,
): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
