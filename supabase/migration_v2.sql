-- ============================================================================
-- Migration v2: Switch group_messages from 8 slots to 7 (Final Letter is #8)
-- Run this only if you already executed the original schema.sql earlier.
-- ============================================================================

delete from public.group_messages where slot_number = 8;

alter table public.group_messages
  drop constraint if exists group_messages_slot_number_check;

alter table public.group_messages
  add constraint group_messages_slot_number_check check (slot_number between 1 and 7);

update public.site_settings
set
  messages_title_en = 'SEVEN PEOPLE. SEVEN MESSAGES.',
  messages_title_ar = 'سبعة أشخاص. سبع رسائل.',
  messages_subtitle_en = 'Seven perspectives here — and one final sealed letter waiting as the eighth.',
  messages_subtitle_ar = 'سبع رسائل هنا — ورسالة ثامنة مختومة تنتظرك بالأسفل.',
  updated_at = now()
where id = 1
  and messages_title_en = 'EIGHT PEOPLE. EIGHT MESSAGES.';
