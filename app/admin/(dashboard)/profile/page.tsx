import { createClient } from '@/utils/supabase/server';
import { canPerformModuleAction, requireAdminSession } from '@/utils/supabase/adminAuth';
import { ProfileManager } from '@/src/components/admin/ProfileManager';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  const admin = await requireAdminSession();
  if (!canPerformModuleAction(admin, 'profile', 'view')) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Anda tidak memiliki izin melihat modul Profil Website.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from('site_profile')
    .select('*')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  const canEdit = profile
    ? canPerformModuleAction(admin, 'profile', 'update')
    : canPerformModuleAction(admin, 'profile', 'create');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Profil Website</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Kelola nama destinasi, kategori, deskripsi, sejarah, alamat, dan nomor WhatsApp resmi.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          Gagal memuat data profil: {error.message}
        </div>
      )}
      <ProfileManager initialProfile={profile ?? null} canEdit={canEdit} />
    </div>
  );
}
