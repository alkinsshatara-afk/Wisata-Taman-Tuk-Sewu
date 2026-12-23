-- ============================================================================
-- Migration Proposal: Full CMS Roles, Granular Staff Permissions,
-- Content Table RLS Policies, Activity Logs & Media Storage Bucket
-- Scope: Khusus Taman Tuk Sewu (prefix tuksewu_ / tuk_sewu_private)
-- CATATAN: File ini siap direview & disetujui sebelum dijalankan ke produksi.
-- ============================================================================

-- 1. Tabel izin granular per modul untuk akun Staff
CREATE TABLE IF NOT EXISTS public.tuksewu_staff_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL REFERENCES public.tuksewu_admin_users(id) ON DELETE CASCADE,
  module text NOT NULL CHECK (
    module IN ('profile', 'facilities', 'gallery', 'ticket_prices', 'operating_hours', 'social_links')
  ),
  can_view boolean NOT NULL DEFAULT false,
  can_create boolean NOT NULL DEFAULT false,
  can_update boolean NOT NULL DEFAULT false,
  can_delete boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (admin_user_id, module)
);

ALTER TABLE public.tuksewu_staff_permissions OWNER TO postgres;
ALTER TABLE public.tuksewu_staff_permissions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.tuksewu_staff_permissions FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.tuksewu_staff_permissions FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tuksewu_staff_permissions TO authenticated;

DROP TRIGGER IF EXISTS trg_tuksewu_staff_permissions_updated_at ON public.tuksewu_staff_permissions;
CREATE TRIGGER trg_tuksewu_staff_permissions_updated_at
  BEFORE UPDATE ON public.tuksewu_staff_permissions
  FOR EACH ROW
  EXECUTE FUNCTION tuk_sewu_private.tuksewu_set_updated_at();

-- 2. Tabel log aktivitas administrasi CMS (tanpa data sensitif)
CREATE TABLE IF NOT EXISTS public.tuksewu_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email text,
  action text NOT NULL,
  module text NOT NULL,
  target_id text,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tuksewu_activity_logs OWNER TO postgres;
ALTER TABLE public.tuksewu_activity_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.tuksewu_activity_logs FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.tuksewu_activity_logs FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.tuksewu_activity_logs TO authenticated;

-- 3. Helper functions SECURITY DEFINER di schema tuk_sewu_private
CREATE OR REPLACE FUNCTION tuk_sewu_private.tuksewu_is_super_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_allowed boolean;
BEGIN
  v_uid := (SELECT auth.uid());
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.tuksewu_admin_users AS au
    WHERE au.id = v_uid
      AND au.is_active = true
      AND au.role = 'super_admin'
  )
  INTO v_allowed;

  RETURN COALESCE(v_allowed, false);
END;
$$;

ALTER FUNCTION tuk_sewu_private.tuksewu_is_super_admin() OWNER TO postgres;
REVOKE ALL ON FUNCTION tuk_sewu_private.tuksewu_is_super_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION tuk_sewu_private.tuksewu_is_super_admin() TO authenticated;

CREATE OR REPLACE FUNCTION tuk_sewu_private.tuksewu_is_active_cms_user()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_allowed boolean;
BEGIN
  v_uid := (SELECT auth.uid());
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.tuksewu_admin_users AS au
    WHERE au.id = v_uid
      AND au.is_active = true
      AND au.role IN ('super_admin', 'admin', 'staff')
  )
  INTO v_allowed;

  RETURN COALESCE(v_allowed, false);
END;
$$;

ALTER FUNCTION tuk_sewu_private.tuksewu_is_active_cms_user() OWNER TO postgres;
REVOKE ALL ON FUNCTION tuk_sewu_private.tuksewu_is_active_cms_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION tuk_sewu_private.tuksewu_is_active_cms_user() TO authenticated;

