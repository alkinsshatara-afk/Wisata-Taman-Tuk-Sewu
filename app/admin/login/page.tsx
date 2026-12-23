import { redirect } from 'next/navigation';
import { getAdminAuthStatus } from '@/utils/supabase/adminAuth';
import { LoginForm } from '@/src/components/admin/LoginForm';
import { logoutAdminAction } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const status = await getAdminAuthStatus();

  if (status.authenticated && status.admin) {
    const nextUrl = params.next && params.next.startsWith('/admin') ? params.next : '/admin';
    redirect(nextUrl);
  }

  if (status.authenticated && !status.admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-xl font-bold text-[#0F172A]">
            Akun Terautentikasi Belum Memiliki Otorisasi Admin
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Anda login sebagai <strong className="text-[#0F172A]">{status.userEmail}</strong> (UID:{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">{status.userId}</code>
            ), namun akun ini belum aktif pada tabel{' '}
            <code className="font-mono text-xs text-[#0369A1]">public.tuksewu_admin_users</code>.
          </p>

          {status.schemaMissing ? (
            <div className="mt-4 rounded-xl border border-[#06B6D4]/30 bg-[#F0F9FF] p-4 text-xs leading-relaxed text-[#0C4A6E]">
              <p className="font-bold">Langkah Inisialisasi Pemilik Pertama:</p>
              <ol className="mt-2 list-decimal space-y-1 pl-4">
                <li>
                  Jalankan migration <code className="font-mono">20261214064035_tuksewu_admin_auth_and_facilities_rls.sql</code>{' '}
                  dan <code className="font-mono">20261215070000_tuksewu_cms_roles_rls_permissions.sql</code> di Supabase SQL Editor.
                </li>
                <li>
                  Jalankan script <code className="font-mono">supabase/bootstrap_super_admin.sql</code> dengan UID dan email Anda untuk menetapkan role <code className="font-mono">super_admin</code>.
                </li>
              </ol>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-[#475569]">
              {status.errorMessage ||
                'Hubungi Pemilik (Super Admin) untuk mendaftarkan UID di atas atau mengaktifkan akun Anda.'}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E]"
              >
                Keluar &amp; Ganti Akun
              </button>
            </form>
            <a
              href="/"
              className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50"
            >
              Kembali ke Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <LoginForm redirectTo={params.next} />;
}
