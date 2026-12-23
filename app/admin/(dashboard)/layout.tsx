import type { ReactNode } from 'react';
import { requireAdminSession } from '@/utils/supabase/adminAuth';
import { AdminShell } from '@/src/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdminSession();
  return <AdminShell admin={admin}>{children}</AdminShell>;
}
