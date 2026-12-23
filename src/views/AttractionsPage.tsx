'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { siteData } from '../data/siteData';
import { MediaFrame } from '../components/MediaFrame';

type ZoneFilter = 'all' | 'water' | 'playground' | 'program';

const FILTER_OPTIONS: { id: ZoneFilter; label: string }[] = [
  { id: 'all', label: 'Semua Wahana' },
  { id: 'water', label: 'Wahana Air & Kolam' },
  { id: 'playground', label: 'Area Bermain Anak' },
  { id: 'program', label: 'Les Renang' },
];

export function AttractionsPage() {
  const [activeFilter, setActiveFilter] = useState<ZoneFilter>('all');

  const filteredAttractions =
    activeFilter === 'all'
      ? siteData.attractions
      : siteData.attractions.filter((item) => item.zoneType === activeFilter);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header Halaman */}
      <header className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold text-[#0369A1]">Wahana &amp; Aktivitas</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Wahana Air Mata Air &amp; Area Bermain Anak
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Temukan beragam keseruan di Taman Tuk Sewu—mulai dari kolam renang mata air pegunungan
          tanpa kaporit, ember tumpah, area bermain anak, hingga program les renang.
        </p>

        {/* Filter Kategori */}
        <div
          role="tablist"
          aria-label="Filter wahana Taman Tuk Sewu"
          className="mt-6 inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-[#F0F9FF] p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(option.id)}
                className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] ${
                  isSelected
                    ? 'bg-[#0369A1] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Kartu Wahana */}
      <section aria-label="Daftar wahana" className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        {filteredAttractions.map((item) => (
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
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#0D9488]">{item.zoneLabel}</span>
                  <span className="font-mono text-[#475569]">Wahana {item.indexNumber}</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-[#0F172A]">
                  {item.indexNumber}. {item.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.summary}</p>

                <dl className="mt-5 divide-y divide-slate-100 border-t border-slate-200">
                  {item.highlights.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex flex-col justify-between gap-1 py-2.5 text-xs sm:flex-row sm:items-center"
                    >
                      <dt className="font-medium text-[#475569]">{spec.label}</dt>
                      <dd className="font-semibold text-[#0F172A]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Panduan Keselamatan */}
      <section className="mt-14 rounded-xl border border-[#10B981]/30 bg-gradient-to-br from-[#ECFDF5] via-[#ECFEFF]/50 to-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[#059669]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Imbauan Keselamatan &amp; Kenyamanan Keluarga
              </h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#475569]">
              {siteData.safetyGuidelines.generalRules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#06B6D4]" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs font-semibold text-[#0369A1]">
              {siteData.safetyGuidelines.waterNote}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/facilities"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              Lihat 8 Fasilitas
            </Link>
            <Link
              href="/tickets"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C4A6E] whitespace-nowrap"
            >
              Cek Harga Tiket
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
