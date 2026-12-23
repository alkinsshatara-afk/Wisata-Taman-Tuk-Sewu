'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, KeyRound, Loader2, Lock, Mail, ShieldAlert } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

interface LoginFormProps {
  initialNotice?: string | null;
  redirectTo?: string;
}

export function LoginForm({ initialNotice, redirectTo = '/admin' }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialNotice ?? null);

  // Lupa password state
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        const msg = signInError.message.toLowerCase();
        if (msg.includes('invalid login credentials')) {
          setError('Email atau password salah. Periksa kembali kredensial Anda.');
        } else if (msg.includes('email not confirmed')) {
          setError('Akun email Anda belum diverifikasi. Silakan konfirmasi email di Supabase terlebih dahulu.');
        } else if (msg.includes('fetch') || msg.includes('network')) {
          setError('Koneksi ke server Supabase gagal. Periksa koneksi internet Anda.');
        } else {
          setError(`Login gagal: ${signInError.message}`);
        }
        return;
      }

      if (!rememberSession && typeof window !== 'undefined') {
        window.sessionStorage.setItem('tuksewu_ephemeral_session', '1');
      }

      const safeTarget = redirectTo.startsWith('/admin') ? redirectTo : '/admin';
      router.push(safeTarget);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? `Tidak dapat terhubung ke Supabase: ${err.message}`
          : 'Terjadi gangguan koneksi ke layanan autentikasi.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setResetError(null);
    setResetMessage(null);

    const trimmed = resetEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setResetError('Masukkan email akun admin yang valid.');
      return;
    }

    setResetLoading(true);
    try {
      const supabase = createClient();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo: origin ? `${origin}/admin/reset-password` : undefined,
      });

      if (resetErr) {
        const msg = resetErr.message.toLowerCase();
        if (msg.includes('smtp') || msg.includes('email') || msg.includes('rate')) {
          setResetError(
            `Pengiriman email reset password membutuhkan konfigurasi SMTP di Supabase Auth (${resetErr.message}).`
          );
        } else {
          setResetError(`Permintaan reset password gagal: ${resetErr.message}`);
        }
        return;
      }

      setResetMessage(
        'Instruksi reset password telah diminta ke Supabase Auth. Jika SMTP aktif pada project Supabase Anda, silakan cek kotak masuk/spam email Anda.'
      );
    } catch {
      setResetError(
        'Gagal menghubungi server Supabase. Pastikan koneksi internet aktif dan SMTP Auth tersedia.'
      );
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-[#F0F9FF] via-white to-[#ECFDF5] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border border-[#06B6D4]/25 bg-white shadow-sm">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0369A1] via-[#06B6D4] to-[#10B981]" />

          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <img
                src="/images/branding/logo-taman-tuk-sewu.jpg"
                alt="Logo Taman Tuk Sewu"
                className="h-16 w-24 rounded-xl border border-slate-200 bg-white object-cover shadow-xs"
              />
              <p className="mt-4 text-xs font-semibold tracking-wide text-[#0D9488]">
                CMS Wisata Air Keluarga
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A]">
                Admin Dashboard
              </h1>
              <p className="mt-1 text-xs text-[#475569]">
                Masuk menggunakan akun Pemilik atau Staff resmi Taman Tuk Sewu.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {!forgotMode ? (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-semibold text-[#0F172A]">
                    Email Pengelola
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-[#0F172A] focus:border-[#0369A1] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setResetEmail(email);
                        setError(null);
                      }}
                      className="text-xs font-semibold text-[#0369A1] hover:underline"
                    >
                      Lupa Password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <Lock
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-[#0F172A] focus:border-[#0369A1] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:bg-slate-100"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#475569]">
                  <input
                    type="checkbox"
                    checked={rememberSession}
                    onChange={(e) => setRememberSession(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0369A1]"
                  />
                  <span>Ingat sesi login pada browser ini (cookie Supabase Auth)</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0369A1] to-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{loading ? 'Memverifikasi...' : 'Login'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="mt-6 space-y-4">
                <div className="rounded-xl border border-[#06B6D4]/25 bg-[#F0F9FF] p-3.5 text-xs text-[#0C4A6E]">
                  <p className="font-semibold">Reset Password via Supabase Auth</p>
                  <p className="mt-1">
                    Pengiriman tautan pemulihan email bergantung pada konfigurasi SMTP di project
                    Supabase Anda.
                  </p>
                </div>

                {resetError && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    {resetError}
                  </div>
                )}
                {resetMessage && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                    {resetMessage}
                  </div>
                )}

                <div>
                  <label htmlFor="reset-email" className="block text-xs font-semibold text-[#0F172A]">
                    Email Terdaftar
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#0369A1] focus:outline-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      setResetError(null);
                      setResetMessage(null);
                    }}
                    className="min-h-[42px] flex-1 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50"
                  >
                    Kembali Login
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C4A6E] disabled:opacity-60"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{resetLoading ? 'Mengirim...' : 'Kirim Permintaan'}</span>
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 border-t border-slate-200 pt-4 text-center">
              <Link href="/" className="text-xs font-medium text-[#475569] hover:text-[#0369A1]">
                ← Kembali ke Website Publik Taman Tuk Sewu
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
