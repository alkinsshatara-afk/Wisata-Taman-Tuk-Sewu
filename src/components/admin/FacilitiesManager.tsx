'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Upload, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import {
  deleteFacilityAction,
  upsertFacilityAction,
  type ActionResult,
} from '@/app/admin/actions';
import type { Database } from '@/src/types/supabase';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';

type FacilityRow = Database['public']['Tables']['facilities']['Row'];

export function FacilitiesManager({
  initialRows,
  canCreate,
  canUpdate,
  canDelete,
}: {
  initialRows: FacilityRow[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<FacilityRow | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);

  function openCreate() {
    setEditing(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setDisplayOrder(String(initialRows.length + 1));
    setIsActive(true);
    setShowForm(true);
    setFeedback(null);
  }

  function openEdit(row: FacilityRow) {
    setEditing(row);
    setName(row.name);
    setDescription(row.description ?? '');
    setImageUrl(row.image_url ?? '');
    setDisplayOrder(String(row.display_order ?? 0));
    setIsActive(row.is_active !== false);
    setShowForm(true);
    setFeedback(null);
  }

  async function handleFileUpload(file: File) {
    setUploading(true);
    setFeedback(null);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop() || 'jpg';
      const filePath = `facilities/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('tuksewu-media').upload(filePath, file, {
        upsert: false,
      });
      if (error) {
        setFeedback({
          ok: false,
          message: `Upload ke Supabase Storage gagal (${error.message}). Pastikan bucket 'tuksewu-media' sudah dibuat atau masukkan URL gambar langsung.`,
        });
        return;
      }
      const { data } = supabase.storage.from('tuksewu-media').getPublicUrl(filePath);
      setImageUrl(data.publicUrl);
      setFeedback({ ok: true, message: 'Foto berhasil diunggah ke Supabase Storage.' });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.set('id', editing?.id ?? '');
      fd.set('name', name);
      fd.set('description', description);
      fd.set('image_url', imageUrl);
      fd.set('display_order', displayOrder);
      fd.set('is_active', String(isActive));
      const res = await upsertFacilityAction(fd);
      setFeedback(res);
      if (res.ok) {
        setShowForm(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: FacilityRow) {
    const res = await deleteFacilityAction(row.id);
    setFeedback(res);
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#475569]">
          Total <strong>{initialRows.length}</strong> fasilitas terdaftar di database.
        </p>
        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Fasilitas</span>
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
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#0369A1]/30 bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              {editing ? `Edit Fasilitas: ${editing.name}` : 'Tambah Fasilitas Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">Nama Fasilitas *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Urutan Tampil</label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">Deskripsi</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-[#0F172A]">
                URL Gambar (opsional)
              </label>
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/facilities/kantin.jpg atau https://..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Atau Upload Gambar
              </label>
              <label className="mt-1 flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-[#0369A1] hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploading ? 'Mengunggah...' : 'Pilih File'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFileUpload(f);
                  }}
                />
              </label>
            </div>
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
              disabled={saving || uploading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{saving ? 'Menyimpan...' : 'Simpan Fasilitas'}</span>
            </button>
          </div>
        </form>
      )}

      {initialRows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
          Belum ada data fasilitas pada database.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#475569]">
              <tr>
                <th className="px-4 py-3">Urutan</th>
                <th className="px-4 py-3">Fasilitas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {row.display_order ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0F172A]">{row.name}</p>
                    {row.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#475569]">{row.description}</p>
                    )}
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
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      )}
                      {canDelete && (
                        <ConfirmDeleteButton
                          itemName={row.name}
                          onConfirm={() => handleDelete(row)}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
