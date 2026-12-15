import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { siteData } from '../data/siteData';
import { MediaFrame } from './MediaFrame';

interface LokasiKamiSectionProps {
  address?: string | null;
  plusCode?: string | null;
  mapsUrl?: string | null;
  compactHeader?: boolean;
}

/**
 * Section khusus "Lokasi Kami" dengan Google Maps embed responsif dan tombol "Buka Petunjuk Arah"
 * menuju tautan resmi Taman Tuk Sewu.
 */
export function LokasiKamiSection({
  address,
  plusCode,
  mapsUrl,
  compactHeader = false,
}: LokasiKamiSectionProps) {
  const resolvedAddress = address || siteData.contact.address;
  const resolvedPlusCode = plusCode || siteData.contact.plusCode;
  const resolvedMapsUrl = mapsUrl || siteData.contact.mapsDirectUrl;

  return (
    <section
      id="lokasi-kami"
      aria-labelledby="lokasi-kami-heading"
      className="border-t border-slate-200 bg-gradient-to-br from-[#F0F9FF]/70 via-white to-[#ECFDF5]/60"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#0369A1]">Peta &amp; Akses Menuju Wisata</p>
            <h2
              id="lokasi-kami-heading"
              className={`mt-1.5 font-display font-bold tracking-tight text-[#0F172A] ${
                compactHeader ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              Lokasi Kami
            </h2>
          </div>
          <a
            href={resolvedMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            <span>Buka Petunjuk Arah</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-90" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Peta Google Maps Embed */}
          <div className="overflow-hidden rounded-xl border border-[#0369A1]/20 bg-white shadow-xs lg:col-span-7">
            <div className="relative h-full min-h-[300px] w-full sm:min-h-[360px] lg:min-h-[400px]">
              <iframe
                title="Peta Google Maps Wisata Air Taman Tuk Sewu"
                src={siteData.contact.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full w-full min-h-[300px] border-0 sm:min-h-[360px] lg:min-h-[400px]"
              />
            </div>
          </div>

          {/* Info Alamat & Patokan Pintu Masuk */}
          <div className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E0F2FE] text-[#0369A1]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    Wisata Air Taman Tuk Sewu &amp; Playground
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">{resolvedAddress}</p>
                  {resolvedPlusCode && (
                    <p className="mt-1.5 font-mono text-xs font-medium text-[#0369A1]">
                      Plus Code: {resolvedPlusCode}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-[#0D9488]">
                  Patokan Tampak Depan Pintu Masuk
                </p>
                <MediaFrame
                  src={siteData.branding.entranceBannerSrc}
                  alt={siteData.branding.entranceBannerAlt}
                  objectFit="contain"
                  aspectClassName="aspect-[16/7]"
                  className="rounded-lg border border-slate-200"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <a
                href={resolvedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#FBBF24]"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Buka Petunjuk Arah di Google Maps</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
