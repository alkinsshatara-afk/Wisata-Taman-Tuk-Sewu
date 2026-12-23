'use client';

import { useEffect, useMemo, useState } from 'react';
import { Film, Maximize2, X } from 'lucide-react';
import { useTukSewuData } from '../context/TukSewuDataContext';
import { siteData } from '../data/siteData';
import type { GalleryRecord } from '../types/database';
import { MediaFrame } from '../components/MediaFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

export function GalleryPage() {
  const { gallery, social_links, refetchTable } = useTukSewuData();
  const [filter, setFilter] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<GalleryRecord | null>(null);

  const fallbackImageItems: GalleryRecord[] = useMemo(
    () =>
      siteData.gallery
        .filter((item) => Boolean(item.imageSrc))
        .map((item, idx) => ({
          id: item.id,
          title: item.title,
          category: item.categoryLabel,
          mediaType: 'image',
          imageUrl: item.imageSrc,
          caption: item.caption,
          sortOrder: idx + 1,
        })),
    []
  );

  const imageItems = useMemo(() => {
    const dbImages = gallery.data.filter((item) => item.mediaType !== 'video');
    return dbImages.length > 0 ? dbImages : fallbackImageItems;
  }, [gallery.data, fallbackImageItems]);

  const dbVideoItems = useMemo(
    () => gallery.data.filter((item) => item.mediaType === 'video' && item.imageUrl),
    [gallery.data]
  );

  const resolvedVideos = useMemo(() => {
    if (dbVideoItems.length > 0) {
      return dbVideoItems.map((video) => ({
        id: video.id,
        title: video.title,
        caption: video.caption || '',
        src: video.imageUrl || '',
        poster: siteData.branding.heroPhotoSrc,
        durationLabel: 'Video',
      }));
    }
    return siteData.videos;
  }, [dbVideoItems]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(imageItems.map((i) => i.category).filter(Boolean)));
    return ['all', ...unique];
  }, [imageItems]);

  const filteredImages =
    filter === 'all' ? imageItems : imageItems.filter((item) => item.category === filter);

  const instagramLink = social_links.data.find((item) =>
    item.platform.toLowerCase().includes('instagram')
  );
  const tiktokLink = social_links.data.find((item) =>
    item.platform.toLowerCase().includes('tiktok')
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    if (selectedItem) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <header className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold text-[#0369A1]">Galeri</p>
        <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Galeri Foto &amp; Video Taman Tuk Sewu
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#475569]">
          Dokumentasi foto dan video asli suasana Taman Tuk Sewu di Desa Susukan, Kecamatan
          Sumbang, Kabupaten Banyumas.
        </p>

        {/* Filter Kategori Dinamis */}
        {!gallery.loading && !gallery.error && imageItems.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter galeri foto"
            className="mt-6 inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-[#F0F9FF] p-1"
          >
            {categories.map((cat) => {
              const isSelected = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setFilter(cat)}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] ${
                    isSelected
                      ? 'bg-[#0369A1] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {cat === 'all' ? 'Semua Foto' : cat}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Grid Galeri Foto dari Supabase */}
      <section aria-label="Galeri foto" className="mt-10">
        {gallery.loading ? (
          <LoadingState message="Memuat galeri foto dari Supabase..." />
        ) : gallery.error ? (
          <ErrorState
            message={gallery.error}
            onRetry={() => void refetchTable('gallery')}
          />
        ) : filteredImages.length === 0 ? (
          <EmptyState
            title="Belum ada foto di galeri"
            description="Tabel gallery di Supabase belum memiliki foto pada kategori ini."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredImages.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => item.imageUrl && setSelectedItem(item)}
                    className="block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
                    aria-label={`Lihat detail foto ${item.title}`}
                  >
                    <MediaFrame
                      src={item.imageUrl}
                      alt={item.title}
                      title={item.title}
                      isPlaceholder={false}
                      frameLabel="URL foto belum tersedia"
                      objectFit={item.id === 'gal-gerbang' ? 'contain' : 'cover'}
                      aspectClassName="aspect-[4/3]"
                    />
                  </button>
                  {item.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      aria-label={`Perbesar foto ${item.title}`}
                      className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/40 bg-[#0C4A6E]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#0C4A6E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold text-[#0D9488]">{item.category}</p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#0F172A]">
                      {item.title}
                    </h2>
                    {item.caption && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Bagian Video & Media Sosial */}
      <section className="mt-16 border-t border-slate-200 pt-12" aria-labelledby="video-section-heading">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#0D9488]">Video &amp; Media Sosial</p>
          <h2 id="video-section-heading" className="mt-1.5 font-display text-2xl font-bold text-[#0F172A]">
            Cuplikan Video &amp; Kanal Resmi
          </h2>
        </div>

        {resolvedVideos.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {resolvedVideos.map((video) => (
              <div
                key={video.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <video
                  src={video.src}
                  poster={video.poster}
                  controls
                  muted
                  playsInline
                  preload="none"
                  aria-label={video.title}
                  className="aspect-video w-full bg-slate-900 object-contain"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#0F172A]">
                      {video.title}
                    </h3>
                    <span className="font-mono text-xs font-medium text-[#0369A1]">
                      {video.durationLabel}
                    </span>
                  </div>
                  {video.caption && (
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{video.caption}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-xl border border-[#06B6D4]/25 bg-gradient-to-br from-[#F0F9FF] via-[#ECFEFF] to-[#ECFDF5] px-6 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#0369A1]/20 bg-white text-[#0369A1]">
              <Film className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display text-base font-bold text-[#0F172A]">
              Lihat Video Kegiatan Terbaru di Media Sosial Resmi
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#475569]">
              Video yang ditambahkan ke tabel <code className="font-mono text-[#0369A1]">gallery</code>{' '}
              akan muncul di sini secara otomatis.
            </p>
            {(instagramLink || tiktokLink) && (
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {instagramLink && (
                  <a
                    href={instagramLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0C4A6E]"
                  >
                    Instagram {instagramLink.value}
                  </a>
                )}
                {tiktokLink && (
                  <a
                    href={tiktokLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B]"
                  >
                    TikTok {tiktokLink.value}
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Modal Pratinjau Foto (Lightbox) */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/85 p-4 backdrop-blur-xs"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-slate-700 bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <p className="text-xs font-medium text-[#0369A1]">{selectedItem.category}</p>
                <h2 id="lightbox-title" className="font-display text-base font-bold text-[#0F172A]">
                  {selectedItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Tutup pratinjau foto"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <MediaFrame
              src={selectedItem.imageUrl}
              alt={selectedItem.title}
              title={selectedItem.title}
              isPlaceholder={false}
              objectFit="contain"
              eager
              aspectClassName="aspect-[4/3] sm:aspect-[16/10] max-h-[70vh]"
            />
            {selectedItem.caption && (
              <div className="border-t border-slate-200 bg-[#F8FAFC] px-5 py-3 text-xs text-[#475569]">
                {selectedItem.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
