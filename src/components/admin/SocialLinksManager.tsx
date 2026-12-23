'use client';

import { useState, type FormEvent } from 'react';
import { ExternalLink, Loader2, Pencil, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  deleteSocialLinkAction,
  upsertSocialLinkAction,
  type ActionResult,
} from '@/app/admin/actions';
import type { Database } from '@/src/types/supabase';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';

type SocialRow = Database['public']['Tables']['social_links']['Row'];

export function SocialLinksManager({
  initialRows,
  canCreate,
  canUpdate,
  canDelete,
}: {
  initialRows: SocialRow[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<SocialRow | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [platform, setPlatform] = useState('');
  const [username, setUsername] = useState('');
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);

  function openCreate() {
    setEditing(null);
    setPlatform('');
    setUsername('');
    setUrl('https://');
    setShowForm(true);
    setFeedback(null);
  }

  function openEdit(row: SocialRow) {
    setEditing(row);
    setPlatform(row.platform);
    setUsername(row.username ?? '');
    setUrl(row.url);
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
      fd.set('platform', platform);
      fd.set('username', username);
      fd.set('url', url);
      const res = await upsertSocialLinkAction(fd);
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
          Kelola tautan Instagram, TikTok, WhatsApp, atau kanal informasi resmi lainnya.
        </p>
        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Tautan</span>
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
              {editing ? `Edit Tautan ${editing.platform}` : 'Tambah Tautan Baru'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Platform *</label>
              <input
                required
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                placeholder="Instagram / TikTok / WhatsApp"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Username / Nomor Tampil</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="@tamantuksewu_ / 0851-0160-9200"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">URL Tujuan *</label>
            <input
              required
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.instagram.com/tamantuksewu_/"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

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
              <span>{saving ? 'Menyimpan...' : 'Simpan Tautan'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#475569]">
            <tr>
              <th className="px-4 py-3">Platform</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialRows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-semibold text-[#0F172A]">{row.platform}</td>
                <td className="px-4 py-3 text-xs text-[#475569]">{row.username || '-'}</td>
                <td className="px-4 py-3">
                  <a
                    href={row.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0369A1] hover:underline"
                  >
                    <span className="max-w-[260px] truncate">{row.url}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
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
                        itemName={row.platform}
                        onConfirm={async () => {
                          const res = await deleteSocialLinkAction(row.id);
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
