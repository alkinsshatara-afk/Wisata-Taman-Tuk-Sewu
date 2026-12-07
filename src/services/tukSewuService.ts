import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  FacilityRecord,
  GalleryRecord,
  OperatingHourRecord,
  SiteProfileData,
  SocialLinkRecord,
  SupabaseTableKey,
  TicketPriceRecord,
} from '../types/database';

type RawRow = Record<string, unknown>;

function pickString(row: RawRow, keys: string[], fallback = ''): string {
  for (const key of keys) {
    const val = row[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return fallback;
}

function pickNullableString(row: RawRow, keys: string[]): string | null {
  const found = pickString(row, keys, '');
  return found.length > 0 ? found : null;
}

function pickNumber(row: RawRow, keys: string[], fallback = 0): number {
  for (const key of keys) {
    const val = row[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^\d.-]/g, '');
      const parsed = Number(cleaned);
      if (cleaned.length > 0 && Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return fallback;
}

function pickNullableNumber(row: RawRow, keys: string[]): number | null {
  for (const key of keys) {
    const val = row[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^\d.-]/g, '');
      const parsed = Number(cleaned);
      if (cleaned.length > 0 && Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return null;
}

function isRowVisible(row: RawRow): boolean {
  const flags = ['is_active', 'active', 'is_published', 'published', 'aktif'];
  for (const flag of flags) {
    if (typeof row[flag] === 'boolean' && row[flag] === false) {
      return false;
    }
  }
  const status = row['status'];
  if (typeof status === 'string' && ['draft', 'inactive', 'archived', 'nonaktif'].includes(status.toLowerCase())) {
    return false;
  }
  return true;
}

function formatSupabaseError(table: SupabaseTableKey, err: { code?: string; message?: string } | null): string {
  if (!err) {
    return `Gagal memuat data dari tabel ${table}.`;
  }
  if (err.code === '42501') {
    return `Akses baca publik (SELECT) untuk tabel "${table}" belum diaktifkan pada kebijakan RLS Supabase.`;
  }
  if (err.code === '42P01') {
    return `Tabel "${table}" tidak ditemukan di database Supabase.`;
  }
  return err.message || `Terjadi kesalahan saat mengambil data tabel ${table}.`;
}

export function formatIdrPrice(price: number | null): string {
  if (price === null) {
    return 'Informasi di loket';
  }
  return `Rp ${price.toLocaleString('id-ID')}`;
}

function mapSiteProfile(row: RawRow): SiteProfileData {
  return {
    id: pickString(row, ['id'], 'profile-1'),
    siteName: pickString(row, ['site_name', 'name', 'nama', 'title', 'judul'], 'Taman Tuk Sewu'),
    tagline: pickString(row, ['tagline', 'subtitle', 'subjudul', 'category', 'kategori'], 'Wisata Kolam Renang Mata Air & Area Bermain Anak'),
    description: pickString(
      row,
      ['description', 'deskripsi', 'about', 'tentang', 'profile', 'summary', 'ringkasan'],
      ''
    ),
    history: pickString(row, ['history', 'sejarah', 'development_history'], ''),
    originStory: pickString(row, ['origin', 'asal_usul', 'origin_story', 'brand_story'], ''),
    address: pickString(row, ['address', 'alamat', 'full_address', 'alamat_lengkap'], ''),
    plusCode: pickString(row, ['plus_code', 'kode_plus'], ''),
    mapsUrl: pickString(row, ['maps_url', 'google_maps_url', 'map_url', 'directions_url', 'maps_link'], ''),
    heroImageUrl: pickNullableString(row, ['hero_image_url', 'banner_url', 'image_url', 'cover_url']),
    aboutImageUrl: pickNullableString(row, ['about_image_url', 'profile_image_url', 'secondary_image_url']),
  };
}

function mapFacility(row: RawRow, index: number): FacilityRecord {
  return {
    id: pickString(row, ['id'], `facility-${index}`),
    name: pickString(row, ['name', 'nama', 'title', 'facility_name', 'nama_fasilitas'], `Fasilitas ${index + 1}`),
    category: pickString(row, ['category', 'kategori', 'type', 'jenis'], 'Fasilitas Umum'),
    description: pickString(row, ['description', 'deskripsi', 'keterangan', 'details'], ''),
    detailInfo: pickString(row, ['detail_info', 'note', 'catatan', 'fee_info', 'status_text'], 'Tersedia di lokasi'),
    imageUrl: pickNullableString(row, ['image_url', 'photo_url', 'foto_url', 'media_url', 'thumbnail_url']),
    sortOrder: pickNumber(row, ['display_order', 'sort_order', 'order_index', 'urutan'], index),
  };
}

function mapTicketPrice(row: RawRow, index: number): TicketPriceRecord {
  const priceIdr = pickNullableNumber(row, ['price', 'harga', 'price_idr', 'amount', 'tarif']);
  return {
    id: pickString(row, ['id'], `ticket-${index}`),
    name: pickString(row, ['label', 'name', 'nama', 'ticket_name', 'category', 'kategori', 'title'], `Tiket ${index + 1}`),
    criteria: pickString(row, ['criteria', 'kriteria', 'age_group', 'usia', 'subtitle', 'ketentuan'], ''),
    priceIdr,
    formattedPrice: formatIdrPrice(priceIdr),
    unit: pickString(row, ['unit', 'satuan'], 'per orang'),
    notes: pickString(row, ['description', 'deskripsi', 'notes', 'catatan', 'keterangan'], 'Pembayaran tunai di loket lokasi.'),
    sortOrder: pickNumber(row, ['display_order', 'sort_order', 'order_index', 'urutan'], index),
  };
}

const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function mapOperatingHour(row: RawRow, index: number): OperatingHourRecord {
  const explicitHours = pickString(row, ['hours', 'jam_operasional', 'hours_label', 'time_range', 'waktu'], '');
  const openTime = pickString(row, ['open_time', 'jam_buka', 'opening_time', 'start_time'], '');
  const closeTime = pickString(row, ['close_time', 'jam_tutup', 'closing_time', 'end_time'], '');
  const isClosed = Boolean(row['is_closed'] === true || row['tutup'] === true || row['is_open'] === false);

  let hoursLabel = explicitHours;
  if (!hoursLabel && openTime && closeTime) {
    hoursLabel = `${openTime.slice(0, 5)} – ${closeTime.slice(0, 5)} WIB`;
  } else if (!hoursLabel && isClosed) {
    hoursLabel = 'Tutup';
  }

  const dayIndex = pickNullableNumber(row, ['day_of_week']);
  const dayFromIndex =
    dayIndex !== null && dayIndex >= 0 && dayIndex < DAY_NAMES_ID.length ? DAY_NAMES_ID[dayIndex] : '';

  return {
    id: pickString(row, ['id'], `hours-${index}`),
    dayLabel: pickString(row, ['day_label', 'day', 'hari', 'name', 'nama'], dayFromIndex || 'Setiap Hari'),
    hoursLabel: hoursLabel || '07.00 – 17.00 WIB',
    isClosed,
    notes: pickString(row, ['notes', 'catatan', 'description', 'deskripsi', 'keterangan'], ''),
    sortOrder: pickNumber(row, ['display_order', 'sort_order', 'order_index', 'urutan', 'day_of_week'], index),
  };
}

function normalizeSocialUrl(platform: string, rawUrl: string, value: string): string {
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('mailto:') || rawUrl.startsWith('tel:')) {
    return rawUrl;
  }
  const lowerPlatform = platform.toLowerCase();
  if (lowerPlatform.includes('whatsapp') || lowerPlatform.includes('wa')) {
    const digits = (value || rawUrl).replace(/[^\d]/g, '');
    if (digits.startsWith('0')) {
      return `https://wa.me/62${digits.slice(1)}`;
    }
    if (digits.length > 0) {
      return `https://wa.me/${digits}`;
    }
  }
  if (lowerPlatform.includes('instagram') || lowerPlatform.includes('ig')) {
    const handle = (value || rawUrl).replace(/^@/, '');
    return `https://www.instagram.com/${handle}/`;
  }
  if (lowerPlatform.includes('tiktok')) {
    const handle = (value || rawUrl).replace(/^@/, '');
    return `https://www.tiktok.com/@${handle}`;
  }
  return rawUrl || '#';
}

function mapSocialLink(row: RawRow, index: number): SocialLinkRecord {
  const platform = pickString(row, ['platform', 'type', 'jenis', 'name', 'nama'], 'Kontak');
  const value = pickString(row, ['handle', 'username', 'value', 'isi', 'contact', 'nomor', 'label'], '');
  const rawUrl = pickString(row, ['url', 'link', 'href'], '');
  const label = pickString(row, ['label', 'title', 'nama'], platform);

  return {
    id: pickString(row, ['id'], `social-${index}`),
    platform,
    label,
    value: value || rawUrl || platform,
    url: normalizeSocialUrl(platform, rawUrl, value),
    sortOrder: pickNumber(row, ['display_order', 'sort_order', 'order_index', 'urutan'], index),
  };
}

function mapGalleryItem(row: RawRow, index: number): GalleryRecord {
  const rawMediaType = pickString(row, ['media_type', 'type', 'jenis'], 'image').toLowerCase();
  return {
    id: pickString(row, ['id'], `gallery-${index}`),
    title: pickString(row, ['title', 'judul', 'name', 'nama'], `Foto ${index + 1}`),
    category: pickString(row, ['category', 'kategori'], 'Umum'),
    caption: pickString(row, ['caption', 'description', 'deskripsi', 'keterangan'], ''),
    imageUrl: pickNullableString(row, ['image_url', 'media_url', 'photo_url', 'foto_url', 'url', 'src']),
    mediaType: rawMediaType.includes('video') ? 'video' : 'image',
    sortOrder: pickNumber(row, ['display_order', 'sort_order', 'order_index', 'urutan'], index),
  };
}

async function queryTable(table: SupabaseTableKey): Promise<{ rows: RawRow[]; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      rows: [],
      error: 'Konfigurasi Supabase belum tersedia di environment variables (.env.local).',
    };
  }

  try {
    const { data, error } = await supabase.from(table).select('*');
    if (error) {
      return {
        rows: [],
        error: formatSupabaseError(table, error),
      };
    }
    const visibleRows = Array.isArray(data) ? (data as RawRow[]).filter(isRowVisible) : [];
    return { rows: visibleRows, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal terhubung ke server Supabase.';
    return { rows: [], error: message };
  }
}

export async function fetchSiteProfile(): Promise<{ data: SiteProfileData | null; error: string | null }> {
  const { rows, error } = await queryTable('site_profile');
  if (error) {
    return { data: null, error };
  }
  if (rows.length === 0) {
    return { data: null, error: null };
  }
  return { data: mapSiteProfile(rows[0]), error: null };
}

export async function fetchFacilities(): Promise<{ data: FacilityRecord[]; error: string | null }> {
  const { rows, error } = await queryTable('facilities');
  if (error) {
    return { data: [], error };
  }
  const mapped = rows.map(mapFacility).sort((a, b) => a.sortOrder - b.sortOrder);
  return { data: mapped, error: null };
}

export async function fetchTicketPrices(): Promise<{ data: TicketPriceRecord[]; error: string | null }> {
  const { rows, error } = await queryTable('ticket_prices');
  if (error) {
    return { data: [], error };
  }
  const mapped = rows.map(mapTicketPrice).sort((a, b) => a.sortOrder - b.sortOrder);
  return { data: mapped, error: null };
}

export async function fetchOperatingHours(): Promise<{ data: OperatingHourRecord[]; error: string | null }> {
  const { rows, error } = await queryTable('operating_hours');
  if (error) {
    return { data: [], error };
  }
  const mapped = rows.map(mapOperatingHour).sort((a, b) => a.sortOrder - b.sortOrder);
  return { data: mapped, error: null };
}

export async function fetchSocialLinks(): Promise<{ data: SocialLinkRecord[]; error: string | null }> {
  const { rows, error } = await queryTable('social_links');
  if (error) {
    return { data: [], error };
  }
  const mapped = rows.map(mapSocialLink).sort((a, b) => a.sortOrder - b.sortOrder);
  return { data: mapped, error: null };
}

export async function fetchGallery(): Promise<{ data: GalleryRecord[]; error: string | null }> {
  const { rows, error } = await queryTable('gallery');
  if (error) {
    return { data: [], error };
  }
  const mapped = rows.map(mapGalleryItem).sort((a, b) => a.sortOrder - b.sortOrder);
  return { data: mapped, error: null };
}
