-- ============================================================================
-- Migration (Final Security Review):
--   Admin Authentication Foundation & Facilities RLS Security
-- Scope: Khusus Admin Panel Taman Tuk Sewu (prefix tuksewu_ / tuk_sewu_private)
-- ============================================================================

-- 1. Schema internal terisolasi (tidak diekspos ke Data API / PostgREST)
CREATE SCHEMA IF NOT EXISTS tuk_sewu_private;
ALTER SCHEMA tuk_sewu_private OWNER TO postgres;

REVOKE ALL ON SCHEMA tuk_sewu_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA tuk_sewu_private TO authenticated;

-- 2. Tabel otorisasi admin CMS Taman Tuk Sewu
CREATE TABLE IF NOT EXISTS public.tuksewu_admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'super_admin'
    CHECK (role IN ('super_admin', 'admin', 'staff')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tuksewu_admin_users OWNER TO postgres;
ALTER TABLE public.tuksewu_admin_users ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.tuksewu_admin_users FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.tuksewu_admin_users TO authenticated;

DROP POLICY IF EXISTS "tuksewu_admin_users_select_own" ON public.tuksewu_admin_users;
CREATE POLICY "tuksewu_admin_users_select_own"
  ON public.tuksewu_admin_users
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

-- 3. Trigger otomatis updated_at untuk public.tuksewu_admin_users
CREATE OR REPLACE FUNCTION tuk_sewu_private.tuksewu_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

ALTER FUNCTION tuk_sewu_private.tuksewu_set_updated_at() OWNER TO postgres;
REVOKE ALL ON FUNCTION tuk_sewu_private.tuksewu_set_updated_at()
  FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_tuksewu_admin_users_updated_at ON public.tuksewu_admin_users;
CREATE TRIGGER trg_tuksewu_admin_users_updated_at
  BEFORE UPDATE ON public.tuksewu_admin_users
  FOR EACH ROW
  EXECUTE FUNCTION tuk_sewu_private.tuksewu_set_updated_at();

-- 4. Fungsi pemeriksa otorisasi admin aktif (SECURITY DEFINER, SET search_path = '')
CREATE OR REPLACE FUNCTION tuk_sewu_private.tuksewu_is_active_admin()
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
      AND au.role IN ('super_admin', 'admin')
  )
  INTO v_allowed;

  RETURN COALESCE(v_allowed, false);
END;
$$;

ALTER FUNCTION tuk_sewu_private.tuksewu_is_active_admin() OWNER TO postgres;
REVOKE ALL ON FUNCTION tuk_sewu_private.tuksewu_is_active_admin()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION tuk_sewu_private.tuksewu_is_active_admin() TO authenticated;

-- 5. Pre-check seluruh policy existing pada public.facilities (termasuk FOR ALL)
DO $$
DECLARE
  v_unexpected_read_or_all text;
  v_unexpected_write text;
BEGIN
  SELECT string_agg(format('%I (cmd=%s)', policyname, cmd), ', ')
  INTO v_unexpected_read_or_all
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'facilities'
    AND cmd IN ('SELECT', 'ALL')
    AND NOT (
      (policyname = 'Public can read facilities' AND cmd = 'SELECT')
      OR (policyname = 'tuksewu_facilities_public_select_active' AND cmd = 'SELECT')
      OR (policyname = 'tuksewu_facilities_admin_select_all' AND cmd = 'SELECT')
    );

  IF v_unexpected_read_or_all IS NOT NULL THEN
    RAISE EXCEPTION
      'Migration dihentikan: ditemukan policy SELECT/ALL tak dikenal pada public.facilities: %',
      v_unexpected_read_or_all;
  END IF;

  SELECT string_agg(format('%I (cmd=%s)', policyname, cmd), ', ')
  INTO v_unexpected_write
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'facilities'
    AND cmd IN ('INSERT', 'UPDATE', 'DELETE')
    AND policyname NOT IN (
      'tuksewu_facilities_admin_insert',
      'tuksewu_facilities_admin_update',
      'tuksewu_facilities_admin_delete'
    );

  IF v_unexpected_write IS NOT NULL THEN
    RAISE EXCEPTION
      'Migration dihentikan: ditemukan policy tulis tak dikenal pada public.facilities: %',
      v_unexpected_write;
  END IF;
END $$;

-- 6. Reset hak akses tabel public.facilities lalu berikan hak minimal sesuai RLS
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.facilities FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.facilities FROM authenticated;

GRANT SELECT ON TABLE public.facilities TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.facilities TO authenticated;

