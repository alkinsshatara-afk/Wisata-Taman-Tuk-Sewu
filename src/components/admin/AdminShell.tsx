'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Clock,
  ExternalLink,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Share2,
  ShieldCheck,
  Ticket,
  Users,
  Waves,
  X,
} from 'lucide-react';
import type { AdminSessionContext, CmsModule } from '@/utils/supabase/adminAuth';
import { logoutAdminAction } from '@/app/admin/actions';

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  module?: CmsModule;
  ownerOnly?: boolean;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/profile', label: 'Profil Website', icon: FileText, module: 'profile' },
  { href: '/admin/facilities', label: 'Fasilitas', icon: Waves, module: 'facilities' },
  { href: '/admin/gallery', label: 'Galeri', icon: Images, module: 'gallery' },
  { href: '/admin/tickets', label: 'Harga Tiket', icon: Ticket, module: 'ticket_prices' },
  { href: '/admin/operating-hours', label: 'Jam Operasional', icon: Clock, module: 'operating_hours' },
  { href: '/admin/social-media', label: 'Media Sosial', icon: Share2, module: 'social_links' },
  { href: '/admin/users', label: 'Manajemen Pengguna', icon: Users, ownerOnly: true },
  { href: '/admin/settings', label: 'Pengaturan Akun', icon: Settings },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminSessionContext;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname() || '/admin';

  const roleBadgeLabel =
    admin.role === 'super_admin'
      ? 'Pemilik (Super Admin)'
      : admin.role === 'admin'
        ? 'Admin'
        : 'Staff';

  const visibleNav = ADMIN_NAV_ITEMS.filter((item) => {
    if (item.ownerOnly && !admin.isOwner) return false;
    if (item.module && admin.role === 'staff') {
      return admin.permissions[item.module]?.can_view;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <img
              src="/images/branding/logo-taman-tuk-sewu.jpg"
              alt="Logo Taman Tuk Sewu"
              className="h-9 w-12 rounded-md border border-slate-200 object-cover"
            />
            <div className="leading-tight">
              <p className="font-display text-sm font-extrabold text-[#0369A1]">Taman Tuk Sewu</p>
              <p className="text-[11px] font-medium text-[#475569]">Admin CMS Panel</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu admin"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Menu Admin" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex min-h-[42px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#E0F2FE] font-semibold text-[#0369A1]'
                    : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <Link
            href="/"
            target="_blank"
            className="mb-2 flex min-h-[40px] items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0369A1] hover:bg-[#F0F9FF]"
          >
            <span>Lihat Website Publik</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-red-200 bg-red-50/60 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-semibold text-[#0369A1]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{roleBadgeLabel}</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-[#0F172A]">{admin.fullName}</p>
              <p className="text-xs text-[#475569]">{admin.email}</p>
            </div>
            <form action={logoutAdminAction} className="hidden sm:block">
              <button
                type="submit"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
