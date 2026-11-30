CREATE TABLE IF NOT EXISTS public.store_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_uz text NOT NULL,
  title_ru text NOT NULL,
  title_en text NOT NULL,
  meta_description text NOT NULL DEFAULT '',
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  draft_sections jsonb,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.store_pages TO anon, authenticated;
GRANT ALL ON public.store_pages TO service_role;

ALTER TABLE public.store_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published store pages are publicly readable"
  ON public.store_pages
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE TABLE IF NOT EXISTS public.store_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  folder text NOT NULL DEFAULT 'general',
  storage_path text NOT NULL UNIQUE,
  url text NOT NULL,
  mime_type text NOT NULL DEFAULT 'image/jpeg',
  size_bytes integer NOT NULL DEFAULT 0,
  alt_text text NOT NULL DEFAULT '',
  uploaded_by_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.store_media TO anon, authenticated;
GRANT ALL ON public.store_media TO service_role;

ALTER TABLE public.store_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Store media metadata is publicly readable"
  ON public.store_media
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS public.section_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  section_type text NOT NULL,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.section_templates TO service_role;

ALTER TABLE public.section_templates ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS store_pages_slug_idx ON public.store_pages (slug);
CREATE INDEX IF NOT EXISTS store_media_folder_idx ON public.store_media (folder);