-- Hapus policy SELECT lama agar publik tidak dapat membaca fasilitas nonaktif
DROP POLICY IF EXISTS "Public can read facilities" ON public.facilities;

-- Policy 1: SELECT publik (hanya baris aktif)
DROP POLICY IF EXISTS "tuksewu_facilities_public_select_active" ON public.facilities;
CREATE POLICY "tuksewu_facilities_public_select_active"
  ON public.facilities
  FOR SELECT
  TO anon, authenticated
  USING (COALESCE(is_active, true) = true);

-- Policy 2: SELECT admin aktif (aktif dan nonaktif)
DROP POLICY IF EXISTS "tuksewu_facilities_admin_select_all" ON public.facilities;
CREATE POLICY "tuksewu_facilities_admin_select_all"
  ON public.facilities
  FOR SELECT
  TO authenticated
  USING (tuk_sewu_private.tuksewu_is_active_admin());

-- Policy 3: INSERT admin aktif
DROP POLICY IF EXISTS "tuksewu_facilities_admin_insert" ON public.facilities;
CREATE POLICY "tuksewu_facilities_admin_insert"
  ON public.facilities
  FOR INSERT
  TO authenticated
  WITH CHECK (tuk_sewu_private.tuksewu_is_active_admin());

-- Policy 4: UPDATE admin aktif
DROP POLICY IF EXISTS "tuksewu_facilities_admin_update" ON public.facilities;
CREATE POLICY "tuksewu_facilities_admin_update"
  ON public.facilities
  FOR UPDATE
  TO authenticated
  USING (tuk_sewu_private.tuksewu_is_active_admin())
  WITH CHECK (tuk_sewu_private.tuksewu_is_active_admin());

-- Policy 5: DELETE admin aktif
DROP POLICY IF EXISTS "tuksewu_facilities_admin_delete" ON public.facilities;
CREATE POLICY "tuksewu_facilities_admin_delete"
  ON public.facilities
  FOR DELETE
  TO authenticated
  USING (tuk_sewu_private.tuksewu_is_active_admin());

-- 7. Post-check mendalam pada pg_policies untuk public.facilities
--    Memvalidasi jumlah tepat 5 policy, cmd, roles, permissive, qual, dan with_check
DO $$
DECLARE
  v_total_count integer;
  v_all_cmd_count integer;
  v_extra_policies text;
  v_rec record;
  v_norm_qual text;
  v_norm_check text;
  v_expected_admin_expr constant text[] := ARRAY[
    'tuk_sewu_private.tuksewu_is_active_admin()',
    '(tuk_sewu_private.tuksewu_is_active_admin())'
  ];
  v_expected_public_expr constant text[] := ARRAY[
    'coalesce(is_active,true)=true',
    '(coalesce(is_active,true)=true)'
  ];
