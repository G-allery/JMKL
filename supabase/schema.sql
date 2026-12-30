-- ============================================================================
-- THE USUAL EIGHT — CHRISTMAS & NEW YEAR 2027
-- Complete Supabase PostgreSQL Schema, RLS Policies & Storage Buckets
-- Run this script once in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ADMIN USERS (Authoritative list of administrator UUIDs from auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function: checks whether the current JWT user is an authorized admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can read admin_users" on public.admin_users;
create policy "Admins can read admin_users"
  on public.admin_users for select
  using (auth.uid() = user_id or public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. SITE SETTINGS (Single row, id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key check (id = 1) default 1,
  group_name_en text not null default 'The Usual Eight',
  group_name_ar text not null default 'الثمانية المعتادون',
  site_title_en text not null default 'THE USUAL EIGHT',
  site_title_ar text not null default 'الثمانية المعتادون',
  site_subtitle_en text not null default 'Another year. Same people. New memories.',
  site_subtitle_ar text not null default 'سنة جديدة. نفس الأشخاص. ذكريات جديدة.',
  intro_cta_en text not null default 'ENTER OUR LITTLE WORLD',
  intro_cta_ar text not null default 'ادخل عالمنا الصغير',
  hero_heading_en text not null default 'Another year, us again.',
  hero_heading_ar text not null default 'سنة جديدة، ونحن معاً من جديد.',
  hero_body_en text not null default 'Different personalities, different stories, countless ridiculous moments. Somehow, we keep finding ourselves in the same picture.',
  hero_body_ar text not null default 'شخصيات مختلفة، حكايات متباينة، ولحظات لا تُحصى من الجنون والضحك. لكننا بطريقة ما نجد أنفسنا دائماً في نفس الصورة.',
  hero_badge_en text not null default 'Christmas & New Year 2027',
  hero_badge_ar text not null default 'عيد الميلاد ورأس السنة ٢٠٢٧',
  lineup_title_en text not null default 'WANTED: THE USUAL EIGHT',
  lineup_title_ar text not null default 'مطلوبون: الثمانية المعتادون',
  lineup_subtitle_en text not null default '8 suspects. Countless incidents. One more year of getting away with it.',
  lineup_subtitle_ar text not null default '٨ مشتبه بهم. حوادث لا تُحصى. وسنة أخرى من الإفلات بفعلتنا.',
  memories_title_en text not null default 'A YEAR WORTH REMEMBERING',
  memories_title_ar text not null default 'عام يستحق أن يُتذكَّر',
  memories_subtitle_en text not null default 'Some moments deserve more than a place in our camera rolls.',
  memories_subtitle_ar text not null default 'بعض اللحظات تستحق أكثر من مجرد مكان في ألبوم الصور.',
  messages_title_en text not null default 'SEVEN PEOPLE. SEVEN MESSAGES.',
  messages_title_ar text not null default 'سبعة أشخاص. سبع رسائل.',
  messages_subtitle_en text not null default 'Suspects #002–#008 here — and one final sealed letter from #001 waiting below.',
  messages_subtitle_ar text not null default 'رسائل ٠٠٢–٠٠٨ هنا — ورسالة أخيرة مختومة من #٠٠١ تنتظرك بالأسفل.',
  new_year_title_en text not null default 'A NEW CHAPTER BEGINS.',
  new_year_title_ar text not null default 'فصلٌ جديد يبدأ الآن.',
  new_year_quote_en text not null default 'Here''s to everything we''ve been through, everything we''ve become, and everything that''s still waiting for us.',
  new_year_quote_ar text not null default 'لكل ما مررنا به، ولكل ما أصبحنا عليه، ولكل ما لا يزال ينتظرنا.',
  new_year_greeting_en text not null default 'HAPPY NEW YEAR 2027',
  new_year_greeting_ar text not null default 'سنة جديدة سعيدة ٢٠٢٧',
  new_year_body_en text not null default 'May we find ourselves in more pictures, more memories, more ridiculous situations, and more years together.',
  new_year_body_ar text not null default 'أتمنى أن نجد أنفسنا معاً في صور أكثر، وذكريات أدفأ، ومواقف أطرف، وسنوات أطول.',
  target_new_year_at timestamptz not null default '2027-01-01T00:00:00+00:00',
  display_year_label text not null default '2027',
  default_language text not null check (default_language in ('en', 'ar')) default 'en',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings" on public.site_settings for select using (true);
drop policy if exists "Admin write site_settings" on public.site_settings;
create policy "Admin write site_settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. GROUP MEMBERS (Exactly 8 slots: slot_number 1..8)
-- ----------------------------------------------------------------------------
create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  slot_number integer not null unique check (slot_number between 1 and 8),
  name_en text not null default '',
  name_ar text not null default '',
  suspect_number text not null default '001',
  portrait_url text,
  charge_en text not null default '',
  charge_ar text not null default '',
  show_charge boolean not null default true,
  height_label text not null default '175 cm',
  pos_x numeric not null default 50,
  pos_y numeric not null default 50,
  scale numeric not null default 1,
  accent_color text not null default '#641E2B',
  updated_at timestamptz not null default now()
);

alter table public.group_members enable row level security;

drop policy if exists "Public read group_members" on public.group_members;
create policy "Public read group_members" on public.group_members for select using (true);
drop policy if exists "Admin write group_members" on public.group_members;
create policy "Admin write group_members" on public.group_members for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. GROUP PHOTO CONFIG (Single row, id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.group_photo_config (
  id integer primary key check (id = 1) default 1,
  display_mode text not null check (display_mode in ('complete', 'individual', 'custom_composite')) default 'individual',
  complete_photo_url text,
  custom_background_url text,
  enable_lineup_style boolean not null default true,
  show_suspect_numbers boolean not null default true,
  show_charges boolean not null default true,
  show_height_wall boolean not null default true,
  case_file_label_en text not null default 'CASE NO. 2026-2027 // DEPT. OF BAD DECISIONS',
  case_file_label_ar text not null default 'ملف رقم ٢٠٢٦-٢٠٢٧ // قسم القرارات السيئة',
  updated_at timestamptz not null default now()
);

alter table public.group_photo_config enable row level security;

drop policy if exists "Public read group_photo_config" on public.group_photo_config;
create policy "Public read group_photo_config" on public.group_photo_config for select using (true);
drop policy if exists "Admin write group_photo_config" on public.group_photo_config;
create policy "Admin write group_photo_config" on public.group_photo_config for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. MEMORY ALBUMS & PHOTOGRAPHS
-- ----------------------------------------------------------------------------
create table if not exists public.memory_albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_en text not null,
  title_ar text not null,
  description_en text not null default '',
  description_ar text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.memory_albums enable row level security;

drop policy if exists "Public read visible memory_albums" on public.memory_albums;
create policy "Public read visible memory_albums" on public.memory_albums for select using (is_visible = true or public.is_admin());
drop policy if exists "Admin write memory_albums" on public.memory_albums;
create policy "Admin write memory_albums" on public.memory_albums for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.memory_photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.memory_albums(id) on delete set null,
  image_url text not null,
  caption_en text not null default '',
  caption_ar text not null default '',
  description_en text not null default '',
  description_ar text not null default '',
  taken_date date,
  orientation text not null check (orientation in ('landscape', 'portrait', 'square')) default 'landscape',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.memory_photos enable row level security;

drop policy if exists "Public read published memory_photos" on public.memory_photos;
create policy "Public read published memory_photos" on public.memory_photos for select using (is_published = true or public.is_admin());
drop policy if exists "Admin write memory_photos" on public.memory_photos;
create policy "Admin write memory_photos" on public.memory_photos for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. GROUP MESSAGES (7 personal messages; Final Letter is the 8th sealed one)
-- ----------------------------------------------------------------------------
create table if not exists public.group_messages (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.group_members(id) on delete set null,
  slot_number integer not null unique check (slot_number between 1 and 7),
  author_name_en text not null default '',
  author_name_ar text not null default '',
  title_en text not null default '',
  title_ar text not null default '',
  body_en text not null default '',
  body_ar text not null default '',
  signature_en text not null default '',
  signature_ar text not null default '',
  photo_url text,
  accent_color text not null default '#641E2B',
  seal_label text not null default '01',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.group_messages enable row level security;

drop policy if exists "Public read published group_messages" on public.group_messages;
create policy "Public read published group_messages" on public.group_messages for select using (is_published = true or public.is_admin());
drop policy if exists "Admin write group_messages" on public.group_messages;
create policy "Admin write group_messages" on public.group_messages for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. FINAL LETTER (Completely separate closing chapter, id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.final_letter (
  id integer primary key check (id = 1) default 1,
  section_title_en text not null default 'ONE LAST THING...',
  section_title_ar text not null default 'شيءٌ أخير...',
  intro_en text not null default 'And then, there was one more message.',
  intro_ar text not null default 'وبعد ذلك، كانت هناك رسالة واحدة أخيرة.',
  title_en text not null default '',
  title_ar text not null default '',
  body_en text not null default '',
  body_ar text not null default '',
  closing_phrase_en text not null default '',
  closing_phrase_ar text not null default '',
  signature_en text not null default '',
  signature_ar text not null default '',
  photo_url text,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.final_letter enable row level security;

drop policy if exists "Public read published final_letter" on public.final_letter;
create policy "Public read published final_letter" on public.final_letter for select using (is_published = true or public.is_admin());
drop policy if exists "Admin write final_letter" on public.final_letter;
create policy "Admin write final_letter" on public.final_letter for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. MUSIC SETTINGS (Single row, id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.music_settings (
  id integer primary key check (id = 1) default 1,
  enabled boolean not null default true,
  autoplay_after_interaction boolean not null default true,
  default_volume numeric not null check (default_volume between 0 and 1) default 0.45,
  sound_effects_enabled boolean not null default true,
  track_title_en text not null default 'Winter Ambient',
  track_title_ar text not null default 'أجواء الشتاء',
  main_track_url text,
  intro_track_url text,
  finale_track_url text,
  updated_at timestamptz not null default now()
);

alter table public.music_settings enable row level security;

drop policy if exists "Public read music_settings" on public.music_settings;
create policy "Public read music_settings" on public.music_settings for select using (true);
drop policy if exists "Admin write music_settings" on public.music_settings;
create policy "Admin write music_settings" on public.music_settings for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. APPEARANCE SETTINGS (Single row, id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.appearance_settings (
  id integer primary key check (id = 1) default 1,
  color_burgundy text not null default '#641E2B',
  color_forest text not null default '#183D32',
  color_cream text not null default '#F3EBDD',
  color_gold text not null default '#C5A46D',
  color_charcoal text not null default '#171717',
  opening_background_url text,
  hero_background_url text,
  new_year_background_url text,
  enable_snowfall boolean not null default true,
  enable_film_grain boolean not null default true,
  enable_fairy_lights boolean not null default true,
  enable_fireworks boolean not null default true,
  calm_animations boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.appearance_settings enable row level security;

drop policy if exists "Public read appearance_settings" on public.appearance_settings;
create policy "Public read appearance_settings" on public.appearance_settings for select using (true);
drop policy if exists "Admin write appearance_settings" on public.appearance_settings;
create policy "Admin write appearance_settings" on public.appearance_settings for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. SEED DEFAULT STRUCTURAL ROWS (NO fake personal names/photos/messages!)
-- ----------------------------------------------------------------------------
insert into public.site_settings (id) values (1) on conflict (id) do nothing;
insert into public.group_photo_config (id) values (1) on conflict (id) do nothing;
insert into public.final_letter (id) values (1) on conflict (id) do nothing;
insert into public.music_settings (id) values (1) on conflict (id) do nothing;
insert into public.appearance_settings (id) values (1) on conflict (id) do nothing;

insert into public.group_members (slot_number, suspect_number, accent_color) values
  (1, '001', '#641E2B'),
  (2, '002', '#183D32'),
  (3, '003', '#8A6A3E'),
  (4, '004', '#4B2838'),
  (5, '005', '#27403B'),
  (6, '006', '#6D422A'),
  (7, '007', '#333647'),
  (8, '008', '#5A2A27')
on conflict (slot_number) do nothing;

insert into public.group_messages (slot_number, sort_order, seal_label, accent_color, is_published) values
  (1, 1, '002', '#183D32', false),
  (2, 2, '003', '#8A6A3E', false),
  (3, 3, '004', '#4B2838', false),
  (4, 4, '005', '#27403B', false),
  (5, 5, '006', '#6D422A', false),
  (6, 6, '007', '#333647', false),
  (7, 7, '008', '#5A2A27', false)
on conflict (slot_number) do nothing;

insert into public.memory_albums (slug, title_en, title_ar, sort_order) values
  ('random-moments', 'Random Moments', 'لحظات عشوائية', 1),
  ('funniest-memories', 'The Funniest Memories', 'أطرف الذكريات', 2),
  ('group-pictures', 'Group Pictures', 'صور جماعية', 3),
  ('unforgettable-days', 'Unforgettable Days', 'أيام لا تُنسى', 4),
  ('unplanned-moments', 'The Moments Nobody Planned', 'اللحظات التي لم يخطط لها أحد', 5)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 11. STORAGE BUCKETS & ACCESS POLICIES
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/x-m4a'])
on conflict (id) do nothing;

drop policy if exists "Public read media bucket" on storage.objects;
create policy "Public read media bucket"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Admin upload media bucket" on storage.objects;
create policy "Admin upload media bucket"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admin update media bucket" on storage.objects;
create policy "Admin update media bucket"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admin delete media bucket" on storage.objects;
create policy "Admin delete media bucket"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());