CREATE OR REPLACE FUNCTION tuk_sewu_private.tuksewu_has_module_permission(
  p_module text,
  p_action text
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_role text;
  v_active boolean;
  v_allowed boolean;
BEGIN
  v_uid := (SELECT auth.uid());
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  IF p_module NOT IN ('profile', 'facilities', 'gallery', 'ticket_prices', 'operating_hours', 'social_links') THEN
    RETURN false;
  END IF;

  IF p_action NOT IN ('view', 'create', 'update', 'delete') THEN
    RETURN false;
  END IF;

  SELECT au.role, au.is_active
  INTO v_role, v_active
  FROM public.tuksewu_admin_users AS au
  WHERE au.id = v_uid;

  IF NOT FOUND OR COALESCE(v_active, false) = false THEN
    RETURN false;
  END IF;

  IF v_role IN ('super_admin', 'admin') THEN
    RETURN true;
  END IF;

  IF v_role <> 'staff' THEN
    RETURN false;
  END IF;

  SELECT CASE p_action
    WHEN 'view' THEN sp.can_view
    WHEN 'create' THEN sp.can_create
    WHEN 'update' THEN sp.can_update
    WHEN 'delete' THEN sp.can_delete
    ELSE false
  END
  INTO v_allowed
  FROM public.tuksewu_staff_permissions AS sp
  WHERE sp.admin_user_id = v_uid
    AND sp.module = p_module;

  RETURN COALESCE(v_allowed, false);
END;
$$;

ALTER FUNCTION tuk_sewu_private.tuksewu_has_module_permission(text, text) OWNER TO postgres;
REVOKE ALL ON FUNCTION tuk_sewu_private.tuksewu_has_module_permission(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION tuk_sewu_private.tuksewu_has_module_permission(text, text) TO authenticated;

-- 4. Kebijakan RLS untuk tuksewu_admin_users (Pemilik & profil sendiri)
GRANT SELECT, INSERT, UPDATE ON TABLE public.tuksewu_admin_users TO authenticated;

DROP POLICY IF EXISTS "tuksewu_admin_users_super_admin_select" ON public.tuksewu_admin_users;
CREATE POLICY "tuksewu_admin_users_super_admin_select"
  ON public.tuksewu_admin_users
  FOR SELECT
  TO authenticated
  USING (tuk_sewu_private.tuksewu_is_super_admin());

DROP POLICY IF EXISTS "tuksewu_admin_users_super_admin_insert" ON public.tuksewu_admin_users;
CREATE POLICY "tuksewu_admin_users_super_admin_insert"
  ON public.tuksewu_admin_users
  FOR INSERT
  TO authenticated
  WITH CHECK (
    tuk_sewu_private.tuksewu_is_super_admin()
    AND role IN ('admin', 'staff')
  );

DROP POLICY IF EXISTS "tuksewu_admin_users_super_admin_update" ON public.tuksewu_admin_users;
CREATE POLICY "tuksewu_admin_users_super_admin_update"
  ON public.tuksewu_admin_users
  FOR UPDATE
  TO authenticated
  USING (
    tuk_sewu_private.tuksewu_is_super_admin()
    AND (id <> (SELECT auth.uid()) OR (role = 'super_admin' AND is_active = true))
  )
  WITH CHECK (
    tuk_sewu_private.tuksewu_is_super_admin()
    AND (id <> (SELECT auth.uid()) OR (role = 'super_admin' AND is_active = true))
  );

-- Pengguna aktif boleh memperbarui nama tampil miliknya sendiri tanpa mengubah role/status
DROP POLICY IF EXISTS "tuksewu_admin_users_self_update_profile" ON public.tuksewu_admin_users;
CREATE POLICY "tuksewu_admin_users_self_update_profile"
  ON public.tuksewu_admin_users
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id AND is_active = true)
  WITH CHECK (
    (SELECT auth.uid()) = id
    AND is_active = true
    AND role = (SELECT au.role FROM public.tuksewu_admin_users AS au WHERE au.id = (SELECT auth.uid()))
  );

-- 5. Kebijakan RLS untuk tuksewu_staff_permissions
DROP POLICY IF EXISTS "tuksewu_staff_permissions_select_own" ON public.tuksewu_staff_permissions;
CREATE POLICY "tuksewu_staff_permissions_select_own"
  ON public.tuksewu_staff_permissions
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = admin_user_id OR tuk_sewu_private.tuksewu_is_super_admin());

DROP POLICY IF EXISTS "tuksewu_staff_permissions_super_admin_manage" ON public.tuksewu_staff_permissions;
CREATE POLICY "tuksewu_staff_permissions_super_admin_manage"
  ON public.tuksewu_staff_permissions
  FOR ALL
  TO authenticated
  USING (tuk_sewu_private.tuksewu_is_super_admin())
  WITH CHECK (tuk_sewu_private.tuksewu_is_super_admin());

-- 6. Kebijakan RLS untuk tuksewu_activity_logs
DROP POLICY IF EXISTS "tuksewu_activity_logs_insert_active" ON public.tuksewu_activity_logs;
CREATE POLICY "tuksewu_activity_logs_insert_active"
  ON public.tuksewu_activity_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    tuk_sewu_private.tuksewu_is_active_cms_user()
    AND actor_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "tuksewu_activity_logs_select_super_admin" ON public.tuksewu_activity_logs;
