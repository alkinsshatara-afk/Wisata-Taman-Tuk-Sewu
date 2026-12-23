'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useTukSewuData } from '../context/TukSewuDataContext';

const NAV_LINKS = [
  { href: '/', label: 'Beranda', exact: true },
  { href: '/about', label: 'Tentang', exact: false },
  { href: '/attractions', label: 'Wahana', exact: false },
  { href: '/facilities', label: 'Fasilitas', exact: false },
  { href: '/tickets', label: 'Harga Tiket', exact: false },
  { href: '/gallery', label: 'Galeri', exact: false },
  { href: '/visit', label: 'Kunjungi Kami', exact: false },
];

export function Layout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname() || '/';
  const { site_profile, social_links } = useTukSewuData();

  const brandName = site_profile.data?.siteName || 'Taman Tuk Sewu';
  const addressText = site_profile.data?.address;

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172A]">
      {/* Header Navigasi 3 Zona */}
      <header className="sticky top-0 z-40 border-b border-[#06B6D4]/25 bg-white/95 backdrop-blur-sm">
        <div className="h-1 w-full bg-gradient-to-r from-[#0369A1] via-[#06B6D4] via-[#10B981] to-[#F59E0B]" />
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zona 1: Logo & Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#0369A1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0369A1]"
          >
            <img
              src="/images/branding/logo-taman-tuk-sewu.jpg"
              alt={`Logo ${brandName}`}
              className="h-9 w-12 rounded-md border border-slate-200 bg-white object-cover"
            />
            <span>{brandName}</span>
          </Link>

          {/* Zona 2: Tautan Navigasi */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#475569]"
          >
            {NAV_LINKS.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0369A1] ${
                    isActive
                      ? 'font-semibold text-[#0369A1] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-gradient-to-r after:from-[#0369A1] after:to-[#06B6D4]'
                      : ''
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zona 3: Aksi Utama + Tombol Menu Mobile */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/visit"
              className="hidden lg:inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0D9488] px-4 py-2 text-xs font-semibold text-white transition-opacity duration-150 hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
            >
              Lokasi &amp; Rute
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition-colors hover:bg-[#E0F2FE]/50 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Drawer Mobile & Tablet */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation-drawer"
            className="border-t border-slate-200 bg-white px-4 pb-6 pt-3 lg:hidden"
          >
            <nav aria-label="Navigasi seluler" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {NAV_LINKS.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E0F2FE] font-semibold text-[#0369A1]'
                        : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 border-t border-slate-200 pt-4">
              <Link
                href="/tickets"
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95"
              >
                Cek Harga Tiket &amp; Jam Buka
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer Terhubung ke site_profile & social_links */}
      <footer className="border-t border-[#0369A1]/20 bg-gradient-to-br from-[#0C4A6E] via-[#0369A1] to-[#0D9488] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/branding/logo-taman-tuk-sewu.jpg"
                  alt={`Logo ${brandName}`}
                  loading="lazy"
                  className="h-11 w-16 rounded-lg border border-white/25 bg-white object-cover"
                />
                <div>
                  <p className="font-display text-lg font-extrabold text-white">{brandName}</p>
                  <p className="text-xs font-medium text-[#BAE6FD]">
                    {site_profile.data?.tagline || 'Wisata Pemandian Alam & Area Bermain Anak'}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/90">
                Pembelian tiket dilakukan langsung secara tunai di loket lokasi. Tanpa pemesanan
                maupun pembayaran online.
              </p>
            </div>

            <div className="md:col-span-4">
              <h2 className="text-sm font-semibold text-[#FDE68A]">Halaman Informasi</h2>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-white/90">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-[#67E8F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h2 className="text-sm font-semibold text-[#FDE68A]">Kontak &amp; Media Sosial</h2>
              <div className="mt-3 space-y-2 text-xs leading-relaxed text-white/90">
                <p>
                  <span className="font-semibold text-white">Alamat: </span>
                  {site_profile.loading
                    ? 'Memuat alamat...'
                    : site_profile.error
                      ? 'Gagal memuat alamat dari Supabase.'
                      : addressText || 'Alamat belum tersedia di database.'}
                </p>

                {social_links.loading && <p>Memuat tautan media sosial...</p>}
                {social_links.error && (
                  <p className="text-[#FED7AA]">Kontak belum dapat dimuat dari Supabase.</p>
                )}
                {!social_links.loading && !social_links.error && social_links.data.length === 0 && (
                  <p>Belum ada kontak/media sosial di database.</p>
                )}
                {!social_links.loading &&
                  !social_links.error &&
                  social_links.data.map((item) => (
                    <p key={item.id}>
                      <span className="font-semibold text-white">{item.label}: </span>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-white/50 underline-offset-2 hover:text-[#67E8F9]"
                      >
                        {item.value}
                      </a>
                    </p>
                  ))}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-white/20 pt-6 text-xs text-white/80 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {brandName}. Seluruh hak cipta dilindungi.</p>
            <div className="flex flex-wrap items-center gap-4">
              <span>Website informasi resmi · Data tersinkronisasi dengan Supabase.</span>
              <Link
                href="/admin/login"
                className="underline decoration-white/40 underline-offset-2 hover:text-[#FDE68A]"
              >
                Portal Pengelola
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
