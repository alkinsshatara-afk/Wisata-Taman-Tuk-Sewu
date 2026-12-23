import { createClient } from '@/utils/supabase/server';
import { canPerformModuleAction, requireAdminSession } from '@/utils/supabase/adminAuth';
import { TicketsManager } from '@/src/components/admin/TicketsManager';

export const dynamic = 'force-dynamic';

export default async function AdminTicketsPage() {
  const admin = await requireAdminSession();
  if (!canPerformModuleAction(admin, 'ticket_prices', 'view')) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Anda tidak memiliki izin melihat modul Harga Tiket.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from('ticket_prices')
    .select('*')
    .order('price', { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Kelola Harga Tiket</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Perbarui daftar harga tiket masuk resmi yang ditampilkan pada halaman Harga Tiket &amp; Beranda.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          Gagal memuat harga tiket: {error.message}
        </div>
      )}
      <TicketsManager
        initialRows={rows ?? []}
        canCreate={canPerformModuleAction(admin, 'ticket_prices', 'create')}
        canUpdate={canPerformModuleAction(admin, 'ticket_prices', 'update')}
        canDelete={canPerformModuleAction(admin, 'ticket_prices', 'delete')}
      />
    </div>
  );
}
