-- LokaLampung v2 — Skema Supabase (PostgreSQL) untuk antrean kontribusi publik.
--
-- Cara pakai:
--   1. Buat proyek di https://supabase.com (region terdekat, mis. Singapore).
--   2. Buka SQL Editor di dashboard Supabase, tempel seluruh berkas ini, lalu Run.
--   3. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di environment server
--      (Vercel Project Settings > Environment Variables, atau .env.local saat lokal).
--
-- Keamanan:
--   * Row Level Security (RLS) AKTIF dan TIDAK ada policy untuk anon/authenticated,
--     sehingga kunci anon/publik tidak bisa membaca maupun menulis tabel ini.
--   * Satu-satunya jalur akses adalah service role dari server Next.js
--     (route /api/contributions). Service role melewati RLS, jadi kuncinya
--     WAJIB hanya di server: jangan pernah memakai awalan NEXT_PUBLIC_ dan
--     jangan menaruhnya di kode frontend.
--   * Pengunjung publik tetap tanpa login: mereka hanya mengirim formulir ke
--     /api/contributions; server yang menulis ke tabel ini sebagai pending_review.

create extension if not exists pgcrypto;

create table if not exists public.culture_contributions (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null default 'Anonim'
    check (char_length(sender_name) between 1 and 100),
  culture_name text not null
    check (char_length(culture_name) between 3 and 140),
  category text not null
    check (char_length(category) between 2 and 80),
  region_id text not null
    check (char_length(region_id) between 2 and 60),
  description text not null
    check (char_length(description) between 20 and 3000),
  source_reference text not null
    check (char_length(source_reference) between 5 and 500),
  -- Metadata lampiran opsional dari formulir (berkasnya sendiri tidak diunggah).
  attachment_name text
    check (attachment_name is null or char_length(attachment_name) <= 180),
  attachment_size_bytes bigint
    check (attachment_size_bytes is null
           or attachment_size_bytes between 0 and 2097152),
  status text not null default 'pending_review'
    check (status in ('pending_review', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  -- Diisi server saat moderator menyetujui/menolak kiriman.
  reviewed_at timestamptz
);

comment on table public.culture_contributions is
  'Antrean moderasi kontribusi budaya LokaLampung. Akses hanya via service role di server Next.js.';

-- Antrean moderasi selalu dibaca per status, terbaru lebih dulu.
create index if not exists culture_contributions_status_created_idx
  on public.culture_contributions (status, created_at desc);

alter table public.culture_contributions enable row level security;

-- Sengaja TIDAK membuat policy apa pun untuk anon/authenticated:
-- dengan RLS aktif dan tanpa policy, kedua role itu ditolak sepenuhnya.
-- Cabut juga hak tabel bawaan agar tidak ada jalur akses publik yang tersisa.
revoke all on table public.culture_contributions from anon, authenticated;

-- Service role melewati RLS, tetapi tetap butuh hak tabel eksplisit
-- (proyek Supabase baru tidak selalu memberikannya otomatis untuk tabel
-- yang dibuat lewat SQL Editor).
grant select, insert, update on table public.culture_contributions to service_role;
