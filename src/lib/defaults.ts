import type {
  AppearanceSettings,
  FinalLetter,
  GroupMember,
  GroupMessage,
  GroupPhotoConfig,
  MemoryAlbum,
  MusicSettings,
  SiteBundle,
  SiteSettings,
} from "./types";

export const CLASSIC_PALETTE = {
  color_burgundy: "#641E2B",
  color_forest: "#183D32",
  color_cream: "#F3EBDD",
  color_gold: "#C5A46D",
  color_charcoal: "#171717",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  group_name_en: "The Usual Eight",
  group_name_ar: "الثمانية المعتادون",
  site_title_en: "THE USUAL EIGHT",
  site_title_ar: "الثمانية المعتادون",
  site_subtitle_en: "Another year. Same people. New memories.",
  site_subtitle_ar: "سنة جديدة. نفس الأشخاص. ذكريات جديدة.",
  intro_cta_en: "ENTER OUR LITTLE WORLD",
  intro_cta_ar: "ادخل عالمنا الصغير",
  hero_heading_en: "Another year, us again.",
  hero_heading_ar: "سنة جديدة، ونحن معاً من جديد.",
  hero_body_en:
    "Different personalities, different stories, countless ridiculous moments. Somehow, we keep finding ourselves in the same picture.",
  hero_body_ar:
    "شخصيات مختلفة، حكايات متباينة، ولحظات لا تُحصى من الجنون والضحك. لكننا بطريقة ما نجد أنفسنا دائماً في نفس الصورة.",
  hero_badge_en: "Christmas & New Year 2027",
  hero_badge_ar: "عيد الميلاد ورأس السنة ٢٠٢٧",
  lineup_title_en: "WANTED: THE USUAL EIGHT",
  lineup_title_ar: "مطلوبون: الثمانية المعتادون",
  lineup_subtitle_en:
    "8 suspects. Countless incidents. One more year of getting away with it.",
  lineup_subtitle_ar:
    "٨ مشتبه بهم. حوادث لا تُحصى. وسنة أخرى من الإفلات بفعلتنا.",
  memories_title_en: "A YEAR WORTH REMEMBERING",
  memories_title_ar: "عام يستحق أن يُتذكَّر",
  memories_subtitle_en:
    "Some moments deserve more than a place in our camera rolls.",
  memories_subtitle_ar:
    "بعض اللحظات تستحق أكثر من مجرد مكان في ألبوم الصور.",
  messages_title_en: "SEVEN PEOPLE. SEVEN MESSAGES.",
  messages_title_ar: "سبعة أشخاص. سبع رسائل.",
  messages_subtitle_en:
    "Suspects #002–#008 here — and one final sealed letter from #001 waiting below.",
  messages_subtitle_ar:
    "رسائل ٠٠٢–٠٠٨ هنا — ورسالة أخيرة مختومة من #٠٠١ تنتظرك بالأسفل.",
  new_year_title_en: "A NEW CHAPTER BEGINS.",
  new_year_title_ar: "فصلٌ جديد يبدأ الآن.",
  new_year_quote_en:
    "Here's to everything we've been through, everything we've become, and everything that's still waiting for us.",
  new_year_quote_ar:
    "لكل ما مررنا به، ولكل ما أصبحنا عليه، ولكل ما لا يزال ينتظرنا.",
  new_year_greeting_en: "HAPPY NEW YEAR 2027",
  new_year_greeting_ar: "سنة جديدة سعيدة ٢٠٢٧",
  new_year_body_en:
    "May we find ourselves in more pictures, more memories, more ridiculous situations, and more years together.",
  new_year_body_ar:
    "أتمنى أن نجد أنفسنا معاً في صور أكثر، وذكريات أدفأ، ومواقف أطرف، وسنوات أطول.",
  target_new_year_at: "2027-01-01T00:00:00+00:00",
  display_year_label: "2027",
  default_language: "en",
};

const MEMBER_ACCENTS = [
  "#641E2B",
  "#183D32",
  "#8A6A3E",
  "#4B2838",
  "#27403B",
  "#6D422A",
  "#333647",
  "#5A2A27",
];

// Structural slots only — NO hardcoded personal names, photos, or messages.
export const DEFAULT_MEMBERS: GroupMember[] = Array.from(
  { length: 8 },
  (_, index) => {
    const slot = index + 1;
    return {
      id: `slot-${slot}`,
      slot_number: slot,
      name_en: "",
      name_ar: "",
      suspect_number: String(slot).padStart(3, "0"),
      portrait_url: null,
      charge_en: "",
      charge_ar: "",
      show_charge: true,
      height_label: `${162 + slot * 4} cm`,
      pos_x: 50,
      pos_y: 45,
      scale: 1,
      accent_color: MEMBER_ACCENTS[index],
    };
  },
);

