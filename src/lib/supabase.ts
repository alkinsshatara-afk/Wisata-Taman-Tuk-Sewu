'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient, isSupabaseConfigured } from '@/utils/supabase/client';
import type { Database } from '../types/supabase';

export { isSupabaseConfigured };

/**
 * Supabase browser client wrapper untuk kompatibilitas service layer publik.
 * Menggunakan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
 */
export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient()
  : null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(
      'Konfigurasi Supabase belum lengkap. Pastikan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY tersedia.'
    );
  }
  return supabase;
}
