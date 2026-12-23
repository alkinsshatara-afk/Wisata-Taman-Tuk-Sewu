import { createClient } from '@/utils/supabase/server';
import { canPerformModuleAction, requireAdminSession } from '@/utils/supabase/adminAuth';
import { FacilitiesManager } from '@/src/components/admin/FacilitiesManager';

export const dynamic = 'force-dynamic';

export default async function AdminFacilitiesPage() {
  const admin = await requireAdminSession();
  if (!canPerformModuleAction(admin, 'facilities', 'view')) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Anda tidak memiliki izin melihat modul Fasilitas.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from('facilities')
    .select('*')
    .order('display_order', { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Kelola Fasilitas</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Tambah, ubah, atur urutan, aktif/nonaktifkan, atau hapus daftar fasilitas Taman Tuk Sewu.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          Gagal memuat fasilitas: {error.message}
        </div>
      )}
      <FacilitiesManager
        initialRows={rows ?? []}
        canCreate={canPerformModuleAction(admin, 'facilities', 'create')}
        canUpdate={canPerformModuleAction(admin, 'facilities', 'update')}
        canDelete={canPerformModuleAction(admin, 'facilities', 'delete')}
      />
    </div>
  );
}