CREATE POLICY "tuksewu_activity_logs_select_super_admin"
  ON public.tuksewu_activity_logs
  FOR SELECT
  TO authenticated
  USING (tuk_sewu_private.tuksewu_is_super_admin());

-- 7. Kebijakan akses Staff tambahan pada public.facilities (selain policy admin 20261214064035)
DROP POLICY IF EXISTS "tuksewu_facilities_staff_select" ON public.facilities;
CREATE POLICY "tuksewu_facilities_staff_select"
  ON public.facilities FOR SELECT TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('facilities', 'view'));

DROP POLICY IF EXISTS "tuksewu_facilities_staff_insert" ON public.facilities;
CREATE POLICY "tuksewu_facilities_staff_insert"
  ON public.facilities FOR INSERT TO authenticated
  WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('facilities', 'create'));

DROP POLICY IF EXISTS "tuksewu_facilities_staff_update" ON public.facilities;
CREATE POLICY "tuksewu_facilities_staff_update"
  ON public.facilities FOR UPDATE TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('facilities', 'update'))
  WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('facilities', 'update'));

DROP POLICY IF EXISTS "tuksewu_facilities_staff_delete" ON public.facilities;
CREATE POLICY "tuksewu_facilities_staff_delete"
  ON public.facilities FOR DELETE TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('facilities', 'delete'));

-- 8. Kebijakan CMS RLS untuk 5 tabel konten lain: site_profile, ticket_prices, operating_hours, social_links, gallery
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.site_profile TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ticket_prices TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.operating_hours TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.social_links TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.gallery TO authenticated;

-- site_profile
DROP POLICY IF EXISTS "tuksewu_site_profile_admin_insert" ON public.site_profile;
CREATE POLICY "tuksewu_site_profile_admin_insert" ON public.site_profile
  FOR INSERT TO authenticated WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('profile', 'create'));
DROP POLICY IF EXISTS "tuksewu_site_profile_admin_update" ON public.site_profile;
CREATE POLICY "tuksewu_site_profile_admin_update" ON public.site_profile
  FOR UPDATE TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('profile', 'update'))
  WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('profile', 'update'));

-- ticket_prices
DROP POLICY IF EXISTS "Public can read ticket prices" ON public.ticket_prices;
DROP POLICY IF EXISTS "tuksewu_ticket_prices_public_select_active" ON public.ticket_prices;
CREATE POLICY "tuksewu_ticket_prices_public_select_active" ON public.ticket_prices
  FOR SELECT TO anon, authenticated USING (COALESCE(is_active, true) = true);
DROP POLICY IF EXISTS "tuksewu_ticket_prices_cms_select_all" ON public.ticket_prices;
CREATE POLICY "tuksewu_ticket_prices_cms_select_all" ON public.ticket_prices
  FOR SELECT TO authenticated USING (tuk_sewu_private.tuksewu_has_module_permission('ticket_prices', 'view'));
DROP POLICY IF EXISTS "tuksewu_ticket_prices_cms_insert" ON public.ticket_prices;
CREATE POLICY "tuksewu_ticket_prices_cms_insert" ON public.ticket_prices
  FOR INSERT TO authenticated WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('ticket_prices', 'create'));
DROP POLICY IF EXISTS "tuksewu_ticket_prices_cms_update" ON public.ticket_prices;
CREATE POLICY "tuksewu_ticket_prices_cms_update" ON public.ticket_prices
  FOR UPDATE TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('ticket_prices', 'update'))
  WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('ticket_prices', 'update'));
DROP POLICY IF EXISTS "tuksewu_ticket_prices_cms_delete" ON public.ticket_prices;
CREATE POLICY "tuksewu_ticket_prices_cms_delete" ON public.ticket_prices
  FOR DELETE TO authenticated USING (tuk_sewu_private.tuksewu_has_module_permission('ticket_prices', 'delete'));

-- operating_hours
DROP POLICY IF EXISTS "tuksewu_operating_hours_cms_insert" ON public.operating_hours;
CREATE POLICY "tuksewu_operating_hours_cms_insert" ON public.operating_hours
  FOR INSERT TO authenticated WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('operating_hours', 'create'));
DROP POLICY IF EXISTS "tuksewu_operating_hours_cms_update" ON public.operating_hours;
CREATE POLICY "tuksewu_operating_hours_cms_update" ON public.operating_hours
  FOR UPDATE TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('operating_hours', 'update'))
  WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('operating_hours', 'update'));
