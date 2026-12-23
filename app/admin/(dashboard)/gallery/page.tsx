import { createClient } from '@/utils/supabase/server';
import { canPerformModuleAction, requireAdminSession } from '@/utils/supabase/adminAuth';
import { GalleryManager } from '@/src/components/admin/GalleryManager';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const admin = await requireAdminSession();
  if (!canPerformModuleAction(admin, 'gallery', 'view')) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Anda tidak memiliki izin melihat modul Galeri.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from('gallery')
    .select('*')
    .order('display_order', { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Kelola Galeri Foto &amp; Video</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Unggah foto atau video baru, edit keterangan, atur urutan tampilan, dan kelola status publikasi.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          Gagal memuat galeri: {error.message}
        </div>
      )}
      <GalleryManager
        initialRows={rows ?? []}
        canCreate={canPerformModuleAction(admin, 'gallery', 'create')}
        canUpdate={canPerformModuleAction(admin, 'gallery', 'update')}
        canDelete={canPerformModuleAction(admin, 'gallery', 'delete')}
      />
    </div>
  );
}
