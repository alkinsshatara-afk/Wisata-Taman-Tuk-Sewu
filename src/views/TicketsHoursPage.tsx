'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Banknote, Clock, Info, Minus, Plus } from 'lucide-react';
import { useTukSewuData } from '../context/TukSewuDataContext';
import { siteData } from '../data/siteData';
import { formatIdrPrice } from '../services/tukSewuService';
import { DraftTag } from '../components/DraftTag';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

export function TicketsHoursPage() {
  const { ticket_prices, operating_hours, refetchTable } = useTukSewuData();
  const [counts, setCounts] = useState<Record<string, number>>({});

  const numericTiers = ticket_prices.data.filter((t) => t.priceIdr !== null);

  const getCount = (id: string, index: number) => {
    if (counts[id] !== undefined) {
      return counts[id];
    }
    return index === 0 ? 2 : index === 1 ? 1 : 0;
  };

  const updateCount = (id: string, delta: number, defaultValue: number) => {
    setCounts((prev) => {
      const current = prev[id] ?? defaultValue;
      return {
        ...prev,
        [id]: Math.max(0, Math.min(50, current + delta)),
      };
    });
  };

  const estimasiTotal = numericTiers.reduce((acc, tier, idx) => {
    const qty = getCount(tier.id, idx);
    return acc + qty * (tier.priceIdr ?? 0);
  }, 0);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header Halaman */}
      <header className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold text-[#0369A1]">Harga Tiket &amp; Jam Buka</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Informasi Tiket Masuk &amp; Pembayaran Tunai di Loket
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Seluruh pembelian tiket masuk Taman Tuk Sewu dilakukan secara langsung di loket lokasi
          menggunakan uang tunai (Rupiah). Website ini tidak melayani pemesanan atau pembayaran
          online.
        </p>
      </header>

      {/* Pemberitahuan Kebijakan Tiket */}
      <div className="mt-8 rounded-xl border border-[#06B6D4]/30 bg-gradient-to-r from-[#ECFEFF] to-[#F0F9FF] p-5">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0369A1]" aria-hidden="true" />
          <div className="text-sm leading-relaxed text-[#0F172A]">
            <p className="font-semibold text-[#0C4A6E]">
              Pembelian Langsung di Loket (Tanpa Booking Online)
            </p>
            <p className="mt-1 text-[#475569]">
              Pengunjung cukup datang langsung sesuai jam operasional dan membayar tiket masuk secara
              tunai di loket pintu masuk Taman Tuk Sewu.
            </p>
          </div>
        </div>
      </div>

      {/* Daftar Harga Tiket + Kalkulator Estimasi Tunai */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Daftar Harga Tiket (Supabase ticket_prices) */}
        <section className="lg:col-span-7" aria-labelledby="ticket-rates-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="ticket-rates-heading" className="font-display text-2xl font-bold text-[#0F172A]">
              Daftar Harga Tiket Masuk
            </h2>
            <DraftTag label="Data Supabase · Tunai di Loket" tone="confirmed" />
          </div>

          <div className="mt-4 space-y-4">
            {ticket_prices.loading ? (
              <LoadingState message="Memuat daftar harga tiket dari Supabase..." />
            ) : ticket_prices.error ? (
              <ErrorState
                message={ticket_prices.error}
                onRetry={() => void refetchTable('ticket_prices')}
              />
            ) : ticket_prices.data.length === 0 ? (
              <EmptyState
                title="Harga tiket belum tersedia"
                description="Tabel ticket_prices di Supabase masih kosong atau belum dipublikasikan."
              />
            ) : (
              ticket_prices.data.map((tier, idx) => (
                <div
                  key={tier.id}
                  className={`rounded-xl border p-6 ${
                    idx % 2 === 0
                      ? 'border-[#0369A1]/25 bg-gradient-to-br from-[#F0F9FF] to-white'
                      : 'border-[#06B6D4]/30 bg-gradient-to-br from-[#ECFEFF] to-white'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">{tier.name}</h3>
                      {tier.criteria && (
                        <p className="mt-1 text-sm text-[#475569]">{tier.criteria}</p>
                      )}
                    </div>
                    <div className="sm:text-right">
                      <p className="font-mono text-2xl font-bold tabular-nums text-[#0C4A6E]">
                        {tier.formattedPrice}
                      </p>
                      <p className="text-xs text-[#475569]">{tier.unit}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3">
                    <p className="text-xs text-[#475569]">{tier.notes}</p>
                    <DraftTag label="Tarif Resmi · Tunai di Loket" tone="confirmed" />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Kalkulator Estimasi Uang Tunai */}
        <aside className="lg:col-span-5" aria-labelledby="cash-estimator-heading">
          <div className="rounded-xl border border-[#F59E0B]/35 bg-gradient-to-br from-[#FFFBEB] via-white to-[#ECFEFF]/40 p-6">
            <div className="flex items-center gap-2 text-[#D97706]">
              <Banknote className="h-5 w-5" aria-hidden="true" />
              <h2 id="cash-estimator-heading" className="font-display text-lg font-bold text-[#0F172A]">
                Hitung Estimasi Uang Tunai
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              Alat bantu hitung persiapan uang tunai untuk rombongan keluarga. Tidak melakukan
              pemesanan maupun transaksi online.
            </p>

            {ticket_prices.loading ? (
              <div className="mt-6">
                <LoadingState compact message="Menyiapkan kalkulator tarif..." />
              </div>
            ) : ticket_prices.error || numericTiers.length === 0 ? (
              <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4 text-xs text-[#475569]">
                Kalkulator estimasi akan otomatis aktif setelah data tarif tiket berhasil dimuat
                dari tabel <code className="font-mono text-[#0369A1]">ticket_prices</code>.
              </div>
            ) : (
              <>
                <div className="mt-6 space-y-4">
                  {numericTiers.map((tier, idx) => {
                    const defaultQty = idx === 0 ? 2 : idx === 1 ? 1 : 0;
                    const qty = getCount(tier.id, idx);
                    return (
                      <div
                        key={tier.id}
                        className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">{tier.name}</p>
                          <p className="font-mono text-xs tabular-nums text-[#0369A1]">
                            {tier.formattedPrice} / {tier.unit}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Kurangi jumlah ${tier.name}`}
                            onClick={() => updateCount(tier.id, -1, defaultQty)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] transition-colors hover:bg-[#F0F9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums text-[#0F172A]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah jumlah ${tier.name}`}
                            onClick={() => updateCount(tier.id, 1, defaultQty)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] transition-colors hover:bg-[#F0F9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 border-t border-slate-200 pt-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-medium text-[#475569]">Perkiraan Total Tunai</span>
                    <span className="font-mono text-2xl font-bold tabular-nums text-[#0C4A6E]">
                      {formatIdrPrice(estimasiTotal)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                    Hanya perkiraan tiket masuk (di luar jajan kantin, parkir, atau keperluan
                    tambahan di lokasi). Dibayar tunai langsung di loket Taman Tuk Sewu.
                  </p>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Jam Operasional (Supabase operating_hours) & Langkah Kedatangan */}
      <div className="mt-14 grid grid-cols-1 gap-8 border-t border-slate-200 pt-12 lg:grid-cols-12">
        <section className="lg:col-span-6" aria-labelledby="hours-heading">
          <div className="flex items-center gap-2 text-[#0369A1]">
            <Clock className="h-5 w-5" aria-hidden="true" />
            <h2 id="hours-heading" className="font-display text-2xl font-bold text-[#0F172A]">
              Jam Operasional
            </h2>
          </div>

          <div className="mt-5">
            {operating_hours.loading ? (
              <LoadingState message="Memuat jam operasional dari Supabase..." />
            ) : operating_hours.error ? (
              <ErrorState
                message={operating_hours.error}
                onRetry={() => void refetchTable('operating_hours')}
              />
            ) : operating_hours.data.length === 0 ? (
              <EmptyState
                title="Jam operasional belum tersedia"
                description="Tabel operating_hours di Supabase masih kosong."
              />
            ) : (
              <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-[#10B981]/30 bg-gradient-to-br from-[#ECFDF5] to-white">
                {operating_hours.data.map((item) => (
                  <div key={item.id} className="p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-[#0F172A]">{item.dayLabel}</h3>
                      <span className="font-mono text-lg font-bold tabular-nums text-[#059669]">
                        {item.hoursLabel}
                      </span>
                    </div>
                    {item.notes && (
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">{item.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-6" aria-labelledby="arrival-policy-heading">
          <h2 id="arrival-policy-heading" className="font-display text-2xl font-bold text-[#0F172A]">
            Cara Berkunjung &amp; Membeli Tiket
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            {siteData.paymentPolicy.onlineBookingNotice}
          </p>

          <div className="mt-5 space-y-3">
            {siteData.paymentPolicy.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <span className="font-mono text-sm font-bold tabular-nums text-[#0369A1]">
                  {step.stepNumber}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href="/visit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C4A6E]"
            >
              Lihat Alamat &amp; Google Maps
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
