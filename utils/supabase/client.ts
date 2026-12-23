import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/src/types/supabase';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseKey =
  (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export function createClient() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Konfigurasi Supabase Next.js belum lengkap. Pastikan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY tersedia.'
    );
  }

  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
}
