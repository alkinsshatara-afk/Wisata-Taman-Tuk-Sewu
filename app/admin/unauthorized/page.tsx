import Link from 'next/link';
import { ShieldX } from 'lucide-react';
import { getAdminAuthStatus } from '@/utils/supabase/adminAuth';
import { logoutAdminAction } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminUnauthorizedPage() {
  const status = await getAdminAuthStatus();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <ShieldX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-[#0F172A]">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-[#475569]">
          Akun {status.userEmail ? <strong>{status.userEmail}</strong> : 'Anda'} tidak memiliki izin
          aktif untuk mengakses halaman Admin CMS Taman Tuk Sewu.
        </p>
        {status.userId && (
          <p className="mt-2 font-mono text-xs text-slate-500">UID: {status.userId}</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {status.authenticated && (
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E]"
              >
                Logout
              </button>
            </form>
          )}
          <Link
            href="/"
            className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50"
          >
            Ke Beranda Publik
          </Link>
        </div>
      </div>
    </div>
  );
}
