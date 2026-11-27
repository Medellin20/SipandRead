/*
# Create the Sip & Read protected library

1. New Tables
- `event_books` stores the two digital book entries shown to invited participants.
- `id` is the stable UUID primary key.
- `title` is the book title displayed in the library.
- `author` is the author name displayed with the title.
- `description` is the short editorial introduction.
- `cover_label` is the compact text shown on the generated cover artwork.
- `cover_color` is the accent color used by the visual cover treatment.
- `reader_url` is an optional private reader or file URL, left empty until the licensed files are supplied.
- `is_published` controls whether the entry is returned to the participant space.
- `created_at` records when the entry was created.

2. Security
- Row Level Security is enabled on `event_books`.
- The public `anon` and signed-in `authenticated` roles receive no rows or write access because the application reads this table only through its server-side service role after code validation.
- The server-side `service_role` receives SELECT access only.
- Four explicit CRUD policies are created for both public roles so the table remains deny-by-default through the Data API.

3. Important Notes
- The seeded entries are editorial placeholders for the two books described in the brief. Licensed files can be attached later by updating `reader_url`.
- The migration is idempotent and safe to replay.
*/

CREATE TABLE IF NOT EXISTS public.event_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL UNIQUE,
  author text NOT NULL,
  description text NOT NULL,
  cover_label text NOT NULL,
  cover_color text NOT NULL DEFAULT '#C9A56A',
  reader_url text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_books ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.event_books TO service_role;

DROP POLICY IF EXISTS "Public library select denied" ON public.event_books;
CREATE POLICY "Public library select denied"
ON public.event_books FOR SELECT
TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "Public library insert denied" ON public.event_books;
CREATE POLICY "Public library insert denied"
ON public.event_books FOR INSERT
TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "Public library update denied" ON public.event_books;
CREATE POLICY "Public library update denied"
ON public.event_books FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Public library delete denied" ON public.event_books;
CREATE POLICY "Public library delete denied"
ON public.event_books FOR DELETE
TO anon, authenticated
USING (false);

INSERT INTO public.event_books (title, author, description, cover_label, cover_color, reader_url, is_published)
VALUES
  (
    'My Bloody Princes',
    'Anna Triss · Hellstone Academy',
    'Le roman au cœur de la Saison 2. Une académie, des alliances dangereuses et une lecture qui se partage chapitre après chapitre.',
    'MY BLOODY\nPRINCES',
    '#A83F4B',
    NULL,
    true
  ),
  (
    'Le Chapitre Secret',
    'Sip & Read · Édition Saison 2',
    'Un carnet de lecture exclusif pour prolonger l’expérience : indices, pages choisies et détails à garder entre initiés.',
    'LE CHAPITRE\nSECRET',
    '#C9A56A',
    NULL,
    true
  )
ON CONFLICT (title) DO UPDATE SET
  author = EXCLUDED.author,
  description = EXCLUDED.description,
  cover_label = EXCLUDED.cover_label,
  cover_color = EXCLUDED.cover_color,
  is_published = EXCLUDED.is_published;