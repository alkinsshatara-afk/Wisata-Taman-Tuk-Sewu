import { createClient } from '@/utils/supabase/server';
import { canPerformModuleAction, requireAdminSession } from '@/utils/supabase/adminAuth';
import { SocialLinksManager } from '@/src/components/admin/SocialLinksManager';

export const dynamic = 'force-dynamic';

export default async function AdminSocialMediaPage() {
  const admin = await requireAdminSession();
  if (!canPerformModuleAction(admin, 'social_links', 'view')) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Anda tidak memiliki izin melihat modul Media Sosial.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from('social_links')
    .select('*')
    .order('platform', { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Media Sosial &amp; Kontak</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Perbarui tautan Instagram, TikTok, WhatsApp, dan saluran informasi resmi lainnya.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          Gagal memuat media sosial: {error.message}
        </div>
      )}
      <SocialLinksManager
        initialRows={rows ?? []}
        canCreate={canPerformModuleAction(admin, 'social_links', 'create')}
        canUpdate={canPerformModuleAction(admin, 'social_links', 'update')}
        canDelete={canPerformModuleAction(admin, 'social_links', 'delete')}
      />
    </div>
  );
}
