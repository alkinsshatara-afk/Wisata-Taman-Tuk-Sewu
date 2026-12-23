'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  deleteTicketPriceAction,
  upsertTicketPriceAction,
  type ActionResult,
} from '@/app/admin/actions';
import type { Database } from '@/src/types/supabase';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';

type TicketRow = Database['public']['Tables']['ticket_prices']['Row'];

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function TicketsManager({
  initialRows,
  canCreate,
  canUpdate,
  canDelete,
}: {
  initialRows: TicketRow[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<TicketRow | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [label, setLabel] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('Harga tiket masuk');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);

  function openCreate() {
    setEditing(null);
    setLabel('');
    setPrice('10000');
    setDescription('Harga tiket masuk');
    setIsActive(true);
    setShowForm(true);
    setFeedback(null);
  }

  function openEdit(row: TicketRow) {
    setEditing(row);
    setLabel(row.label);
    setPrice(String(row.price));
    setDescription(row.description ?? '');
    setIsActive(row.is_active !== false);
    setShowForm(true);
    setFeedback(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.set('id', editing?.id ?? '');
      fd.set('label', label);
      fd.set('price', price);
      fd.set('description', description);
      fd.set('is_active', String(isActive));
      const res = await upsertTicketPriceAction(fd);
      setFeedback(res);
      if (res.ok) {
        setShowForm(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#475569]">
          Informasi harga tiket untuk ditampilkan di website publik (pembayaran tunai di loket).
        </p>
        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Kategori Tiket</span>
          </button>
        )}
      </div>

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

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[#0369A1]/30 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              {editing ? `Edit Tarif: ${editing.label}` : 'Tambah Kategori Tiket Baru'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Kategori Pengunjung *</label>
              <input
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Contoh: Usia 10 tahun ke atas"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Harga (Rupiah) *</label>
              <input
                required
                type="number"
                min={0}
                step={500}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">Keterangan / Catatan</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#0F172A]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
            <span>Aktif (ditampilkan di website publik)</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#475569]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{saving ? 'Menyimpan...' : 'Simpan Harga Tiket'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#475569]">
            <tr>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Nominal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialRows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#0F172A]">{row.label}</p>
                  {row.description && <p className="text-xs text-[#475569]">{row.description}</p>}
                </td>
                <td className="px-4 py-3 font-mono font-bold text-[#0369A1]">
                  {formatRupiah(Number(row.price))}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      row.is_active !== false
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {row.is_active !== false ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {canUpdate && (
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#F0F9FF]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                    {canDelete && (
                      <ConfirmDeleteButton
                        itemName={row.label}
                        onConfirm={async () => {
                          const res = await deleteTicketPriceAction(row.id);
                          setFeedback(res);
                          if (res.ok) router.refresh();
                        }}
                      />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
