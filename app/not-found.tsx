import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold text-[#0369A1]">404 · Halaman Tidak Ditemukan</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
        Halaman yang Anda cari tidak tersedia
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#475569]">
        Silakan kembali ke halaman beranda Taman Tuk Sewu untuk melihat informasi wisata resmi.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C4A6E]"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
