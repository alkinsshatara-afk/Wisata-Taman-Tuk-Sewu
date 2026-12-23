import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Taman Tuk Sewu — Kolam Renang Mata Air & Area Bermain Anak Banyumas',
  description:
    'Website resmi wisata keluarga Taman Tuk Sewu di Desa Susukan, Sumbang, Banyumas. Nikmati kolam renang mata air pegunungan tanpa kaporit, ember tumpah, area bermain anak, dan fasilitas lengkap.',
  icons: {
    icon: '/images/branding/logo-taman-tuk-sewu.jpg',
  },
  openGraph: {
    title: 'Taman Tuk Sewu — Kolam Renang Mata Air & Area Bermain Anak',
    description:
      'Informasi lengkap wisata keluarga Taman Tuk Sewu Sumbang, Banyumas: wahana, fasilitas, harga tiket masuk tunai di lokasi, jam buka, dan peta lokasi.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-[#0F172A] antialiased selection:bg-[#06B6D4]/25 selection:text-[#0C4A6E]">
        {children}
      </body>
    </html>
  );
}
