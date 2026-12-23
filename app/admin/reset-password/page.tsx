'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (password.length < 8) {
      setError('Password baru minimal 8 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError(`Gagal memperbarui password: ${updateErr.message}`);
        return;
      }
      setMessage('Password baru berhasil disimpan. Silakan login kembali ke Dashboard.');
    } catch {
      setError('Terjadi kesalahan koneksi saat memperbarui password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-display text-xl font-bold text-[#0F172A]">Atur Ulang Password</h1>
        <p className="mt-1 text-xs text-[#475569]">
          Masukkan password baru untuk akun pengelola Taman Tuk Sewu Anda.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="new-pw" className="block text-xs font-semibold text-[#0F172A]">
              Password Baru
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="confirm-pw" className="block text-xs font-semibold text-[#0F172A]">
              Ulangi Password Baru
            </label>
            <input
              id="confirm-pw"
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[42px] w-full rounded-lg bg-[#0369A1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C4A6E] disabled:opacity-60"
          >
            {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link href="/admin/login" className="text-xs font-semibold text-[#0369A1] hover:underline">
            Ke Halaman Login Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
