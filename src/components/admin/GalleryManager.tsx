'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Upload, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { deleteGalleryAction, upsertGalleryAction, type ActionResult } from '@/app/admin/actions';
import type { Database } from '@/src/types/supabase';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';

type GalleryRow = Database['public']['Tables']['gallery']['Row'];

function isVideoUrl(url: string) {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url);
}

export function GalleryManager({
  initialRows,
  canCreate,
  canUpdate,
  canDelete,
}: {
  initialRows: GalleryRow[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<GalleryRow | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);

  function openCreate() {
    setEditing(null);
    setTitle('');
    setDescription('');
    setImageUrl('');
    setDisplayOrder(String(initialRows.length + 1));
    setIsActive(true);
    setShowForm(true);
    setFeedback(null);
  }

  function openEdit(row: GalleryRow) {
    setEditing(row);
    setTitle(row.title ?? '');
    setDescription(row.description ?? '');
    setImageUrl(row.image_url);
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
      const path = `gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('tuksewu-media').upload(path, file);
      if (error) {
        setFeedback({
          ok: false,
          message: `Upload gagal (${error.message}). Pastikan bucket 'tuksewu-media' sudah tersedia atau isi URL media secara manual.`,
        });
        return;
      }
      const { data } = supabase.storage.from('tuksewu-media').getPublicUrl(path);
      setImageUrl(data.publicUrl);
      setFeedback({ ok: true, message: 'Media berhasil diunggah ke Supabase Storage.' });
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
      fd.set('title', title);
      fd.set('description', description);
      fd.set('image_url', imageUrl);
      fd.set('display_order', displayOrder);
      fd.set('is_active', String(isActive));
      const res = await upsertGalleryAction(fd);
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
          Total <strong>{initialRows.length}</strong> item galeri di tabel <code className="font-mono text-xs">gallery</code>.
        </p>
        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Galeri</span>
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
              {editing ? 'Edit Konten Galeri' : 'Tambah Foto / Video Galeri'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">Judul Konten</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Wahana Ember Tumpah"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-[#0F172A]">URL Foto / Video *</label>
              <input
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/gallery/ember-tumpah.jpg atau URL Storage"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-[#0F172A]">Upload ke Storage</label>
              <label className="mt-1 flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-[#0369A1] hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploading ? 'Mengunggah...' : 'Pilih Foto/Video'}</span>
                <input
                  type="file"
                  accept="image/*,video/*"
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

          {imageUrl && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-xs font-semibold text-[#475569]">Pratinjau Media:</p>
              {isVideoUrl(imageUrl) ? (
                <video src={imageUrl} controls className="max-h-48 rounded-lg bg-slate-900" />
              ) : (
                <img src={imageUrl} alt={title || 'Preview'} className="max-h-48 rounded-lg object-contain" />
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">Deskripsi / Keterangan</label>
            <textarea
              rows={2}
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
            <span>Aktif tampil di website publik</span>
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
              <span>{saving ? 'Menyimpan...' : 'Simpan Konten'}</span>
            </button>
          </div>
        </form>
      )}

      {initialRows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
          Tabel <code className="font-mono text-xs">gallery</code> di Supabase saat ini masih kosong.
          Saat kosong, website publik menampilkan foto dan video lokal Taman Tuk Sewu secara otomatis.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {initialRows.map((row) => (
            <article key={row.id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="aspect-[4/3] bg-slate-100">
                {isVideoUrl(row.image_url) ? (
                  <video src={row.image_url} controls className="h-full w-full bg-slate-900 object-contain" />
                ) : (
                  <img
                    src={row.image_url}
                    alt={row.title ?? 'Galeri Taman Tuk Sewu'}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-400">Urutan {row.display_order ?? 0}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        row.is_active !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.is_active !== false ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-bold text-[#0F172A]">
                    {row.title || 'Tanpa Judul'}
                  </h3>
                  {row.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#475569]">{row.description}</p>
                  )}
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  {canUpdate && (
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0369A1]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                  )}
                  {canDelete && (
                    <ConfirmDeleteButton
                      itemName={row.title || 'item galeri ini'}
                      onConfirm={async () => {
                        const res = await deleteGalleryAction(row.id);
                        setFeedback(res);
                        if (res.ok) router.refresh();
                      }}
                    />
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