BEGIN
  SELECT count(*), count(*) FILTER (WHERE cmd = 'ALL')
  INTO v_total_count, v_all_cmd_count
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'facilities';

  IF v_all_cmd_count > 0 THEN
    RAISE EXCEPTION 'Post-check gagal: ditemukan % policy FOR ALL pada public.facilities.', v_all_cmd_count;
  END IF;

  SELECT string_agg(format('%I (cmd=%s)', policyname, cmd), ', ')
  INTO v_extra_policies
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'facilities'
    AND policyname NOT IN (
      'tuksewu_facilities_public_select_active',
      'tuksewu_facilities_admin_select_all',
      'tuksewu_facilities_admin_insert',
      'tuksewu_facilities_admin_update',
      'tuksewu_facilities_admin_delete'
    );

  IF v_extra_policies IS NOT NULL THEN
    RAISE EXCEPTION 'Post-check gagal: terdapat policy tambahan tak dikenal: %', v_extra_policies;
  END IF;

  IF v_total_count <> 5 THEN
    RAISE EXCEPTION 'Post-check gagal: jumlah policy public.facilities = %, seharusnya tepat 5.', v_total_count;
  END IF;

  -- Validasi definisi aktual setiap policy dari pg_policies
  -- 1) tuksewu_facilities_public_select_active
  SELECT permissive, cmd, roles, qual, with_check
  INTO v_rec
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'facilities'
    AND policyname = 'tuksewu_facilities_public_select_active';
  v_norm_qual := regexp_replace(lower(COALESCE(v_rec.qual, '')), '\s+', '', 'g');
  IF NOT FOUND
     OR v_rec.permissive <> 'PERMISSIVE'
     OR v_rec.cmd <> 'SELECT'
     OR NOT (v_rec.roles @> ARRAY['anon', 'authenticated']::name[]
             AND v_rec.roles <@ ARRAY['anon', 'authenticated']::name[])
     OR v_rec.with_check IS NOT NULL
     OR NOT (v_norm_qual = ANY(v_expected_public_expr)) THEN
    RAISE EXCEPTION 'Post-check gagal pada tuksewu_facilities_public_select_active (cmd=%, roles=%, qual=%, with_check=%).',
      v_rec.cmd, v_rec.roles, v_rec.qual, v_rec.with_check;
  END IF;

  -- 2) tuksewu_facilities_admin_select_all
  SELECT permissive, cmd, roles, qual, with_check
  INTO v_rec
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'facilities'
    AND policyname = 'tuksewu_facilities_admin_select_all';
  v_norm_qual := regexp_replace(lower(COALESCE(v_rec.qual, '')), '\s+', '', 'g');
  IF NOT FOUND
     OR v_rec.permissive <> 'PERMISSIVE'
     OR v_rec.cmd <> 'SELECT'
     OR v_rec.roles <> ARRAY['authenticated']::name[]
     OR v_rec.with_check IS NOT NULL
     OR NOT (v_norm_qual = ANY(v_expected_admin_expr)) THEN
    RAISE EXCEPTION 'Post-check gagal pada tuksewu_facilities_admin_select_all (cmd=%, roles=%, qual=%, with_check=%).',
      v_rec.cmd, v_rec.roles, v_rec.qual, v_rec.with_check;
  END IF;

  -- 3) tuksewu_facilities_admin_insert
  SELECT permissive, cmd, roles, qual, with_check
  INTO v_rec
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'facilities'
    AND policyname = 'tuksewu_facilities_admin_insert';
  v_norm_check := regexp_replace(lower(COALESCE(v_rec.with_check, '')), '\s+', '', 'g');
  IF NOT FOUND
     OR v_rec.permissive <> 'PERMISSIVE'
     OR v_rec.cmd <> 'INSERT'
     OR v_rec.roles <> ARRAY['authenticated']::name[]
     OR v_rec.qual IS NOT NULL
     OR NOT (v_norm_check = ANY(v_expected_admin_expr)) THEN
    RAISE EXCEPTION 'Post-check gagal pada tuksewu_facilities_admin_insert (cmd=%, roles=%, qual=%, with_check=%).',
      v_rec.cmd, v_rec.roles, v_rec.qual, v_rec.with_check;
  END IF;

  -- 4) tuksewu_facilities_admin_update
  SELECT permissive, cmd, roles, qual, with_check
  INTO v_rec
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'facilities'
    AND policyname = 'tuksewu_facilities_admin_update';
  v_norm_qual := regexp_replace(lower(COALESCE(v_rec.qual, '')), '\s+', '', 'g');
  v_norm_check := regexp_replace(lower(COALESCE(v_rec.with_check, '')), '\s+', '', 'g');
  IF NOT FOUND
     OR v_rec.permissive <> 'PERMISSIVE'
     OR v_rec.cmd <> 'UPDATE'
     OR v_rec.roles <> ARRAY['authenticated']::name[]
     OR NOT (v_norm_qual = ANY(v_expected_admin_expr))
     OR NOT (v_norm_check = ANY(v_expected_admin_expr)) THEN
    RAISE EXCEPTION 'Post-check gagal pada tuksewu_facilities_admin_update (cmd=%, roles=%, qual=%, with_check=%).',
      v_rec.cmd, v_rec.roles, v_rec.qual, v_rec.with_check;
  END IF;

  -- 5) tuksewu_facilities_admin_delete
  SELECT permissive, cmd, roles, qual, with_check
  INTO v_rec
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'facilities'
    AND policyname = 'tuksewu_facilities_admin_delete';
  v_norm_qual := regexp_replace(lower(COALESCE(v_rec.qual, '')), '\s+', '', 'g');
  IF NOT FOUND
     OR v_rec.permissive <> 'PERMISSIVE'
     OR v_rec.cmd <> 'DELETE'
     OR v_rec.roles <> ARRAY['authenticated']::name[]
     OR v_rec.with_check IS NOT NULL
     OR NOT (v_norm_qual = ANY(v_expected_admin_expr)) THEN
    RAISE EXCEPTION 'Post-check gagal pada tuksewu_facilities_admin_delete (cmd=%, roles=%, qual=%, with_check=%).',
      v_rec.cmd, v_rec.roles, v_rec.qual, v_rec.with_check;
  END IF;
END $$;
```