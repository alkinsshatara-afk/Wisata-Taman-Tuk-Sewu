'use client';

import Link from 'next/link';
import { ArrowRight, Droplets, History, MapPin, Sparkles } from 'lucide-react';
import { useTukSewuData } from '../context/TukSewuDataContext';
import { siteData } from '../data/siteData';
import { MediaFrame } from '../components/MediaFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

export function AboutPage() {
  const { site_profile, refetchTable } = useTukSewuData();
  const profile = site_profile.data;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <header className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold text-[#0369A1]">Tentang Kami</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Profil &amp; Sejarah {profile?.siteName || 'Taman Tuk Sewu'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Informasi profil resmi destinasi wisata yang diambil langsung dari tabel{' '}
          <code className="font-mono text-xs text-[#0369A1]">site_profile</code> di Supabase.
        </p>
      </header>

      <div className="mt-10">
        {site_profile.loading ? (
          <LoadingState message="Memuat profil Taman Tuk Sewu dari Supabase..." />
        ) : site_profile.error ? (
          <ErrorState
            message={site_profile.error}
            onRetry={() => void refetchTable('site_profile')}
          />
        ) : !profile ? (
          <EmptyState
            title="Data profil belum tersedia"
            description="Tabel site_profile di Supabase belum memiliki data yang dipublikasikan."
          />
        ) : (
          <>
            {/* Profil + Foto Pendukung */}
            <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div className="space-y-6">
                  <div className="rounded-xl border border-[#0369A1]/20 bg-[#F0F9FF]/60 p-6">
                    <div className="flex items-center gap-2 text-[#0369A1]">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                      <h2 className="font-display text-xl font-bold text-[#0F172A]">
                        01. Profil Destinasi Wisata
                      </h2>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                      {profile.description || profile.tagline}
                    </p>
                    {profile.address && (
                      <p className="mt-3 border-t border-[#0369A1]/15 pt-3 text-xs font-medium text-[#0C4A6E]">
                        Lokasi: {profile.address}
                        {profile.plusCode ? ` (Plus Code: ${profile.plusCode})` : ''}
                      </p>
                    )}
                  </div>

                  {profile.originStory && (
                    <div className="rounded-xl border border-[#06B6D4]/25 bg-[#ECFEFF]/60 p-6">
                      <div className="flex items-center gap-2 text-[#0D9488]">
                        <Droplets className="h-5 w-5" aria-hidden="true" />
                        <h2 className="font-display text-xl font-bold text-[#0F172A]">
                          02. Asal-Usul Nama
                        </h2>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                        {profile.originStory}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/attractions"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                  >
                    <span>Jelajahi Wahana</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/visit"
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0369A1] hover:bg-[#F0F9FF]"
                  >
                    Lokasi &amp; Rute
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <MediaFrame
                  src={profile.aboutImageUrl || profile.heroImageUrl || siteData.branding.heroPhotoSrc}
                  alt={
                    profile.aboutImageUrl || profile.heroImageUrl
                      ? siteData.about.imageAlt
                      : siteData.branding.heroPhotoAlt
                  }
                  caption="Dokumentasi asli kawasan Taman Tuk Sewu, Desa Susukan, Sumbang, Banyumas."
                  isPlaceholder={false}
                  aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[360px]"
                  className="h-full rounded-xl border border-[#10B981]/30"
                />
              </div>
            </section>

            {/* Sejarah & Konsep */}
            <section className="mt-14 grid grid-cols-1 gap-6 border-t border-slate-200 pt-12 md:grid-cols-2">
              <article className="rounded-xl border border-[#10B981]/25 bg-gradient-to-br from-[#ECFDF5] to-white p-6">
                <div className="flex items-center gap-2 text-[#059669]">
                  <History className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    Sejarah Pengembangan
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {profile.history || 'Informasi sejarah belum ditambahkan pada database.'}
                </p>
              </article>

              <article className="rounded-xl border border-[#F59E0B]/30 bg-gradient-to-br from-[#FFFBEB] to-white p-6">
                <div className="flex items-center gap-2 text-[#D97706]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    Konsep Wisata Keluarga
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {profile.tagline}
                </p>
              </article>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
