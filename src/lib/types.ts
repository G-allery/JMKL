export type Locale = "en" | "ar";

export type LineupDisplayMode = "complete" | "individual" | "custom_composite";

export type PhotoOrientation = "landscape" | "portrait" | "square";

export interface SiteSettings {
  id: number;
  group_name_en: string;
  group_name_ar: string;
  site_title_en: string;
  site_title_ar: string;
  site_subtitle_en: string;
  site_subtitle_ar: string;
  intro_cta_en: string;
  intro_cta_ar: string;
  hero_heading_en: string;
  hero_heading_ar: string;
  hero_body_en: string;
  hero_body_ar: string;
  hero_badge_en: string;
  hero_badge_ar: string;
  lineup_title_en: string;
  lineup_title_ar: string;
  lineup_subtitle_en: string;
  lineup_subtitle_ar: string;
  memories_title_en: string;
  memories_title_ar: string;
  memories_subtitle_en: string;
  memories_subtitle_ar: string;
  messages_title_en: string;
  messages_title_ar: string;
  messages_subtitle_en: string;
  messages_subtitle_ar: string;
  new_year_title_en: string;
  new_year_title_ar: string;
  new_year_quote_en: string;
  new_year_quote_ar: string;
  new_year_greeting_en: string;
  new_year_greeting_ar: string;
  new_year_body_en: string;
  new_year_body_ar: string;
  target_new_year_at: string;
  display_year_label: string;
  default_language: Locale;
}

export interface GroupMember {
  id: string;
  slot_number: number;
  name_en: string;
  name_ar: string;
  suspect_number: string;
  portrait_url: string | null;
  charge_en: string;
  charge_ar: string;
  show_charge: boolean;
  height_label: string;
  pos_x: number;
  pos_y: number;
  scale: number;
  accent_color: string;
}

export interface GroupPhotoConfig {
  id: number;
  display_mode: LineupDisplayMode;
  complete_photo_url: string | null;
  custom_background_url: string | null;
  enable_lineup_style: boolean;
  show_suspect_numbers: boolean;
  show_charges: boolean;
  show_height_wall: boolean;
  case_file_label_en: string;
  case_file_label_ar: string;
}

export interface MemoryAlbum {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  sort_order: number;
  is_visible: boolean;
}

export interface MemoryPhoto {
  id: string;
  album_id: string | null;
  image_url: string;
  caption_en: string;
  caption_ar: string;
  description_en: string;
  description_ar: string;
  taken_date: string | null;
  orientation: PhotoOrientation;
  sort_order: number;
  is_published: boolean;
}

export interface GroupMessage {
  id: string;
  member_id: string | null;
  slot_number: number;
  author_name_en: string;
  author_name_ar: string;
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
  signature_en: string;
  signature_ar: string;
  photo_url: string | null;
  accent_color: string;
  seal_label: string;
  sort_order: number;
  is_published: boolean;
}

export interface FinalLetter {
  id: number;
  section_title_en: string;
  section_title_ar: string;
  intro_en: string;
  intro_ar: string;
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
  closing_phrase_en: string;
  closing_phrase_ar: string;
  signature_en: string;
  signature_ar: string;
  photo_url: string | null;
  is_published: boolean;
}

export interface MusicSettings {
  id: number;
  enabled: boolean;
  autoplay_after_interaction: boolean;
  default_volume: number;
  sound_effects_enabled: boolean;
  track_title_en: string;
  track_title_ar: string;
  main_track_url: string | null;
  intro_track_url: string | null;
  finale_track_url: string | null;
}

export interface AppearanceSettings {
  id: number;
  color_burgundy: string;
  color_forest: string;
  color_cream: string;
  color_gold: string;
  color_charcoal: string;
  opening_background_url: string | null;
  hero_background_url: string | null;
  new_year_background_url: string | null;
  enable_snowfall: boolean;
  enable_film_grain: boolean;
  enable_fairy_lights: boolean;
  enable_fireworks: boolean;
  calm_animations: boolean;
}

export interface SiteBundle {
  configured: boolean;
  settings: SiteSettings;
  members: GroupMember[];
  groupPhoto: GroupPhotoConfig;
  albums: MemoryAlbum[];
  photos: MemoryPhoto[];
  messages: GroupMessage[];
  finalLetter: FinalLetter;
  music: MusicSettings;
  appearance: AppearanceSettings;
}