DROP POLICY IF EXISTS "tuksewu_operating_hours_cms_delete" ON public.operating_hours;
CREATE POLICY "tuksewu_operating_hours_cms_delete" ON public.operating_hours
  FOR DELETE TO authenticated USING (tuk_sewu_private.tuksewu_has_module_permission('operating_hours', 'delete'));

-- social_links
DROP POLICY IF EXISTS "tuksewu_social_links_cms_insert" ON public.social_links;
CREATE POLICY "tuksewu_social_links_cms_insert" ON public.social_links
  FOR INSERT TO authenticated WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('social_links', 'create'));
DROP POLICY IF EXISTS "tuksewu_social_links_cms_update" ON public.social_links;
CREATE POLICY "tuksewu_social_links_cms_update" ON public.social_links
  FOR UPDATE TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('social_links', 'update'))
  WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('social_links', 'update'));
DROP POLICY IF EXISTS "tuksewu_social_links_cms_delete" ON public.social_links;
CREATE POLICY "tuksewu_social_links_cms_delete" ON public.social_links
  FOR DELETE TO authenticated USING (tuk_sewu_private.tuksewu_has_module_permission('social_links', 'delete'));

-- gallery
DROP POLICY IF EXISTS "Public can read gallery" ON public.gallery;
DROP POLICY IF EXISTS "tuksewu_gallery_public_select_active" ON public.gallery;
CREATE POLICY "tuksewu_gallery_public_select_active" ON public.gallery
  FOR SELECT TO anon, authenticated USING (COALESCE(is_active, true) = true);
DROP POLICY IF EXISTS "tuksewu_gallery_cms_select_all" ON public.gallery;
CREATE POLICY "tuksewu_gallery_cms_select_all" ON public.gallery
  FOR SELECT TO authenticated USING (tuk_sewu_private.tuksewu_has_module_permission('gallery', 'view'));
DROP POLICY IF EXISTS "tuksewu_gallery_cms_insert" ON public.gallery;
CREATE POLICY "tuksewu_gallery_cms_insert" ON public.gallery
  FOR INSERT TO authenticated WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('gallery', 'create'));
DROP POLICY IF EXISTS "tuksewu_gallery_cms_update" ON public.gallery;
CREATE POLICY "tuksewu_gallery_cms_update" ON public.gallery
  FOR UPDATE TO authenticated
  USING (tuk_sewu_private.tuksewu_has_module_permission('gallery', 'update'))
  WITH CHECK (tuk_sewu_private.tuksewu_has_module_permission('gallery', 'update'));
DROP POLICY IF EXISTS "tuksewu_gallery_cms_delete" ON public.gallery;
CREATE POLICY "tuksewu_gallery_cms_delete" ON public.gallery
  FOR DELETE TO authenticated USING (tuk_sewu_private.tuksewu_has_module_permission('gallery', 'delete'));

-- 9. Bucket Supabase Storage untuk unggahan foto fasilitas dan galeri
INSERT INTO storage.buckets (id, name, public)
VALUES ('tuksewu-media', 'tuksewu-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "tuksewu_media_public_read" ON storage.objects;
CREATE POLICY "tuksewu_media_public_read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'tuksewu-media');

DROP POLICY IF EXISTS "tuksewu_media_cms_insert" ON storage.objects;
CREATE POLICY "tuksewu_media_cms_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'tuksewu-media'
    AND (
      tuk_sewu_private.tuksewu_has_module_permission('gallery', 'create')
      OR tuk_sewu_private.tuksewu_has_module_permission('facilities', 'create')
      OR tuk_sewu_private.tuksewu_has_module_permission('facilities', 'update')
    )
  );

DROP POLICY IF EXISTS "tuksewu_media_cms_update" ON storage.objects;
CREATE POLICY "tuksewu_media_cms_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'tuksewu-media'
    AND (
      tuk_sewu_private.tuksewu_has_module_permission('gallery', 'update')
      OR tuk_sewu_private.tuksewu_has_module_permission('facilities', 'update')
    )
  )
  WITH CHECK (bucket_id = 'tuksewu-media');

DROP POLICY IF EXISTS "tuksewu_media_cms_delete" ON storage.objects;
CREATE POLICY "tuksewu_media_cms_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'tuksewu-media'
    AND (
      tuk_sewu_private.tuksewu_has_module_permission('gallery', 'delete')
      OR tuk_sewu_private.tuksewu_has_module_permission('facilities', 'delete')
    )
  );
