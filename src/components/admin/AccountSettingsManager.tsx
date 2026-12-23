'use client';

import { useState, type FormEvent } from 'react';
import { KeyRound, Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  changeOwnPasswordAction,
  updateOwnAccountAction,
  type ActionResult,
} from '@/app/admin/actions';
import type { AdminSessionContext } from '@/utils/supabase/adminAuth';

export function AccountSettingsManager({ admin }: { admin: AdminSessionContext }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(admin.fullName);
  const [profileRes, setProfileRes] = useState<ActionResult | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwRes, setPwRes] = useState<ActionResult | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  async function handleSaveName(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileRes(null);
    try {
      const fd = new FormData();
      fd.set('full_name', fullName);
      const res = await updateOwnAccountAction(fd);
      setProfileRes(res);
      if (res.ok) router.refresh();
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setSavingPw(true);
    setPwRes(null);
    try {
      const fd = new FormData();
      fd.set('new_password', newPassword);
      fd.set('confirm_password', confirmPassword);
      const res = await changeOwnPasswordAction(fd);
      setPwRes(res);
      if (res.ok) {
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <form onSubmit={handleSaveName} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">Informasi Akun</h2>
        <div className="rounded-lg bg-slate-50 p-3.5 text-xs text-[#475569]">
          <p>
            Email: <strong className="text-[#0F172A]">{admin.email}</strong>
          </p>
          <p className="mt-1">
            Role: <strong className="text-[#0369A1]">{admin.role}</strong>
          </p>
        </div>

        {profileRes && (
          <div
            className={`rounded-lg border p-3 text-xs ${
              profileRes.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {profileRes.message}
          </div>
        )}

        <div>
          <label htmlFor="acc-name" className="block text-xs font-semibold text-[#0F172A]">
            Nama Tampilan
          </label>
          <input
            id="acc-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E] disabled:opacity-60"
        >
          {savingProfile ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          <span>Simpan Nama Tampilan</span>
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">Ubah Password</h2>
        <p className="text-xs text-[#475569]">
          Pembaruan password langsung diproses oleh Supabase Auth untuk akun yang sedang login.
        </p>

        {pwRes && (
          <div
            className={`rounded-lg border p-3 text-xs ${
              pwRes.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {pwRes.message}
          </div>
        )}

        <div>
          <label htmlFor="acc-pw1" className="block text-xs font-semibold text-[#0F172A]">
            Password Baru (minimal 8 karakter)
          </label>
          <input
            id="acc-pw1"
            type="password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="acc-pw2" className="block text-xs font-semibold text-[#0F172A]">
            Konfirmasi Password Baru
          </label>
          <input
            id="acc-pw2"
            type="password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={savingPw}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {savingPw ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
          <span>Perbarui Password</span>
        </button>
      </form>
    </div>
  );
}
