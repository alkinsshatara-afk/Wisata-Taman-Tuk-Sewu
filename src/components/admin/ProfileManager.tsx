'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Save } from 'lucide-react';
import { saveSiteProfileAction, type ActionResult } from '@/app/admin/actions';
import type { Database } from '@/src/types/supabase';

type SiteProfileRow = Database['public']['Tables']['site_profile']['Row'];

export function ProfileManager({
  initialProfile,
  canEdit,
}: {
  initialProfile: SiteProfileRow | null;
  canEdit: boolean;
}) {
  const [name, setName] = useState(initialProfile?.name ?? 'Taman Tuk Sewu');
  const [category, setCategory] = useState(initialProfile?.category ?? '');
  const [description, setDescription] = useState(initialProfile?.description ?? '');
  const [history, setHistory] = useState(initialProfile?.history ?? '');
  const [address, setAddress] = useState(initialProfile?.address ?? '');
  const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp ?? '');
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setResult(null);
    setSaving(true);
    try {
      const fd = new FormData();
      fd.set('id', initialProfile?.id ?? '');
      fd.set('name', name);
      fd.set('category', category);
      fd.set('description', description);
      fd.set('history', history);
      fd.set('address', address);
      fd.set('whatsapp', whatsapp);
      const res = await saveSiteProfileAction(fd);
      setResult(res);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      {result && (
        <div
          role="status"
          className={`rounded-lg border p-3.5 text-xs font-medium ${
            result.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {result.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="prof-name" className="block text-xs font-semibold text-[#0F172A]">
            Nama Tempat Wisata *
          </label>
          <input
            id="prof-name"
            required
            disabled={!canEdit}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
          />
        </div>
        <div>
          <label htmlFor="prof-cat" className="block text-xs font-semibold text-[#0F172A]">
            Kategori / Tagline
          </label>
          <input
            id="prof-cat"
            disabled={!canEdit}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
          />
        </div>
      </div>

      <div>
        <label htmlFor="prof-desc" className="block text-xs font-semibold text-[#0F172A]">
          Deskripsi Wisata
        </label>
        <textarea
          id="prof-desc"
          rows={3}
          disabled={!canEdit}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
        />
      </div>

      <div>
        <label htmlFor="prof-history" className="block text-xs font-semibold text-[#0F172A]">
          Sejarah Pengembangan
        </label>
        <textarea
          id="prof-history"
          rows={3}
          disabled={!canEdit}
          value={history}
          onChange={(e) => setHistory(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="prof-addr" className="block text-xs font-semibold text-[#0F172A]">
            Alamat Lengkap
          </label>
          <input
            id="prof-addr"
            disabled={!canEdit}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
          />
        </div>
        <div>
          <label htmlFor="prof-wa" className="block text-xs font-semibold text-[#0F172A]">
            Nomor WhatsApp Resmi
          </label>
          <input
            id="prof-wa"
            disabled={!canEdit}
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
          />
        </div>
      </div>

      {canEdit && (
        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C4A6E] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}</span>
          </button>
        </div>
      )}
    </form>
  );
}
