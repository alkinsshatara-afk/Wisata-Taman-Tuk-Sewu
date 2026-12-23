import { requireAdminSession } from '@/utils/supabase/adminAuth';
import { AccountSettingsManager } from '@/src/components/admin/AccountSettingsManager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const admin = await requireAdminSession();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Pengaturan Akun</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Lihat detail akun yang sedang login, ubah nama tampilan, atau perbarui password Anda.
        </p>
      </div>
      <AccountSettingsManager admin={admin} />
    </div>
  );
}
