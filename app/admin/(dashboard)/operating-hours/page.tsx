import { createClient } from '@/utils/supabase/server';
import { canPerformModuleAction, requireAdminSession } from '@/utils/supabase/adminAuth';
import { OperatingHoursManager } from '@/src/components/admin/OperatingHoursManager';

export const dynamic = 'force-dynamic';

export default async function AdminOperatingHoursPage() {
  const admin = await requireAdminSession();
  if (!canPerformModuleAction(admin, 'operating_hours', 'view')) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Anda tidak memiliki izin melihat modul Jam Operasional.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from('operating_hours')
    .select('*')
    .order('day_of_week', { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Jam Operasional</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Atur jam buka, jam tutup, serta status operasional atau hari libur setiap hari dalam seminggu.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          Gagal memuat jam operasional: {error.message}
        </div>
      )}
      <OperatingHoursManager
        initialRows={rows ?? []}
        canCreate={canPerformModuleAction(admin, 'operating_hours', 'create')}
        canUpdate={canPerformModuleAction(admin, 'operating_hours', 'update')}
      />
    </div>
  );
}
