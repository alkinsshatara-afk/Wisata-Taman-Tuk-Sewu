'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Shield, UserPlus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  registerStaffUserAction,
  saveStaffPermissionsAction,
  updateStaffUserAction,
  type ActionResult,
} from '@/app/admin/actions';
import type { CmsModule } from '@/utils/supabase/adminAuth';
import type { Database } from '@/src/types/supabase';

type AdminUserRow = Database['public']['Tables']['tuksewu_admin_users']['Row'];
type PermRow = Database['public']['Tables']['tuksewu_staff_permissions']['Row'];

const MODULE_LABELS: { id: CmsModule; label: string }[] = [
  { id: 'profile', label: 'Profil Website' },
  { id: 'facilities', label: 'Fasilitas' },
  { id: 'gallery', label: 'Galeri' },
  { id: 'ticket_prices', label: 'Harga Tiket' },
  { id: 'operating_hours', label: 'Jam Operasional' },
  { id: 'social_links', label: 'Media Sosial' },
];

export function UsersManager({
  users,
  permissions,
  currentUserId,
}: {
  users: AdminUserRow[];
  permissions: PermRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'staff' | 'admin'>('staff');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);

  const [permTarget, setPermTarget] = useState<AdminUserRow | null>(null);
  const [permDraft, setPermDraft] = useState<
    Record<CmsModule, { can_view: boolean; can_create: boolean; can_update: boolean; can_delete: boolean }>
  >(() => {
    const empty = {} as Record<
      CmsModule,
      { can_view: boolean; can_create: boolean; can_update: boolean; can_delete: boolean }
    >;
    for (const m of MODULE_LABELS) {
      empty[m.id] = { can_view: true, can_create: false, can_update: false, can_delete: false };
    }
    return empty;
  });

  function openPermissionEditor(user: AdminUserRow) {
    const userPerms = permissions.filter((p) => p.admin_user_id === user.id);
    const next = {} as typeof permDraft;
    for (const m of MODULE_LABELS) {
      const existing = userPerms.find((p) => p.module === m.id);
      next[m.id] = existing
        ? {
            can_view: existing.can_view,
            can_create: existing.can_create,
            can_update: existing.can_update,
            can_delete: existing.can_delete,
          }
        : { can_view: true, can_create: false, can_update: false, can_delete: false };
    }
    setPermDraft(next);
    setPermTarget(user);
    setFeedback(null);
  }

  async function handleAddStaff(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.set('id', uid);
      fd.set('email', email);
      fd.set('full_name', fullName);
      fd.set('role', role);
      const res = await registerStaffUserAction(fd);
      setFeedback(res);
      if (res.ok) {
        setShowAdd(false);
        setUid('');
        setEmail('');
        setFullName('');
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(user: AdminUserRow) {
    setFeedback(null);
    const fd = new FormData();
    fd.set('id', user.id);
    fd.set('full_name', user.full_name);
    fd.set('role', user.role === 'admin' ? 'admin' : 'staff');
    fd.set('is_active', String(!user.is_active));
    const res = await updateStaffUserAction(fd);
    setFeedback(res);
    if (res.ok) router.refresh();
  }

  async function handleSavePermissions() {
    if (!permTarget) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload = MODULE_LABELS.map((m) => ({
        module: m.id,
        ...permDraft[m.id],
      }));
      const res = await saveStaffPermissionsAction(permTarget.id, payload);
      setFeedback(res);
      if (res.ok) {
        setPermTarget(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#06B6D4]/25 bg-[#F0F9FF] p-4">
        <div className="max-w-2xl text-xs leading-relaxed text-[#0C4A6E]">
          <p className="font-bold">Alur Aman Penambahan Staff (Tanpa Service Role Key di Browser)</p>
          <p className="mt-1">
            1) Buat akun email/password baru di Supabase Dashboard → Authentication → Users, lalu{' '}
            2) Salin User UID (UUID) dan daftarkan di bawah sebagai Staff.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E]"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Staff</span>
        </button>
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

      {showAdd && (
        <form onSubmit={handleAddStaff} className="space-y-4 rounded-xl border border-[#0369A1]/30 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-bold text-[#0F172A]">Daftarkan Akun Staff</h2>
            <button type="button" onClick={() => setShowAdd(false)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Supabase Auth User UID *</label>
              <input
                required
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Email Akun *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@email.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Nama Lengkap *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value === 'admin' ? 'admin' : 'staff')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="staff">Staff (Izin Granular)</option>
                <option value="admin">Admin Konten</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-2 text-xs font-semibold text-white"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Simpan Staff</span>
            </button>
          </div>
        </form>
      )}

      {permTarget && (
        <div className="rounded-xl border border-[#0369A1]/30 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Atur Izin Granular: {permTarget.full_name}
              </h2>
              <p className="text-xs text-[#475569]">{permTarget.email}</p>
            </div>
            <button type="button" onClick={() => setPermTarget(null)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-[#475569]">
                <tr>
                  <th className="px-3 py-2.5">Modul CMS</th>
                  <th className="px-3 py-2.5 text-center">View</th>
                  <th className="px-3 py-2.5 text-center">Create</th>
                  <th className="px-3 py-2.5 text-center">Update</th>
                  <th className="px-3 py-2.5 text-center">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MODULE_LABELS.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2.5 font-semibold text-[#0F172A]">{m.label}</td>
                    {(['can_view', 'can_create', 'can_update', 'can_delete'] as const).map((act) => (
                      <td key={act} className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={permDraft[m.id][act]}
                          onChange={(e) =>
                            setPermDraft((prev) => ({
                              ...prev,
                              [m.id]: { ...prev[m.id], [act]: e.target.checked },
                            }))
                          }
                          className="h-4 w-4 rounded border-slate-300"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setPermTarget(null)}
              className="min-h-[38px] rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSavePermissions()}
              className="min-h-[38px] rounded-lg bg-[#0369A1] px-4 py-1.5 text-xs font-semibold text-white"
            >
              {saving ? 'Menyimpan...' : 'Simpan Izin Staff'}
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#475569]">
            <tr>
              <th className="px-4 py-3">Pengguna</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Dibuat</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const isOwner = u.role === 'super_admin';
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0F172A]">{u.full_name}</p>
                    <p className="text-xs text-[#475569]">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold text-[#0369A1]">
                      {u.role === 'super_admin' ? 'Pemilik' : u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {new Date(u.created_at).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-4 py-3">
                    {!isOwner && !isSelf && (
                      <div className="flex justify-end gap-2">
                        {u.role === 'staff' && (
                          <button
                            type="button"
                            onClick={() => openPermissionEditor(u)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#0369A1]"
                          >
                            <Shield className="h-3.5 w-3.5" />
                            <span>Izin</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(u)}
                          className="min-h-[34px] rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#475569] hover:bg-slate-50"
                        >
                          {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
