import { useState } from 'react';
import { ChevronDown, Clock, ExternalLink, MapPin, MessageCircle, Share2 } from 'lucide-react';
import { useTukSewuData } from '../context/TukSewuDataContext';
import { siteData } from '../data/siteData';
import { DraftTag } from '../components/DraftTag';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

export function VisitPage() {
  const { site_profile, operating_hours, social_links, refetchTable } = useTukSewuData();
  const [openFaqId, setOpenFaqId] = useState<string | null>(siteData.faqs[0]?.id ?? null);

  const profile = site_profile.data;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <header className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold text-[#0369A1]">Kunjungi Kami</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Alamat Lengkap, Peta Lokasi &amp; Kontak Resmi
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Informasi lokasi dari tabel <code className="font-mono text-xs text-[#0369A1]">site_profile</code>,
          jadwal dari <code className="font-mono text-xs text-[#0369A1]">operating_hours</code>, dan
          kontak resmi dari <code className="font-mono text-xs text-[#0369A1]">social_links</code>.
        </p>
      </header>

      {/* Lokasi + Kontak & Media Sosial */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Kartu Alamat, Jam Buka & Google Maps */}
        <section className="lg:col-span-7" aria-labelledby="location-heading">
          {site_profile.loading ? (
            <LoadingState message="Memuat alamat dan peta lokasi dari Supabase..." />
          ) : site_profile.error ? (
            <ErrorState
              message={site_profile.error}
              onRetry={() => void refetchTable('site_profile')}
            />
          ) : !profile ? (
            <EmptyState
              title="Data lokasi belum tersedia"
              description="Tabel site_profile di Supabase belum memiliki data alamat lokasi."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#0369A1]/25 bg-white">
              <div className="border-b border-slate-200 bg-gradient-to-br from-[#F0F9FF] to-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[#0369A1]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                    <h2 id="location-heading" className="font-display text-xl font-bold text-[#0F172A]">
                      Alamat &amp; Jam Buka
                    </h2>
                  </div>
                  <DraftTag label="Lokasi Resmi Terverifikasi" tone="confirmed" />
                </div>

                <p className="mt-3 text-sm font-semibold leading-relaxed text-[#0F172A]">
                  {profile.address || 'Alamat belum tercantum di tabel site_profile.'}
                </p>
                {profile.plusCode && (
                  <p className="mt-1 font-mono text-xs text-[#0D9488]">
                    Plus Code: {profile.plusCode}
                  </p>
                )}

                <div className="mt-4 border-t border-slate-200/80 pt-4 text-xs text-[#475569]">
                  {operating_hours.loading ? (
                    <span>Memuat jam operasional...</span>
                  ) : operating_hours.error ? (
                    <span className="text-[#EA580C]">Gagal memuat jam buka dari Supabase.</span>
                  ) : operating_hours.data.length === 0 ? (
                    <span>Belum ada data jam operasional di database.</span>
                  ) : (
                    <div className="space-y-1.5">
                      {operating_hours.data.map((hour) => (
                        <div key={hour.id} className="flex items-center gap-2 font-semibold text-[#0F172A]">
                          <Clock className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                          <span>{hour.dayLabel}:</span>
                          <span className="font-mono tabular-nums text-[#0369A1]">
                            {hour.hoursLabel}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#E0F2FE]/60 via-[#ECFEFF]/70 to-[#ECFDF5]/60 px-6 py-12 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#0369A1]/20 bg-white text-[#0369A1]">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="font-display text-lg font-bold text-[#0F172A]">
                  Petunjuk Arah Google Maps
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#475569]">
                  {profile.mapsUrl
                    ? 'Klik tombol di bawah untuk membuka titik lokasi resmi langsung di Google Maps.'
                    : 'Tautan Google Maps belum diisi pada tabel site_profile di Supabase.'}
                </p>
                {profile.mapsUrl && (
                  <a
                    href={profile.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0D9488] px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                  >
                    <span>Buka Peta &amp; Rute Google Maps</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Saluran Resmi WhatsApp & Media Sosial (Supabase social_links) */}
        <section className="lg:col-span-5" aria-labelledby="channels-heading">
          <div className="rounded-xl border border-[#06B6D4]/30 bg-gradient-to-b from-[#ECFEFF]/40 to-white p-6">
            <h2 id="channels-heading" className="font-display text-xl font-bold text-[#0F172A]">
              WhatsApp &amp; Media Sosial Resmi
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              Seluruh tautan kontak dan media sosial di bawah ini diambil langsung dari tabel{' '}
              <code className="font-mono text-[#0369A1]">social_links</code>.
            </p>

            <div className="mt-6">
              {social_links.loading ? (
                <LoadingState compact message="Memuat kontak & media sosial..." />
              ) : social_links.error ? (
                <ErrorState
                  compact
                  message={social_links.error}
                  onRetry={() => void refetchTable('social_links')}
                />
              ) : social_links.data.length === 0 ? (
                <EmptyState
                  compact
                  title="Kontak & media sosial kosong"
                  description="Belum ada tautan yang dipublikasikan pada tabel social_links."
                />
              ) : (
                <div className="space-y-4">
                  {social_links.data.map((linkItem) => {
                    const lower = linkItem.platform.toLowerCase();
                    const isWa = lower.includes('whatsapp') || lower.includes('wa');
                    const isIg = lower.includes('instagram') || lower.includes('ig');

                    const boxStyle = isWa
                      ? 'border-[#10B981]/30 bg-[#ECFDF5]/60'
                      : isIg
                        ? 'border-[#F97316]/25 bg-[#FFF7ED]/70'
                        : 'border-[#0369A1]/25 bg-[#F0F9FF]/70';

                    const buttonStyle = isWa
                      ? 'bg-[#10B981] hover:bg-[#059669]'
                      : isIg
                        ? 'bg-[#F97316] hover:bg-[#EA580C]'
                        : 'bg-[#0F172A] hover:bg-[#1E293B]';

                    return (
                      <div key={linkItem.id} className={`rounded-xl border p-4 ${boxStyle}`}>
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                          {isWa ? (
                            <MessageCircle className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                          ) : (
                            <Share2 className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                          )}
                          <span>{linkItem.label}</span>
                        </div>
                        <p className="mt-1 font-mono text-base font-bold text-[#0F172A]">
                          {linkItem.value}
                        </p>
                        <a
                          href={linkItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors ${buttonStyle}`}
                        >
                          <span>Buka {linkItem.label}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* FAQ Pengunjung */}
      <section className="mt-14 border-t border-slate-200 pt-12" aria-labelledby="faq-heading">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#0D9488]">Tanya Jawab Pengunjung</p>
          <h2 id="faq-heading" className="mt-1.5 font-display text-2xl font-bold text-[#0F172A]">
            Pertanyaan yang Sering Diajukan
          </h2>
        </div>

        <div className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {siteData.faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F0F9FF]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0369A1]"
                >
                  <span className="font-display text-sm font-semibold text-[#0F172A] sm:text-base">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#475569] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0369A1]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${faq.id}`}
                    className="border-t border-slate-100 bg-[#F8FAFC] px-5 py-4 text-sm leading-relaxed text-[#475569]"
                  >
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
