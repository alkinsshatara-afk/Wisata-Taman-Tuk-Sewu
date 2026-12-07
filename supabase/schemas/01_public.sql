-- Declarative schema for Taman Tuk Sewu (public schema)
-- Edit this file when changing tables/columns/policies for new features,
-- then generate a migration via: npm run db:diff <migration_name>

CREATE TABLE IF NOT EXISTS public.site_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text,
  description text,
  history text,
  address text,
  whatsapp text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  image_url text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.ticket_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  price numeric(12, 2) NOT NULL,
  description text,
  is_active boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.operating_hours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  open_time time without time zone,
  close_time time without time zone,
  is_open boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  username text,
  url text NOT NULL
);

CREATE TABLE IF NOT EXISTS public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  image_url text NOT NULL,
  description text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security on all exposed public tables
ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operating_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- Public read-only RLS policies
CREATE POLICY "Public can read site profile"
  ON public.site_profile FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can read facilities"
  ON public.facilities FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can read ticket prices"
  ON public.ticket_prices FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can read operating hours"
  ON public.operating_hours FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can read social links"
  ON public.social_links FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can read gallery"
  ON public.gallery FOR SELECT TO anon, authenticated USING (true);

-- Explicit Data API read-only grants
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE
  public.site_profile,
  public.facilities,
  public.ticket_prices,
  public.operating_hours,
  public.social_links,
  public.gallery
TO anon, authenticated;
