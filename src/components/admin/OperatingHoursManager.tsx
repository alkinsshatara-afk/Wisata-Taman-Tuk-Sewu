'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { upsertOperatingHourAction, type ActionResult } from '@/app/admin/actions';
import type { Database } from '@/src/types/supabase';

type OperatingHourRow = Database['public']['Tables']['operating_hours']['Row'];

const DAY_LABELS: Record<number, string> = {
  0: 'Minggu',
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
};

function trimTime(value: string | null) {
  if (!value) return '07:00';
  return value.slice(0, 5);
}

function DayHourRow({
  dayOfWeek,
  existing,
  canEdit,
  onResult,
}: {
  dayOfWeek: number;
  existing?: OperatingHourRow;
  canEdit: boolean;
  onResult: (res: ActionResult) => void;
}) {
  const router = useRouter();
  const [openTime, setOpenTime] = useState(trimTime(existing?.open_time ?? '07:00:00'));
  const [closeTime, setCloseTime] = useState(trimTime(existing?.close_time ?? '17:00:00'));
  const [isOpen, setIsOpen] = useState(existing ? existing.is_open !== false : true);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.set('id', existing?.id ?? '');
      fd.set('day_of_week', String(dayOfWeek));
      fd.set('open_time', openTime);
      fd.set('close_time', closeTime);
      fd.set('is_open', String(isOpen));
      const res = await upsertOperatingHourAction(fd);
      onResult(res);
      if (res.ok) router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-[110px]">
        <p className="font-display text-sm font-bold text-[#0F172A]">{DAY_LABELS[dayOfWeek]}</p>
        <p className="text-xs text-[#475569]">Hari ke-{dayOfWeek}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
          <input
            type="checkbox"
            disabled={!canEdit}
            checked={isOpen}
            onChange={(e) => setIsOpen(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300"
          />
          <span>{isOpen ? 'Buka' : 'Tutup / Libur'}</span>
        </label>

        <div className="flex items-center gap-2 text-xs">
          <input
            type="time"
            disabled={!canEdit || !isOpen}
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs disabled:bg-slate-100"
          />
          <span>–</span>
          <input
            type="time"
            disabled={!canEdit || !isOpen}
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs disabled:bg-slate-100"
          />
        </div>
      </div>

      {canEdit && (
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0C4A6E] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
        </button>
      )}
    </form>
  );
}

export function OperatingHoursManager({
  initialRows,
  canCreate,
  canUpdate,
}: {
  initialRows: OperatingHourRow[];
  canCreate: boolean;
  canUpdate: boolean;
}) {
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const byDay = new Map(initialRows.map((row) => [row.day_of_week, row]));
  const orderedDays = [1, 2, 3, 4, 5, 6, 0];

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="status"
          className={`rounded-lg border p-3.5 text-xs font-medium ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="space-y-3">
        {orderedDays.map((day) => {
          const existing = byDay.get(day);
          const canEdit = existing ? canUpdate : canCreate;
          return (
            <DayHourRow
              key={day}
              dayOfWeek={day}
              existing={existing}
              canEdit={canEdit}
              onResult={setFeedback}
            />
          );
        })}
      </div>
    </div>
  );
}
