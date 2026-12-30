import type { Locale } from "./types";

export const UI_COPY = {
  en: {
    brandShort: "VIII",
    nav: {
      home: "Home",
      lineup: "The Eight",
      memories: "Memories",
      messages: "Messages",
      final: "One Last Thing",
      newYear: "2027",
      menu: "Menu",
      close: "Close",
    },
    langSwitch: "العربية",
    langLabel: "Switch language to Arabic",
    intro: {
      skip: "Skip intro",
      edition: "Digital Time Capsule · Winter 2026 / 2027",
      soundNote: "Best experienced with sound",
    },
    hero: {
      exploreLineup: "See the lineup",
      exploreMemories: "Open the memories",
      exploreMessages: "Read the messages",
      exploreFinal: "The final letter",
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
    },
    messages: {
      badge: "PERSONAL CORRESPONDENCE",
      openLetter: "Open letter",
      opened: "Read",
      sealedPending: "Sealed · Coming soon",
      awaitingTitle: "Awaiting letter",
      awaitingNote:
        "This envelope is reserved for one of the eight. Only the administrator can add and publish messages.",
      letterOf: (n: number) => `Letter ${String(n).padStart(2, "0")} of 08`,
      readAltLang: "Read in Arabic",
      readPrimaryLang: "Read in English",
      closeLetter: "Fold & close",
      progress: (read: number, total: number) =>
        `${read} of ${total} letters opened`,
      allReadHint:
        "You have read all published letters. Something special waits just below.",
      goToFinal: "Go to the final letter",
    },
    final: {
      badge: "FINAL CHAPTER",
      openEnvelope: "Break the seal",
      pendingTitle: "One last envelope, still sealed.",
      pendingBody:
        "The closing letter will appear here once it is written and published from the admin dashboard.",
      hintBeforeMessages:
        "Take your time with the eight messages above — whenever you are ready, break the seal.",
      hintAfterMessages:
        "Every perspective has been read. Now, one last letter.",
      closeLetter: "Close the final letter",
      writtenSeparately: "THE CLOSING NOTE",
      readAltLang: "Read in Arabic",
      readPrimaryLang: "Read in English",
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
      transitionLabel: "2026 → 2027",
      footerTag: "Made solely for the eight of us.",
      replayIntro: "Replay intro",
      adminLink: "Admin",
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
      final: "شيءٌ أخير",
      newYear: "٢٠٢٧",
      menu: "القائمة",
      close: "إغلاق",
    },
    langSwitch: "EN",
    langLabel: "التبديل إلى اللغة الإنجليزية",
    intro: {
      skip: "تخطي المقدمة",
      edition: "كبسولة زمنية رقمية · شتاء ٢٠٢٦ / ٢٠٢٧",
      soundNote: "يفضّل تصفحها مع الصوت",
    },
    hero: {
      exploreLineup: "شاهد صورة الثمانية",
      exploreMemories: "افتح الذكريات",
      exploreMessages: "اقرأ الرسائل",
      exploreFinal: "الرسالة الأخيرة",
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
    },
    messages: {
      badge: "مراسلات شخصية",
      openLetter: "افتح الرسالة",
      opened: "تمت قراءتها",
      sealedPending: "مختومة · قريباً",
      awaitingTitle: "بانتظار الرسالة",
      awaitingNote:
        "هذا الظرف مخصص لأحد الثمانية. المسؤول وحده يستطيع إضافة الرسائل ونشرها.",
      letterOf: (n: number) =>
        `الرسالة ${toArabicDigits(String(n).padStart(2, "0"))} من ٠٨`,
      readAltLang: "اقرأ بالإنجليزية",
      readPrimaryLang: "اقرأ بالعربية",
      closeLetter: "طيّ وإغلاق",
      progress: (read: number, total: number) =>
        `قرأت ${toArabicDigits(String(read))} من أصل ${toArabicDigits(String(total))} رسائل`,
      allReadHint: "لقد قرأت جميع الرسائل المنشورة. هناك شيء أخير ينتظرك بالأسفل.",
      goToFinal: "انتقل إلى الرسالة الأخيرة",
    },
    final: {
      badge: "الفصل الأخير",
      openEnvelope: "فضّ الختم",
      pendingTitle: "ظرف أخير، ما زال مختوماً.",
      pendingBody:
        "ستظهر الرسالة الختامية هنا بمجرد كتابتها ونشرها من لوحة التحكم.",
      hintBeforeMessages:
        "خذ وقتك مع الرسائل الثماني أعلاه — ومتى كنت مستعداً، فضّ الختم.",
      hintAfterMessages: "بعد كل الكلمات والوجوه... بقيت رسالة واحدة أخيرة.",
      closeLetter: "إغلاق الرسالة الأخيرة",
      writtenSeparately: "كلمة الختام",
      readAltLang: "اقرأ بالإنجليزية",
      readPrimaryLang: "اقرأ بالعربية",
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
      transitionLabel: "٢٠٢٦ ← ٢٠٢٧",
      footerTag: "صُنع فقط من أجلنا نحن الثمانية.",
      replayIntro: "إعادة المقدمة",
      adminLink: "لوحة التحكم",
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
