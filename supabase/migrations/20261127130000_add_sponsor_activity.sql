alter table public.event_sponsors
  add column if not exists activity text check (char_length(activity) <= 180);

grant update (activity) on public.event_sponsors to service_role;
c