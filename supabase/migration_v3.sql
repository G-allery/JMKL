-- Optional one-time update for existing Supabase databases:
update public.site_settings
set
  hero_badge_en = 'New Year 2027',
  hero_badge_ar = 'رأس السنة ٢٠٢٧',
  updated_at = now()
where id = 1
  and hero_badge_en = 'Christmas & New Year 2027';
