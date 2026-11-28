alter table public.event_sponsors
  add column display_order integer check (display_order between 1 and 9999);

grant update (display_order) on public.event_sponsors to service_role;
