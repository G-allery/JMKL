# The Usual Eight — Christmas & New Year 2027

A private, mobile-first, bilingual (English LTR / Arabic RTL) digital time capsule built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Features
- **Cinematic Opening Experience** — Winter snowfall, warm ambient glow, skip option, and optional music trigger.
- **Our Little World Hero** — Vintage scrapbook centerpiece with group photograph frame and smooth navigation.
- **Wanted: The Usual Eight (Lineup)** — Supports **3 modes**: complete group photo, 8 individual portraits with per-member X/Y/Zoom framing, or custom background composite, with toggleable height wall, suspect numbers, and funny charges.
- **Memory Room** — Responsive Polaroid/scrapbook masonry gallery with editable albums, full-screen lightbox viewer, and RTL-aware mobile swipe navigation.
- **Eight People. Eight Messages.** — Eight equal-importance wax-sealed envelopes (admin-only writes, no public submission form), preserving original English and Arabic writing separately without auto-translation.
- **One Last Thing... (Final Letter)** — Separate darker velvet-and-gold closing chapter with distinct reveal animation.
- **New Year 2027 Experience** — Live countdown that seamlessly transforms into an ongoing time capsule after midnight, with subtle golden fireworks.
- **Music & Sound** — Background track uploads (intro/main/finale), smooth fade ramping, persistent volume/mute controls, and optional Web Audio wax-seal & paper sound effects.
- **Protected Admin Studio (`/admin`)** — Full CRUD for settings, 8 members, group photo & framing, memory albums/photos, 8 messages, final letter, audio, and appearance.

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a Supabase project & run the schema**
   - Open your Supabase Dashboard → **SQL Editor**.
   - Paste and execute [`supabase/schema.sql`](./supabase/schema.sql).
   - This creates all tables, Row-Level Security (RLS) policies, structural default rows (zero fake personal names/photos/messages), and the `media` storage bucket.

3. **Configure environment variables**
   - Copy `.env.example` to `.env.local`:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
     ```

4. **Create your administrator account**
   - In Supabase Dashboard → **Authentication → Users**, add your email & password.
   - Copy the user's UUID and run in SQL Editor:
     ```sql
     insert into public.admin_users (user_id, email)
     values ('YOUR_AUTH_USER_UUID', 'you@example.com');
     ```

5. **Run locally**
   ```bash
   npm run dev
   ```
   - Public site: `http://localhost:3000`
   - Admin studio: `http://localhost:3000/admin`

> Note: Without `.env.local`, the public site still renders gracefully with tasteful temporary empty states, while `/admin/login` displays this setup guide and refuses unauthenticated access.
