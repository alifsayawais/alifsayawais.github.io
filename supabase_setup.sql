-- Run this once in your Supabase project: SQL Editor → New query → Run.
create table if not exists public.residence_permit_entries (
  id bigint generated always as identity primary key,
  application_date date not null,
  appointment_date date,
  card_received_date date,
  created_at timestamptz not null default now(),
  constraint valid_appointment_date check (appointment_date is null or appointment_date >= application_date),
  constraint valid_card_date check (card_received_date is null or card_received_date >= application_date),
  constraint valid_card_after_appointment check (card_received_date is null or appointment_date is null or card_received_date >= appointment_date)
);

alter table public.residence_permit_entries enable row level security;

-- Anyone can read aggregate community entries and submit date-only records.
-- No update or delete policy is created, so public users cannot edit or remove entries.
drop policy if exists "Anyone can read residence permit entries" on public.residence_permit_entries;
create policy "Anyone can read residence permit entries"
  on public.residence_permit_entries for select
  to anon, authenticated using (true);

drop policy if exists "Anyone can submit residence permit entries" on public.residence_permit_entries;
create policy "Anyone can submit residence permit entries"
  on public.residence_permit_entries for insert
  to anon, authenticated with check (true);

grant select, insert on public.residence_permit_entries to anon, authenticated;
grant usage, select on sequence public.residence_permit_entries_id_seq to anon, authenticated;
