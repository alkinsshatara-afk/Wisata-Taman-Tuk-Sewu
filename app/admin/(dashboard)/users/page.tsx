import { createClient } from '@/utils/supabase/server';
import { requireAdminSession } from '@/utils/supabase/adminAuth';
import { UsersManager } from '@/src/components/admin/UsersManager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const admin = await requireAdminSession();

  if (!admin.isOwner) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Halaman Manajemen Pengguna hanya dapat diakses oleh Pemilik (Super Admin).
      </div>
    );
  }

  const supabase = await createClient();
  const [usersRes, permsRes] = await Promise.all([
    supabase.from('tuksewu_admin_users').select('*').order('created_at', { ascending: true }),
    supabase.from('tuksewu_staff_permissions').select('*'),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Manajemen Pengguna &amp; Staff</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Kelola akun Staff, status aktif/nonaktif, serta hak akses granular per modul CMS.
        </p>
      </div>
      {usersRes.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          Gagal memuat daftar pengguna: {usersRes.error.message}
        </div>
      )}
      <UsersManager
        users={usersRes.data ?? []}
        permissions={permsRes.data ?? []}
        currentUserId={admin.userId}
      />
    </div>
  );
}