export const DEFAULT_GROUP_PHOTO: GroupPhotoConfig = {
  id: 1,
  display_mode: "individual",
  complete_photo_url: null,
  custom_background_url: null,
  enable_lineup_style: true,
  show_suspect_numbers: true,
  show_charges: true,
  show_height_wall: true,
  case_file_label_en: "CASE NO. 2026-2027 // DEPT. OF BAD DECISIONS",
  case_file_label_ar: "ملف رقم ٢٠٢٦-٢٠٢٧ // قسم القرارات السيئة",
};

export const DEFAULT_ALBUMS: MemoryAlbum[] = [
  {
    id: "album-random",
    slug: "random-moments",
    title_en: "Random Moments",
    title_ar: "لحظات عشوائية",
    description_en: "",
    description_ar: "",
    sort_order: 1,
    is_visible: true,
  },
  {
    id: "album-funniest",
    slug: "funniest-memories",
    title_en: "The Funniest Memories",
    title_ar: "أطرف الذكريات",
    description_en: "",
    description_ar: "",
    sort_order: 2,
    is_visible: true,
  },
  {
    id: "album-group",
    slug: "group-pictures",
    title_en: "Group Pictures",
    title_ar: "صور جماعية",
    description_en: "",
    description_ar: "",
    sort_order: 3,
    is_visible: true,
  },
  {
    id: "album-unforgettable",
    slug: "unforgettable-days",
    title_en: "Unforgettable Days",
    title_ar: "أيام لا تُنسى",
    description_en: "",
    description_ar: "",
    sort_order: 4,
    is_visible: true,
  },
  {
    id: "album-unplanned",
    slug: "unplanned-moments",
    title_en: "The Moments Nobody Planned",
    title_ar: "اللحظات التي لم يخطط لها أحد",
    description_en: "",
    description_ar: "",
    sort_order: 5,
    is_visible: true,
  },
];

// 7 group messages for suspects #002–#008; suspect #001's letter is the sealed Final Letter.
export const DEFAULT_MESSAGES: GroupMessage[] = Array.from(
  { length: 7 },
  (_, index) => {
    const slot = index + 1;
    const suspectSlot = slot + 1; // 2..8
    return {
      id: `message-slot-${slot}`,
      member_id: `slot-${suspectSlot}`,
      slot_number: slot,
      author_name_en: "",
      author_name_ar: "",
      title_en: "",
      title_ar: "",
      body_en: "",
      body_ar: "",
      signature_en: "",
      signature_ar: "",
      photo_url: null,
      accent_color: MEMBER_ACCENTS[suspectSlot - 1],
      seal_label: String(suspectSlot).padStart(3, "0"),
      sort_order: slot,
      is_published: false,
    };
  },
);

export const DEFAULT_FINAL_LETTER: FinalLetter = {
  id: 1,
  section_title_en: "ONE LAST THING...",
  section_title_ar: "شيءٌ أخير...",
  intro_en: "And then, there was one more message.",
  intro_ar: "وبعد ذلك، كانت هناك رسالة واحدة أخيرة.",
  title_en: "",
  title_ar: "",
  body_en: "",
  body_ar: "",
  closing_phrase_en: "",
  closing_phrase_ar: "",
  signature_en: "",
  signature_ar: "",
  photo_url: null,
  is_published: false,
};

export const DEFAULT_MUSIC: MusicSettings = {
  id: 1,
  enabled: true,
  autoplay_after_interaction: true,
  default_volume: 0.45,
  sound_effects_enabled: true,
  track_title_en: "Winter Ambient",
  track_title_ar: "أجواء الشتاء",
  main_track_url: null,
  intro_track_url: null,
  finale_track_url: null,
};

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  id: 1,
  ...CLASSIC_PALETTE,
  opening_background_url: null,
  hero_background_url: null,
  new_year_background_url: null,
  enable_snowfall: true,
  enable_film_grain: true,
  enable_fairy_lights: true,
  enable_fireworks: true,
  calm_animations: false,
};

export function createDefaultBundle(configured = false): SiteBundle {
  return {
    configured,
    settings: DEFAULT_SITE_SETTINGS,
    members: DEFAULT_MEMBERS,
    groupPhoto: DEFAULT_GROUP_PHOTO,
    albums: DEFAULT_ALBUMS,
    photos: [],
    messages: DEFAULT_MESSAGES,
    finalLetter: DEFAULT_FINAL_LETTER,
    music: DEFAULT_MUSIC,
    appearance: DEFAULT_APPEARANCE,
  };
}
