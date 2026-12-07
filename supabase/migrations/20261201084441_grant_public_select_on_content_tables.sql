-- Grant read-only Data API access for public content tables
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON TABLE
  public.site_profile,
  public.facilities,
  public.ticket_prices,
  public.operating_hours,
  public.social_links,
  public.gallery
TO anon, authenticated;

-- Harden least privilege: anon and authenticated should not have TRUNCATE
REVOKE TRUNCATE ON TABLE
  public.site_profile,
  public.facilities,
  public.ticket_prices,
  public.operating_hours,
  public.social_links,
  public.gallery
FROM anon, authenticated;

-- Ensure RLS remains enabled on all public tables
ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operating_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
