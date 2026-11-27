create table if not exists public.event_sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  logo_path text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.event_contacts (
  id boolean primary key default true check (id),
  email text,
  phone text,
  whatsapp text,
  address text,
  instagram text
);

create table if not exists public.event_feedback (
  id uuid primary key default gen_random_uuid(),
  name text,
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.event_sponsors enable row level security;
alter table public.event_contacts enable row level security;
alter table public.event_feedback enable row level security;

revoke all on public.event_sponsors, public.event_contacts, public.event_feedback from public, anon, authenticated;
grant select, insert on public.event_sponsors, public.event_feedback to service_role;
grant select, insert, update on public.event_contacts to service_role;
grant insert on public.event_books to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('event-sponsor-logos', 'event-sponsor-logos', true, 2097152, array['image/png', 'image/jpeg', 'image/webp']),
  ('event-books', 'event-books', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = excluded.public;
