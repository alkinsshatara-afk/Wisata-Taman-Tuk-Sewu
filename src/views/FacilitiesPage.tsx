'use client';

import Link from 'next/link';
import { useTukSewuData } from '../context/TukSewuDataContext';
import { getMatchedFacilityMedia } from '../data/siteData';
import { MediaFrame } from '../components/MediaFrame';
import { DraftTag } from '../components/DraftTag';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

const CARD_THEMES = [
  'border-[#0369A1]/25 bg-gradient-to-b from-[#F0F9FF]/50 to-white',
  'border-[#06B6D4]/30 bg-gradient-to-b from-[#ECFEFF]/50 to-white',
  'border-[#F59E0B]/30 bg-gradient-to-b from-[#FFFBEB]/50 to-white',
  'border-[#10B981]/30 bg-gradient-to-b from-[#ECFDF5]/50 to-white',
];

export function FacilitiesPage() {
  const { facilities, social_links, refetchTable } = useTukSewuData();

  const whatsappLink = social_links.data.find((item) =>
    item.platform.toLowerCase().includes('whatsapp') || item.platform.toLowerCase().includes('wa')
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <header className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold text-[#0D9488]">Fasilitas Pengunjung</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Fasilitas Resmi di Taman Tuk Sewu
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Daftar fasilitas yang dimuat langsung dari tabel{' '}
          <code className="font-mono text-xs text-[#0369A1]">facilities</code> di Supabase untuk
          kenyamanan kunjungan keluarga dan rombongan.
        </p>
      </header>

      {/* Konten Fasilitas dari Supabase */}
      <section aria-label="Daftar fasilitas Taman Tuk Sewu" className="mt-10">
        {facilities.loading ? (
          <LoadingState message="Memuat daftar fasilitas dari Supabase..." />
        ) : facilities.error ? (
          <ErrorState
            message={facilities.error}
            onRetry={() => void refetchTable('facilities')}
          />
        ) : facilities.data.length === 0 ? (
          <EmptyState
            title="Daftar fasilitas masih kosong"
            description="Belum ada data fasilitas yang ditambahkan atau dipublikasikan pada tabel facilities di Supabase."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {facilities.data.map((facility, idx) => {
              const matchedMedia = getMatchedFacilityMedia(facility.name, facility.imageUrl);
              return (
                <article
                  key={facility.id}
                  className={`flex flex-col overflow-hidden rounded-xl border ${CARD_THEMES[idx % CARD_THEMES.length]}`}
                >
                  <MediaFrame
                    src={matchedMedia.src}
                    alt={matchedMedia.alt}
                    title={facility.name}
                    isPlaceholder={false}
                    frameLabel="Dokumentasi foto fasilitas ini segera menyusul"
                    aspectClassName="aspect-[4/3]"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0369A1]">{facility.category}</span>
                        <span className="font-mono text-[#475569]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-lg font-bold text-[#0F172A]">
                        {facility.name}
                      </h2>
                      {facility.description && (
                        <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                          {facility.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 space-y-2.5 border-t border-slate-200/70 pt-4 text-xs">
                      <p className="font-semibold text-[#0F172A]">{facility.detailInfo}</p>
                      <DraftTag label="Tersedia · Data Resmi" tone="confirmed" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Ajakan Selanjutnya */}
      <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#06B6D4]/30 bg-gradient-to-r from-[#ECFEFF] to-[#ECFDF5] p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Ingin menanyakan informasi fasilitas atau rombongan?
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            {whatsappLink
              ? `Hubungi pengelola melalui WhatsApp di ${whatsappLink.value}.`
              : 'Lihat informasi kontak dan lokasi lengkap di halaman Kunjungi Kami.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          {whatsappLink && (
            <a
              href={whatsappLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#059669] whitespace-nowrap"
            >
              Chat WhatsApp
            </a>
          )}
          <Link
            href="/tickets"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C4A6E] whitespace-nowrap"
          >
            Cek Harga Tiket
          </Link>
        </div>
      </div>
    </div>
  );
}
