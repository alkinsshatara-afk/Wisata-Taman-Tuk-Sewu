-- ============================================================================
-- BOOTSTRAP SUPER ADMIN (PEMILIK) PERTAMA TAMAN TUK SEWU
-- ============================================================================
-- Cara penggunaan aman:
-- 1. Buat akun Pemilik terlebih dahulu melalui Supabase Dashboard -> Authentication -> Users -> Add user
--    (masukkan email & password Anda sendiri langsung di dashboard).
-- 2. Salin User UID (UUID) dan Email akun tersebut dari daftar Users.
-- 3. Ganti placeholder <PEMILIK_AUTH_UID> dan <PEMILIK_EMAIL> di bawah, lalu jalankan SQL ini di SQL Editor.
-- 4. Script akan gagal jika akun auth.users dengan UUID & email cocok belum ada.
-- ============================================================================

DO $$
DECLARE
  v_uid uuid := '<PEMILIK_AUTH_UID>'::uuid;
  v_email text := '<PEMILIK_EMAIL>';
  v_name text := 'Pemilik Taman Tuk Sewu';
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM auth.users WHERE id = v_uid AND lower(email) = lower(v_email)
  ) THEN
    RAISE EXCEPTION 'Akun auth.users dengan UID % dan email % tidak ditemukan.', v_uid, v_email;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.tuksewu_admin_users WHERE id = v_uid AND role <> 'super_admin'
  ) THEN
    RAISE EXCEPTION 'Akun UID % sudah terdaftar dengan role selain super_admin.', v_uid;
  END IF;

  INSERT INTO public.tuksewu_admin_users (id, email, full_name, role, is_active)
  VALUES (v_uid, v_email, v_name, 'super_admin', true)
  ON CONFLICT (id) DO UPDATE
    SET role = 'super_admin',
        is_active = true,
        email = EXCLUDED.email;
END $$;
