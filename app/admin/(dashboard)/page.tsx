import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, FileText, Images, Share2, Ticket, Waves } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { requireAdminSession } from '@/utils/supabase/adminAuth';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const admin = await requireAdminSession();
  const supabase = await createClient();

  const [
    profileRes,
    facilitiesRes,
    galleryRes,
    ticketsRes,
    hoursRes,
    socialsRes,
    logsRes,
  ] = await Promise.all([
    supabase.from('site_profile').select('id, name, address, whatsapp, description').limit(1).maybeSingle(),
    supabase.from('facilities').select('id, is_active'),
    supabase.from('gallery').select('id, is_active, image_url'),
    supabase.from('ticket_prices').select('id, is_active'),
    supabase.from('operating_hours').select('id, is_open'),
    supabase.from('social_links').select('id'),
    admin.isOwner
      ? supabase
          .from('tuksewu_activity_logs')
          .select('id, actor_email, action, module, created_at')
          .order('created_at', { ascending: false })
          .limit(6)
      : Promise.resolve({ data: null, error: null }),
  ]);

  const facilities = facilitiesRes.data ?? [];
  const activeFacilities = facilities.filter((f) => f.is_active !== false).length;
  const galleryItems = galleryRes.data ?? [];
  const activeGallery = galleryItems.filter((g) => g.is_active !== false).length;
  const tickets = ticketsRes.data ?? [];
  const hours = hoursRes.data ?? [];
  const socials = socialsRes.data ?? [];
  const profile = profileRes.data;

  const profileFieldsComplete = [
    profile?.name,
    profile?.description,
    profile?.address,
    profile?.whatsapp,
  ].filter(Boolean).length;

  const cards = [
    {
      label: 'Total Fasilitas',
      value: `${facilities.length} Item`,
      sub: `${activeFacilities} aktif tampil publik`,
      href: '/admin/facilities',
      icon: Waves,
      color: 'text-[#0369A1] bg-[#E0F2FE]',
    },
    {
      label: 'Galeri Media',
      value: `${galleryItems.length} Item`,
      sub: `${activeGallery} aktif di tabel gallery`,
      href: '/admin/gallery',
      icon: Images,
      color: 'text-[#0D9488] bg-[#CCFBF1]',
    },
    {
      label: 'Kategori Tiket',
      value: `${tickets.length} Tarif`,
      sub: `${tickets.filter((t) => t.is_active !== false).length} tarif aktif`,
      href: '/admin/tickets',
      icon: Ticket,
      color: 'text-[#D97706] bg-[#FEF3C7]',
    },
    {
      label: 'Jam Operasional',
      value: `${hours.length} Hari`,
      sub: `${hours.filter((h) => h.is_open !== false).length} hari buka`,
      href: '/admin/operating-hours',
      icon: Clock,
      color: 'text-[#059669] bg-[#D1FAE5]',
    },
    {
      label: 'Media Sosial',
      value: `${socials.length} Tautan`,
      sub: 'Instagram, TikTok & WhatsApp',
      href: '/admin/social-media',
      icon: Share2,
      color: 'text-[#7C3AED] bg-[#EDE9FE]',
    },
    {
      label: 'Kelengkapan Profil',
      value: `${profileFieldsComplete}/4`,
      sub: profile?.name || 'Profil belum diisi',
      href: '/admin/profile',
      icon: FileText,
      color: 'text-[#0284C7] bg-[#E0F2FE]',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Dashboard CMS Taman Tuk Sewu
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Selamat datang, <strong className="text-[#0F172A]">{admin.fullName}</strong>. Ringkasan data
          di bawah diambil langsung secara real-time dari Supabase.
        </p>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#0369A1]/40"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#475569]">{card.label}</p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold text-[#0F172A]">
                    {card.value}
                  </p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.color}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-[#475569]">{card.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#0369A1] transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Status Kelengkapan Konten + Aktivitas Terbaru */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">Status Kelengkapan Konten</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {[
              { ok: Boolean(profile?.name && profile?.address), label: 'Profil & alamat wisata terisi' },
              { ok: facilities.length > 0, label: 'Daftar fasilitas utama tersedia' },
              { ok: tickets.length > 0, label: 'Kategori harga tiket tersedia' },
              { ok: hours.length === 7, label: 'Jadwal operasional 7 hari lengkap' },
              { ok: socials.length > 0, label: 'Tautan WhatsApp & media sosial tersedia' },
            ].map((item) => (
              <li key={item.label} className="flex items-center gap-2.5">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${item.ok ? 'text-emerald-600' : 'text-slate-300'}`}
                  aria-hidden="true"
                />
                <span className={item.ok ? 'text-[#0F172A]' : 'text-[#475569]'}>{item.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            {admin.isOwner ? 'Aktivitas Pengelolaan Terbaru' : 'Informasi Hak Akses Anda'}
          </h2>
          {admin.isOwner ? (
            logsRes.data && logsRes.data.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100 text-xs">
                {logsRes.data.map((log) => (
                  <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div>
                      <span className="font-semibold text-[#0F172A]">{log.action}</span>{' '}
                      <span className="text-[#475569]">pada modul</span>{' '}
                      <code className="font-mono text-[#0369A1]">{log.module}</code>
                      <p className="text-[11px] text-slate-500">{log.actor_email || '-'}</p>
                    </div>
                    <time className="font-mono text-[11px] text-slate-400">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-[#475569]">
                Belum ada catatan aktivitas tersimpan atau tabel{' '}
                <code className="font-mono text-[#0369A1]">tuksewu_activity_logs</code> belum
                dimigrasi ke Supabase.
              </p>
            )
          ) : (
            <p className="mt-4 text-xs leading-relaxed text-[#475569]">
              Anda masuk sebagai <strong>{admin.role}</strong>. Gunakan menu di samping untuk
              mengelola konten website sesuai izin yang diberikan oleh Pemilik Taman Tuk Sewu.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
