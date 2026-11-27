/*
# Lock the Sip & Read library to the server

1. Security Changes
- Removes all Data API table privileges from `PUBLIC`, `anon`, and `authenticated` on `event_books`.
- Keeps SELECT available to `service_role`, which is used only by the server route after the invitation code is validated.
- Preserves the existing deny-by-default CRUD policies for public roles.

2. Important Notes
- This prevents a direct browser request from reaching the protected book rows, even if a caller bypasses the website interface.
- The participant flow continues through the server-side access check and does not require a public Supabase key.
*/

REVOKE ALL ON TABLE public.event_books FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.event_books TO service_role;