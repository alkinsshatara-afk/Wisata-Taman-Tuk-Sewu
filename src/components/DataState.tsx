import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({
  message = 'Memuat data dari Supabase...',
  compact = false,
}: {
  message?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center rounded-xl border border-[#06B6D4]/25 bg-gradient-to-br from-[#F0F9FF] to-[#ECFEFF]/60 text-center ${
        compact ? 'px-4 py-6' : 'px-6 py-12'
      }`}
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#0369A1]" aria-hidden="true" />
      <p className="mt-2.5 text-sm font-medium text-[#0C4A6E]">{message}</p>
    </div>
  );
}

export function ErrorState({
  title = 'Gagal memuat data dari database',
  message,
  onRetry,
  compact = false,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  compact?: boolean;
}) {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-[#F97316]/35 bg-gradient-to-br from-[#FFF7ED] to-white ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#EA580C]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-sm font-bold text-[#0F172A]">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">{message}</p>
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0C4A6E] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  title = 'Belum ada data tersedia',
  description = 'Data pada tabel ini masih kosong atau belum dipublikasikan di Supabase.',
  compact = false,
}: {
  title?: string;
  description?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#F8FAFC] text-center ${
        compact ? 'px-4 py-6' : 'px-6 py-12'
      }`}
    >
      <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#475569]">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="font-display text-sm font-bold text-[#0F172A]">{title}</p>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-[#475569]">{description}</p>
    </div>
  );
}
