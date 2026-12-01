import { CheckCircle2, Clock, Info } from 'lucide-react';

interface DraftTagProps {
  label: string;
  tone?: 'draft' | 'pending' | 'confirmed' | 'warm';
  className?: string;
}

/**
 * Penanda status berbentuk label persegi rapi (tanpa pill/kapsul)
 * dengan ikon fungsional yang jelas untuk aksesibilitas.
 */
export function DraftTag({ label, tone = 'confirmed', className = '' }: DraftTagProps) {
  const styles = {
    draft: 'border-[#0369A1]/25 bg-[#E0F2FE]/60 text-[#0C4A6E]',
    pending: 'border-slate-300 bg-[#F8FAFC] text-[#475569]',
    confirmed: 'border-[#10B981]/30 bg-[#ECFDF5] text-[#065F46]',
    warm: 'border-[#F59E0B]/35 bg-[#FEF3C7]/70 text-[#92400E]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap ${styles[tone]} ${className}`}
    >
      {tone === 'confirmed' && (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
      )}
      {tone === 'draft' && (
        <Clock className="h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
      )}
      {(tone === 'pending' || tone === 'warm') && (
        <Info className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}
