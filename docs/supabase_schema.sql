-- ============================================================
-- TeleBooker - Supabase Schema
-- Run this in your Supabase SQL Editor (once)
-- ============================================================

-- 1. USERS TABLE
create table if not exists users (
  id          uuid primary key default gen_random_uuid(),
  telegram_id text unique not null,
  username    text default '',
  first_name  text default '',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- 2. BOOKINGS TABLE
create table if not exists bookings (
  id            uuid primary key default gen_random_uuid(),
  telegram_id   text not null,
  customer_name text default '',
  service       text not null,
  booking_date  text not null,   -- stored as YYYY-MM-DD string
  booking_time  text not null,   -- stored as HH:MM string
  status        text default 'pending'
                  check (status in ('pending','confirmed','completed','cancelled')),
  created_at    timestamptz default now()
);

-- 3. ORDERS TABLE
create table if not exists orders (
  id            uuid primary key default gen_random_uuid(),
  telegram_id   text not null,
  customer_name text default '',
  item          text not null,
  notes         text default '',
  status        text default 'received'
                  check (status in ('received','processing','ready','delivered','cancelled')),
  created_at    timestamptz default now()
);

-- ── INDEXES for fast lookups ──────────────────────────────────
create index if not exists idx_bookings_telegram on bookings(telegram_id);
create index if not exists idx_orders_telegram   on orders(telegram_id);
create index if not exists idx_bookings_status   on bookings(status);

-- ── ROW LEVEL SECURITY (RLS) ─────────────────────────────────
-- Enable RLS but allow service_role (backend) full access.
-- Anon key = read-only (safe for dashboard if you add auth later).
alter table users    enable row level security;
alter table bookings enable row level security;
alter table orders   enable row level security;

-- Allow service role full access (your backend uses this)
create policy "service_role_all_users"    on users    for all using (true);
create policy "service_role_all_bookings" on bookings for all using (true);
create policy "service_role_all_orders"   on orders   for all using (true);

-- ── SAMPLE DATA (optional, for testing) ──────────────────────
-- insert into users (telegram_id, username, first_name)
-- values ('123456789', 'testuser', 'Test');

-- insert into bookings (telegram_id, customer_name, service, booking_date, booking_time, status)
-- values ('123456789', 'Test User', 'Haircut', '2025-04-20', '10:00', 'pending');
