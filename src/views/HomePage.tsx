'use client';

import Link from 'next/link';
import { ArrowRight, Banknote, Clock, Film, MapPin, Navigation, Sparkles } from 'lucide-react';
import { useTukSewuData } from '../context/TukSewuDataContext';
import { siteData } from '../data/siteData';
import { MediaFrame } from '../components/MediaFrame';
import { DraftTag } from '../components/DraftTag';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';
import { LokasiKamiSection } from '../components/LokasiKamiSection';

const ACCENT_SURFACE_MAP = [
  'border-[#0369A1]/20 bg-gradient-to-br from-[#F0F9FF] to-white',
  'border-[#06B6D4]/25 bg-gradient-to-br from-[#ECFEFF] to-white',
  'border-[#10B981]/25 bg-gradient-to-br from-[#ECFDF5] to-white',
  'border-[#F59E0B]/30 bg-gradient-to-br from-[#FFFBEB] to-white',
];

export function HomePage() {
  const {
    site_profile,
    facilities,
    ticket_prices,
    operating_hours,
    gallery,
    refetchTable,
  } = useTukSewuData();

  const profile = site_profile.data;
  const kolamMataAir = siteData.attractions[0];
  const emberTumpah = siteData.attractions[1];
  const areaBermain = siteData.attractions[2];
  const featuredVideo = siteData.videos[0];
  const galleryPreviewItems =
    gallery.data.length > 0
      ? gallery.data.slice(0, 3).map((item) => ({
          id: item.id,
          title: item.title,
          imageUrl: item.imageUrl,
          caption: item.caption || item.title,
          objectFit: 'cover' as const,
        }))
      : siteData.gallery.slice(0, 3).map((item) => ({
          id: item.id,
          title: item.title,
          imageUrl: item.imageSrc,
          caption: item.title,
          objectFit: 'cover' as const,
        }));

  const primaryHours = operating_hours.data[0];

  return (
    <div>
      {/* B. Hero Section */}
      <section className="border-b border-[#06B6D4]/20 bg-gradient-to-br from-[#E0F2FE]/70 via-[#ECFEFF]/60 to-[#ECFDF5]/60">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#0369A1]">
                  {profile?.tagline || 'Wisata Keluarga · Taman Tuk Sewu'}
                </p>
                <h1 className="mt-3 max-w-xl text-balance font-display text-[clamp(2.15rem,4vw,3.35rem)] font-extrabold leading-[1.12] tracking-tight text-[#0F172A]">
                  {profile?.siteName
                    ? `Segarnya mata air pegunungan tanpa kaporit di ${profile.siteName}.`
                    : siteData.brand.heroHeadline}
                </h1>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-[#475569]">
                  {profile?.description || siteData.brand.heroSubheadline}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href="#pengenalan"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-95 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
                  >
                    <span>Jelajahi Taman Tuk Sewu</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <Link
                    href="/visit"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#0369A1]/30 bg-white px-5 py-2.5 text-sm font-semibold text-[#0C4A6E] transition-colors duration-150 hover:border-[#0369A1] hover:bg-[#F0F9FF] whitespace-nowrap"
                  >
                    Temukan Lokasi Kami
                  </Link>
                </div>
              </div>

              <div className="mt-8 border-t border-[#0369A1]/15 pt-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#475569]">
                  <span className="font-semibold text-[#0369A1]">Air Pegunungan Tanpa Kaporit</span>
                  <span aria-hidden="true">·</span>
                  <span>Tiket Tunai di Loket</span>
                  <span aria-hidden="true">·</span>
                  <span>Tanpa Booking Online</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <MediaFrame
                src={profile?.heroImageUrl || siteData.branding.heroPhotoSrc}
                alt={siteData.branding.heroPhotoAlt}
                isPlaceholder={false}
                eager
                overlayLabel="Suasana Asli · Wahana Ember Tumpah & Kolam Keluarga Taman Tuk Sewu"
                aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px]"
                className="h-full rounded-xl border border-[#06B6D4]/30"
              />
            </div>
          </div>

          {/* Strip Ringkasan Cepat dari ticket_prices & operating_hours */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ticket_prices.loading ? (
              <div className="sm:col-span-2">
                <LoadingState compact message="Memuat tarif tiket dari Supabase..." />
              </div>
            ) : ticket_prices.error ? (
              <div className="sm:col-span-2">
                <ErrorState
                  compact
                  message={ticket_prices.error}
                  onRetry={() => void refetchTable('ticket_prices')}
                />
              </div>
            ) : ticket_prices.data.length === 0 ? (
              <div className="sm:col-span-2">
                <EmptyState
                  compact
                  title="Harga tiket belum tersedia"
                  description="Belum ada tarif tiket yang dipublikasikan di tabel ticket_prices."
                />
              </div>
            ) : (
              ticket_prices.data.slice(0, 2).map((tier, idx) => (
                <div
                  key={tier.id}
                  className={`rounded-xl border bg-white p-5 ${
                    idx === 0 ? 'border-[#0369A1]/20' : 'border-[#06B6D4]/25'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#0369A1]">{tier.name}</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#0F172A]">
                    {tier.formattedPrice}
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">{tier.criteria || tier.unit}</p>
                </div>
              ))
            )}

            {operating_hours.loading ? (
              <LoadingState compact message="Memuat jam buka..." />
            ) : operating_hours.error ? (
              <ErrorState
                compact
                message={operating_hours.error}
                onRetry={() => void refetchTable('operating_hours')}
              />
            ) : operating_hours.data.length === 0 ? (
              <EmptyState
                compact
                title="Jam buka kosong"
                description="Belum ada data pada tabel operating_hours."
              />
            ) : (
              <div className="rounded-xl border border-[#10B981]/25 bg-white p-5">
                <p className="text-xs font-semibold text-[#059669]">Jam Operasional</p>
                <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#0F172A]">
                  {primaryHours?.hoursLabel}
                </p>
                <p className="mt-1 text-xs text-[#475569]">{primaryHours?.dayLabel}</p>
              </div>
            )}

            <div className="rounded-xl border border-[#F59E0B]/35 bg-gradient-to-br from-[#FFFBEB] to-white p-5">
              <p className="text-xs font-semibold text-[#B45309]">Sistem Pembayaran</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-[#0F172A]">
                Tunai di Loket
              </p>
              <p className="mt-1 text-xs text-[#475569]">Tanpa pemesanan &amp; pembayaran online</p>
            </div>
          </div>
        </div>
      </section>

      {/* C. Pengenalan Singkat (site_profile) */}
      <section id="pengenalan" className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        {site_profile.loading ? (
          <LoadingState message="Memuat profil destinasi dari Supabase..." />
        ) : site_profile.error ? (
          <ErrorState
            message={site_profile.error}
            onRetry={() => void refetchTable('site_profile')}
          />
        ) : !profile ? (
          <EmptyState
            title="Profil destinasi belum tersedia"
            description="Tabel site_profile di Supabase belum memiliki data untuk ditampilkan."
          />
        ) : (
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <MediaFrame
                src={profile.aboutImageUrl || profile.heroImageUrl || siteData.about.imageSrc}
                alt={siteData.about.imageAlt}
                isPlaceholder={!profile.aboutImageUrl && !profile.heroImageUrl}
                aspectClassName="aspect-[4/3]"
                className="rounded-xl border border-[#10B981]/30"
              />
            </div>
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#0D9488]">Profil &amp; Pengenalan</p>
              <h2 className="mt-1.5 text-balance font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Mengenal {profile.siteName}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#475569]">
                {profile.description || profile.history || profile.tagline}
              </p>
              {profile.originStory && (
                <div className="mt-5 rounded-xl border border-[#06B6D4]/25 bg-[#ECFEFF]/50 p-4 text-sm leading-relaxed text-[#0C4A6E]">
                  <span className="font-semibold">Asal-Usul Nama:</span> {profile.originStory}
                </div>
              )}
              <div className="mt-6">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0C4A6E]"
                >
                  <span>Baca profil dan sejarah lengkap</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* D. Wahana Unggulan */}
      <section className="border-t border-slate-200 bg-gradient-to-b from-[#F8FAFC] to-[#F0F9FF]/50">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#0369A1]">Wahana Pilihan</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Kolam Mata Air, Ember Tumpah &amp; Area Bermain
              </h2>
            </div>
            <Link
              href="/attractions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0C4A6E] whitespace-nowrap"
            >
              <span>Lihat semua wahana</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[kolamMataAir, emberTumpah, areaBermain].map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <MediaFrame
                  src={item.imageSrc}
                  alt={item.imageAlt}
                  isPlaceholder={item.isPlaceholderImage}
                  aspectClassName="aspect-[4/3]"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-xs font-semibold text-[#0D9488]">{item.zoneLabel}</p>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-[#0F172A]">
                      {item.indexNumber}. {item.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.summary}</p>
                  </div>
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link
                      href="/attractions"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0C4A6E]"
                    >
                      <span>Detail wahana</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* E. Fasilitas (tabel Supabase facilities) */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#10B981]">Fasilitas Tersedia</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Fasilitas untuk Kenyamanan Keluarga
              </h2>
            </div>
            <Link
              href="/facilities"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0C4A6E] whitespace-nowrap"
            >
              <span>Lihat halaman fasilitas</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            {facilities.loading ? (
              <LoadingState message="Memuat daftar fasilitas dari Supabase..." />
            ) : facilities.error ? (
              <ErrorState
                message={facilities.error}
                onRetry={() => void refetchTable('facilities')}
              />
            ) : facilities.data.length === 0 ? (
              <EmptyState
                title="Belum ada fasilitas terdaftar"
                description="Tabel facilities di Supabase masih kosong."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {facilities.data.map((facility, idx) => (
                  <div
                    key={facility.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 ${ACCENT_SURFACE_MAP[idx % ACCENT_SURFACE_MAP.length]}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0369A1]">{facility.category}</span>
                        <span className="font-mono font-semibold text-[#475569]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-[#0F172A]">
                        {facility.name}
                      </h3>
                      {facility.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                          {facility.description}
                        </p>
                      )}
                    </div>
                    <p className="mt-4 text-xs font-semibold text-[#0D9488]">
                      {facility.detailInfo}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* F. Pratinjau Harga Tiket (ticket_prices) */}
      <section className="border-t border-slate-200 bg-gradient-to-br from-[#ECFEFF]/70 via-[#F8FAFC] to-[#FEF3C7]/45">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#0369A1]">Informasi Tiket Masuk</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Tarif Terjangkau, Bayar Tunai di Lokasi
              </h2>
            </div>
            <Link
              href="/tickets"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0C4A6E] whitespace-nowrap"
            >
              <span>Panduan tiket lengkap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            {ticket_prices.loading ? (
              <LoadingState message="Memuat harga tiket dari Supabase..." />
            ) : ticket_prices.error ? (
              <ErrorState
                message={ticket_prices.error}
                onRetry={() => void refetchTable('ticket_prices')}
              />
            ) : ticket_prices.data.length === 0 ? (
              <EmptyState
                title="Data harga tiket belum tersedia"
                description="Tabel ticket_prices di Supabase belum memiliki baris harga."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {ticket_prices.data.slice(0, 2).map((tier, idx) => (
                  <div
                    key={tier.id}
                    className={`rounded-xl border bg-white p-6 ${
                      idx === 0 ? 'border-[#0369A1]/20' : 'border-[#06B6D4]/25'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#0369A1]">{tier.name}</p>
                    <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#0C4A6E]">
                      {tier.formattedPrice}
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">{tier.criteria || tier.unit}</p>
                    <div className="mt-4">
                      <DraftTag label="Tarif Resmi · Tunai di Loket" tone="confirmed" />
                    </div>
                  </div>
                ))}

                <div className="flex flex-col justify-between rounded-xl border border-[#F59E0B]/35 bg-gradient-to-br from-[#FFFBEB] to-white p-6">
                  <div>
                    <div className="flex items-center gap-2 text-[#D97706]">
                      <Banknote className="h-5 w-5" aria-hidden="true" />
                      <p className="text-sm font-bold text-[#0F172A]">Pembayaran Tunai di Loket</p>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                      {siteData.paymentPolicy.onlineBookingNotice}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href="/tickets"
                      className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0C4A6E]"
                    >
                      Hitung Estimasi Uang Tunai
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* G. Pratinjau Galeri (tabel Supabase gallery) */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#0D9488]">Galeri Suasana</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Cuplikan Foto Taman Tuk Sewu
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#0C4A6E] whitespace-nowrap"
            >
              <span>Buka galeri lengkap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            {gallery.loading ? (
              <LoadingState message="Memuat galeri foto dari Supabase..." />
            ) : gallery.error ? (
              <ErrorState
                message={gallery.error}
                onRetry={() => void refetchTable('gallery')}
              />
            ) : gallery.data.length === 0 ? (
              <EmptyState
                title="Galeri foto belum tersedia"
                description="Tabel gallery di Supabase belum memiliki foto yang dipublikasikan."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {galleryPreviewItems.map((item) => (
                  <MediaFrame
                    key={item.id}
                    src={item.imageUrl}
                    alt={item.title}
                    title={item.title}
                    caption={item.caption}
                    objectFit={item.objectFit}
                    isPlaceholder={false}
                    frameLabel="Foto belum tersedia"
                    aspectClassName="aspect-[4/3]"
                    className="rounded-xl border border-slate-200"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* G2. Video Suasana Taman Tuk Sewu */}
      {featuredVideo && (
        <section
          aria-labelledby="home-video-heading"
          className="border-t border-slate-200 bg-gradient-to-br from-[#F8FAFC] via-white to-[#F0F9FF]/60"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
                  <Film className="h-4 w-4" aria-hidden="true" />
                  <span>Video Profil Wisata</span>
                </div>
                <h2
                  id="home-video-heading"
                  className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl"
                >
                  {siteData.videoSection.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {featuredVideo.caption}
                </p>
                <div className="mt-6">
                  <Link
                    href="/gallery"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#0369A1]/30 bg-white px-4 py-2 text-sm font-semibold text-[#0369A1] transition-colors hover:bg-[#F0F9FF]"
                  >
                    <span>Lihat Galeri Video Lengkap</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-xl border border-[#06B6D4]/30 bg-slate-950 shadow-sm">
                  <video
                    src={featuredVideo.src}
                    poster={featuredVideo.poster}
                    controls
                    muted
                    playsInline
                    preload="none"
                    aria-label={featuredVideo.title}
                    className="aspect-video w-full bg-slate-950 object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* H1. Section Lokasi Kami (Google Maps Embed & Petunjuk Arah) */}
      <LokasiKamiSection
        address={profile?.address}
        plusCode={profile?.plusCode}
        mapsUrl={profile?.mapsUrl}
      />

      {/* H2. Ajakan Berkunjung (Visit Us CTA) */}
      <section className="border-t border-slate-200 bg-gradient-to-r from-[#0C4A6E] via-[#0369A1] to-[#0D9488] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDE68A]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Siap Berlibur Bersama Keluarga?</span>
              </div>
              <h2 className="mt-2 text-balance font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Kunjungi {profile?.siteName || 'Taman Tuk Sewu'}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 text-sm text-white/95 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#67E8F9]" aria-hidden="true" />
                  <span>
                    {profile?.address || 'Alamat lengkap dapat dilihat di halaman Kunjungi Kami'}
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" aria-hidden="true" />
                  <span>
                    {primaryHours
                      ? `${primaryHours.dayLabel}: ${primaryHours.hoursLabel}`
                      : 'Cek jadwal operasional di halaman Harga Tiket'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <a
                href={profile?.mapsUrl || siteData.contact.mapsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#FBBF24] whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Buka Petunjuk Arah</span>
              </a>
              <Link
                href="/visit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                Kontak &amp; Rute
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
