'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import {
  recordActivityLog,
  requireAdminSession,
  requireModuleAccess,
  type CmsModule,
} from '@/utils/supabase/adminAuth';

export interface ActionResult {
  ok: boolean;
  message: string;
}

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function logoutAdminAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/admin', 'layout');
  redirect('/admin/login');
}

export async function saveSiteProfileAction(formData: FormData): Promise<ActionResult> {
  try {
    const id = String(formData.get('id') ?? '').trim();
    const name = String(formData.get('name') ?? '').trim();
    const category = String(formData.get('category') ?? '').trim() || null;
    const description = String(formData.get('description') ?? '').trim() || null;
    const history = String(formData.get('history') ?? '').trim() || null;
    const address = String(formData.get('address') ?? '').trim() || null;
    const whatsapp = String(formData.get('whatsapp') ?? '').trim() || null;

    if (!name) {
      return { ok: false, message: 'Nama tempat wisata wajib diisi.' };
    }

    const admin = await requireModuleAccess('profile', id ? 'update' : 'create');
    const supabase = await createClient();

    if (id) {
      const { data, error } = await supabase
        .from('site_profile')
        .update({
          name,
          category,
          description,
          history,
          address,
          whatsapp,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select('id')
        .maybeSingle();

      if (error) return { ok: false, message: `Gagal memperbarui profil: ${error.message}` };
      if (!data) {
        return {
          ok: false,
          message: 'Tidak ada baris yang diperbarui. Periksa kebijakan RLS site_profile di Supabase.',
        };
      }
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'update',
        module: 'profile',
        targetId: data.id,
        details: { name },
      });
    } else {
      const { data, error } = await supabase
        .from('site_profile')
        .insert({ name, category, description, history, address, whatsapp })
        .select('id')
        .single();

      if (error) return { ok: false, message: `Gagal menyimpan profil: ${error.message}` };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'create',
        module: 'profile',
        targetId: data.id,
        details: { name },
      });
    }

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/visit');
    revalidatePath('/admin');
    revalidatePath('/admin/profile');
    return { ok: true, message: 'Profil website berhasil disimpan ke Supabase.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function upsertFacilityAction(formData: FormData): Promise<ActionResult> {
  try {
    const id = String(formData.get('id') ?? '').trim();
    const name = String(formData.get('name') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim() || null;
    const imageUrlRaw = String(formData.get('image_url') ?? '').trim();
    const displayOrder = Number.parseInt(String(formData.get('display_order') ?? '0'), 10);
    const isActive = formData.get('is_active') === 'true' || formData.get('is_active') === 'on';

    if (!name) return { ok: false, message: 'Nama fasilitas wajib diisi.' };
    if (Number.isNaN(displayOrder) || displayOrder < 0) {
      return { ok: false, message: 'Urutan tampilan harus berupa angka 0 atau lebih.' };
    }

    let image_url: string | null = null;
    if (imageUrlRaw) {
      const normalized = normalizeUrl(imageUrlRaw);
      if (!normalized) {
        return { ok: false, message: 'URL gambar fasilitas tidak valid (gunakan http/https atau path /).' };
      }
      image_url = normalized;
    }

    const admin = await requireModuleAccess('facilities', id ? 'update' : 'create');
    const supabase = await createClient();

    if (id) {
      const { data, error } = await supabase
        .from('facilities')
        .update({ name, description, image_url, display_order: displayOrder, is_active: isActive })
        .eq('id', id)
        .select('id')
        .maybeSingle();

      if (error) return { ok: false, message: `Gagal mengubah fasilitas: ${error.message}` };
      if (!data) {
        return { ok: false, message: 'Operasi ditolak RLS atau data fasilitas tidak ditemukan.' };
      }
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'update',
        module: 'facilities',
        targetId: data.id,
        details: { name, isActive },
      });
    } else {
      const { data, error } = await supabase
        .from('facilities')
        .insert({ name, description, image_url, display_order: displayOrder, is_active: isActive })
        .select('id')
        .single();

      if (error) return { ok: false, message: `Gagal menambah fasilitas: ${error.message}` };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'create',
        module: 'facilities',
        targetId: data.id,
        details: { name },
      });
    }

    revalidatePath('/');
    revalidatePath('/facilities');
    revalidatePath('/admin');
    revalidatePath('/admin/facilities');
    return {
      ok: true,
      message: id ? 'Fasilitas berhasil diperbarui.' : 'Fasilitas baru berhasil ditambahkan.',
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function deleteFacilityAction(id: string): Promise<ActionResult> {
  try {
    const admin = await requireModuleAccess('facilities', 'delete');
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('facilities')
      .delete()
      .eq('id', id)
      .select('id, name')
      .maybeSingle();

    if (error) return { ok: false, message: `Gagal menghapus fasilitas: ${error.message}` };
    if (!data) return { ok: false, message: 'Fasilitas tidak ditemukan atau akses ditolak RLS.' };

    await recordActivityLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: 'delete',
      module: 'facilities',
      targetId: data.id,
      details: { name: data.name },
    });

    revalidatePath('/');
    revalidatePath('/facilities');
    revalidatePath('/admin');
    revalidatePath('/admin/facilities');
    return { ok: true, message: `Fasilitas "${data.name}" berhasil dihapus.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function upsertGalleryAction(formData: FormData): Promise<ActionResult> {
  try {
    const id = String(formData.get('id') ?? '').trim();
    const title = String(formData.get('title') ?? '').trim() || null;
    const description = String(formData.get('description') ?? '').trim() || null;
    const imageUrlRaw = String(formData.get('image_url') ?? '').trim();
    const displayOrder = Number.parseInt(String(formData.get('display_order') ?? '0'), 10);
    const isActive = formData.get('is_active') === 'true' || formData.get('is_active') === 'on';

    const normalizedUrl = normalizeUrl(imageUrlRaw);
    if (!normalizedUrl) {
      return { ok: false, message: 'URL foto/video galeri wajib diisi dan valid.' };
    }
    if (Number.isNaN(displayOrder) || displayOrder < 0) {
      return { ok: false, message: 'Urutan tampilan harus berupa angka 0 atau lebih.' };
    }

    const admin = await requireModuleAccess('gallery', id ? 'update' : 'create');
    const supabase = await createClient();

    if (id) {
      const { data, error } = await supabase
        .from('gallery')
        .update({
          title,
          description,
          image_url: normalizedUrl,
          display_order: displayOrder,
          is_active: isActive,
        })
        .eq('id', id)
        .select('id')
        .maybeSingle();

      if (error) return { ok: false, message: `Gagal memperbarui galeri: ${error.message}` };
      if (!data) return { ok: false, message: 'Item galeri tidak ditemukan atau akses ditolak RLS.' };

      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'update',
        module: 'gallery',
        targetId: data.id,
        details: { title: title ?? '' },
      });
    } else {
      const { data, error } = await supabase
        .from('gallery')
        .insert({
          title,
          description,
          image_url: normalizedUrl,
          display_order: displayOrder,
          is_active: isActive,
        })
        .select('id')
        .single();

      if (error) return { ok: false, message: `Gagal menambah item galeri: ${error.message}` };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'create',
        module: 'gallery',
        targetId: data.id,
        details: { title: title ?? '' },
      });
    }

    revalidatePath('/');
    revalidatePath('/gallery');
    revalidatePath('/admin');
    revalidatePath('/admin/gallery');
    return {
      ok: true,
      message: id ? 'Konten galeri berhasil diperbarui.' : 'Konten galeri baru berhasil ditambahkan.',
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function deleteGalleryAction(id: string): Promise<ActionResult> {
  try {
    const admin = await requireModuleAccess('gallery', 'delete');
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('gallery')
      .delete()
      .eq('id', id)
      .select('id, title')
      .maybeSingle();

    if (error) return { ok: false, message: `Gagal menghapus item galeri: ${error.message}` };
    if (!data) return { ok: false, message: 'Item galeri tidak ditemukan atau akses ditolak RLS.' };

    await recordActivityLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: 'delete',
      module: 'gallery',
      targetId: data.id,
      details: { title: data.title ?? '' },
    });

    revalidatePath('/');
    revalidatePath('/gallery');
    revalidatePath('/admin');
    revalidatePath('/admin/gallery');
    return { ok: true, message: 'Item galeri berhasil dihapus.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function upsertTicketPriceAction(formData: FormData): Promise<ActionResult> {
  try {
    const id = String(formData.get('id') ?? '').trim();
    const label = String(formData.get('label') ?? '').trim();
    const priceNum = Number(String(formData.get('price') ?? '').trim());
    const description = String(formData.get('description') ?? '').trim() || null;
    const isActive = formData.get('is_active') === 'true' || formData.get('is_active') === 'on';

    if (!label) return { ok: false, message: 'Nama kategori tiket wajib diisi.' };
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      return { ok: false, message: 'Nominal harga tiket harus berupa angka valid (>= 0).' };
    }

    const admin = await requireModuleAccess('ticket_prices', id ? 'update' : 'create');
    const supabase = await createClient();

    if (id) {
      const { data, error } = await supabase
        .from('ticket_prices')
        .update({ label, price: priceNum, description, is_active: isActive })
        .eq('id', id)
        .select('id')
        .maybeSingle();

      if (error) return { ok: false, message: `Gagal mengubah harga tiket: ${error.message}` };
      if (!data) return { ok: false, message: 'Kategori tiket tidak ditemukan atau akses ditolak RLS.' };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'update',
        module: 'ticket_prices',
        targetId: data.id,
        details: { label, price: priceNum },
      });
    } else {
      const { data, error } = await supabase
        .from('ticket_prices')
        .insert({ label, price: priceNum, description, is_active: isActive })
        .select('id')
        .single();

      if (error) return { ok: false, message: `Gagal menambah harga tiket: ${error.message}` };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'create',
        module: 'ticket_prices',
        targetId: data.id,
        details: { label, price: priceNum },
      });
    }

    revalidatePath('/');
    revalidatePath('/tickets');
    revalidatePath('/admin');
    revalidatePath('/admin/tickets');
    return {
      ok: true,
      message: id ? 'Harga tiket berhasil diperbarui.' : 'Kategori tiket baru berhasil ditambahkan.',
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function deleteTicketPriceAction(id: string): Promise<ActionResult> {
  try {
    const admin = await requireModuleAccess('ticket_prices', 'delete');
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('ticket_prices')
      .delete()
      .eq('id', id)
      .select('id, label')
      .maybeSingle();

    if (error) return { ok: false, message: `Gagal menghapus kategori tiket: ${error.message}` };
    if (!data) return { ok: false, message: 'Data tiket tidak ditemukan atau akses ditolak RLS.' };

    await recordActivityLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: 'delete',
      module: 'ticket_prices',
      targetId: data.id,
      details: { label: data.label },
    });

    revalidatePath('/');
    revalidatePath('/tickets');
    revalidatePath('/admin');
    revalidatePath('/admin/tickets');
    return { ok: true, message: `Kategori "${data.label}" berhasil dihapus.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function upsertOperatingHourAction(formData: FormData): Promise<ActionResult> {
  try {
    const id = String(formData.get('id') ?? '').trim();
    const dayOfWeek = Number.parseInt(String(formData.get('day_of_week') ?? ''), 10);
    const openTimeRaw = String(formData.get('open_time') ?? '').trim();
    const closeTimeRaw = String(formData.get('close_time') ?? '').trim();
    const isOpen = formData.get('is_open') === 'true' || formData.get('is_open') === 'on';

    if (Number.isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      return { ok: false, message: 'Hari operasional tidak valid (0–6).' };
    }
    if (isOpen && (!openTimeRaw || !closeTimeRaw)) {
      return { ok: false, message: 'Jam buka dan jam tutup wajib diisi jika status Buka.' };
    }

    const open_time = openTimeRaw ? (openTimeRaw.length === 5 ? `${openTimeRaw}:00` : openTimeRaw) : null;
    const close_time = closeTimeRaw ? (closeTimeRaw.length === 5 ? `${closeTimeRaw}:00` : closeTimeRaw) : null;

    const admin = await requireModuleAccess('operating_hours', id ? 'update' : 'create');
    const supabase = await createClient();

    if (id) {
      const { data, error } = await supabase
        .from('operating_hours')
        .update({ day_of_week: dayOfWeek, open_time, close_time, is_open: isOpen })
        .eq('id', id)
        .select('id')
        .maybeSingle();

      if (error) return { ok: false, message: `Gagal memperbarui jam operasional: ${error.message}` };
      if (!data) return { ok: false, message: 'Jadwal tidak ditemukan atau akses ditolak RLS.' };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'update',
        module: 'operating_hours',
        targetId: data.id,
        details: { day_of_week: dayOfWeek, isOpen },
      });
    } else {
      const { data, error } = await supabase
        .from('operating_hours')
        .insert({ day_of_week: dayOfWeek, open_time, close_time, is_open: isOpen })
        .select('id')
        .single();

      if (error) return { ok: false, message: `Gagal menambah jam operasional: ${error.message}` };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'create',
        module: 'operating_hours',
        targetId: data.id,
        details: { day_of_week: dayOfWeek, isOpen },
      });
    }

    revalidatePath('/');
    revalidatePath('/tickets');
    revalidatePath('/visit');
    revalidatePath('/admin');
    revalidatePath('/admin/operating-hours');
    return { ok: true, message: 'Jam operasional berhasil disimpan.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function upsertSocialLinkAction(formData: FormData): Promise<ActionResult> {
  try {
    const id = String(formData.get('id') ?? '').trim();
    const platform = String(formData.get('platform') ?? '').trim();
    const username = String(formData.get('username') ?? '').trim() || null;
    const urlRaw = String(formData.get('url') ?? '').trim();

    if (!platform) return { ok: false, message: 'Nama platform wajib diisi.' };
    const normalizedUrl = normalizeUrl(urlRaw);
    if (!normalizedUrl || normalizedUrl.startsWith('/')) {
      return { ok: false, message: 'URL tautan wajib dimulai dengan http:// atau https://.' };
    }

    const admin = await requireModuleAccess('social_links', id ? 'update' : 'create');
    const supabase = await createClient();

    if (id) {
      const { data, error } = await supabase
        .from('social_links')
        .update({ platform, username, url: normalizedUrl })
        .eq('id', id)
        .select('id')
        .maybeSingle();

      if (error) return { ok: false, message: `Gagal memperbarui media sosial: ${error.message}` };
      if (!data) return { ok: false, message: 'Tautan tidak ditemukan atau akses ditolak RLS.' };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'update',
        module: 'social_links',
        targetId: data.id,
        details: { platform },
      });
    } else {
      const { data, error } = await supabase
        .from('social_links')
        .insert({ platform, username, url: normalizedUrl })
        .select('id')
        .single();

      if (error) return { ok: false, message: `Gagal menambah media sosial: ${error.message}` };
      await recordActivityLog({
        actorId: admin.userId,
        actorEmail: admin.email,
        action: 'create',
        module: 'social_links',
        targetId: data.id,
        details: { platform },
      });
    }

    revalidatePath('/');
    revalidatePath('/visit');
    revalidatePath('/gallery');
    revalidatePath('/facilities');
    revalidatePath('/admin');
    revalidatePath('/admin/social-media');
    return {
      ok: true,
      message: id ? 'Tautan media sosial berhasil diperbarui.' : 'Tautan baru berhasil ditambahkan.',
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function deleteSocialLinkAction(id: string): Promise<ActionResult> {
  try {
    const admin = await requireModuleAccess('social_links', 'delete');
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('social_links')
      .delete()
      .eq('id', id)
      .select('id, platform')
      .maybeSingle();

    if (error) return { ok: false, message: `Gagal menghapus tautan: ${error.message}` };
    if (!data) return { ok: false, message: 'Tautan tidak ditemukan atau akses ditolak RLS.' };

    await recordActivityLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: 'delete',
      module: 'social_links',
      targetId: data.id,
      details: { platform: data.platform },
    });

    revalidatePath('/');
    revalidatePath('/visit');
    revalidatePath('/gallery');
    revalidatePath('/facilities');
    revalidatePath('/admin');
    revalidatePath('/admin/social-media');
    return { ok: true, message: `Tautan ${data.platform} berhasil dihapus.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function updateOwnAccountAction(formData: FormData): Promise<ActionResult> {
  try {
    const fullName = String(formData.get('full_name') ?? '').trim();
    if (!fullName) return { ok: false, message: 'Nama tampilan tidak boleh kosong.' };

    const admin = await requireAdminSession();
    const supabase = await createClient();

    const { error: dbError } = await supabase
      .from('tuksewu_admin_users')
      .update({ full_name: fullName })
      .eq('id', admin.userId);

    if (dbError) {
      return { ok: false, message: `Gagal memperbarui nama: ${dbError.message}` };
    }

    await supabase.auth.updateUser({ data: { full_name: fullName } });
    revalidatePath('/admin', 'layout');
    revalidatePath('/admin/settings');
    return { ok: true, message: 'Nama tampilan berhasil diperbarui.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function changeOwnPasswordAction(formData: FormData): Promise<ActionResult> {
  try {
    const newPassword = String(formData.get('new_password') ?? '');
    const confirmPassword = String(formData.get('confirm_password') ?? '');

    if (newPassword.length < 8) {
      return { ok: false, message: 'Password baru minimal 8 karakter.' };
    }
    if (newPassword !== confirmPassword) {
      return { ok: false, message: 'Konfirmasi password tidak cocok.' };
    }

    await requireAdminSession();
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      return { ok: false, message: `Gagal mengubah password: ${error.message}` };
    }
    return { ok: true, message: 'Password akun Anda berhasil diperbarui.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function registerStaffUserAction(formData: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdminSession();
    if (!admin.isOwner) {
      return { ok: false, message: 'Hanya Pemilik (Super Admin) yang dapat mengelola akun Staff.' };
    }

    const userId = String(formData.get('id') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim().toLowerCase();
    const fullName = String(formData.get('full_name') ?? '').trim();
    const roleRaw = String(formData.get('role') ?? 'staff').trim();
    const role = roleRaw === 'admin' ? 'admin' : 'staff';

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      return {
        ok: false,
        message: 'User UID tidak valid. Salin UUID akun dari Supabase Dashboard -> Authentication -> Users.',
      };
    }
    if (!email || !email.includes('@')) {
      return { ok: false, message: 'Email akun Staff tidak valid.' };
    }
    if (!fullName) {
      return { ok: false, message: 'Nama lengkap Staff wajib diisi.' };
    }

    const supabase = await createClient();
    const { error } = await supabase.from('tuksewu_admin_users').insert({
      id: userId,
      email,
      full_name: fullName,
      role,
      is_active: true,
    });

    if (error) {
      return { ok: false, message: `Gagal mendaftarkan Staff: ${error.message}` };
    }

    if (role === 'staff') {
      const modules: CmsModule[] = [
        'profile',
        'facilities',
        'gallery',
        'ticket_prices',
        'operating_hours',
        'social_links',
      ];
      await supabase.from('tuksewu_staff_permissions').upsert(
        modules.map((mod) => ({
          admin_user_id: userId,
          module: mod,
          can_view: true,
          can_create: false,
          can_update: false,
          can_delete: false,
        })),
        { onConflict: 'admin_user_id,module' }
      );
    }

    await recordActivityLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: 'create',
      module: 'users',
      targetId: userId,
      details: { email, role },
    });

    revalidatePath('/admin/users');
    return { ok: true, message: `Akun Staff "${fullName}" berhasil ditambahkan.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function updateStaffUserAction(formData: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdminSession();
    if (!admin.isOwner) {
      return { ok: false, message: 'Hanya Pemilik (Super Admin) yang dapat mengubah akun Staff.' };
    }

    const targetId = String(formData.get('id') ?? '').trim();
    const fullName = String(formData.get('full_name') ?? '').trim();
    const roleRaw = String(formData.get('role') ?? 'staff').trim();
    const isActive = formData.get('is_active') === 'true';

    if (!targetId || !fullName) {
      return { ok: false, message: 'ID pengguna dan nama wajib diisi.' };
    }
    if (targetId === admin.userId) {
      return {
        ok: false,
        message: 'Gunakan halaman Pengaturan Akun untuk mengubah profil Anda sendiri.',
      };
    }

    const role = roleRaw === 'admin' ? 'admin' : 'staff';
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('tuksewu_admin_users')
      .update({ full_name: fullName, role, is_active: isActive })
      .eq('id', targetId)
      .neq('role', 'super_admin')
      .select('id')
      .maybeSingle();

    if (error) return { ok: false, message: `Gagal memperbarui Staff: ${error.message}` };
    if (!data) {
      return { ok: false, message: 'Pengguna tidak ditemukan atau tidak dapat memodifikasi Super Admin.' };
    }

    await recordActivityLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: 'update',
      module: 'users',
      targetId,
      details: { role, isActive },
    });

    revalidatePath('/admin/users');
    return { ok: true, message: `Data akun "${fullName}" berhasil diperbarui.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}

export async function saveStaffPermissionsAction(
  targetUserId: string,
  permissions: {
    module: CmsModule;
    can_view: boolean;
    can_create: boolean;
    can_update: boolean;
    can_delete: boolean;
  }[]
): Promise<ActionResult> {
  try {
    const admin = await requireAdminSession();
    if (!admin.isOwner) {
      return { ok: false, message: 'Hanya Pemilik (Super Admin) yang dapat mengatur izin Staff.' };
    }

    const supabase = await createClient();
    const { error } = await supabase.from('tuksewu_staff_permissions').upsert(
      permissions.map((p) => ({
        admin_user_id: targetUserId,
        module: p.module,
        can_view: p.can_view,
        can_create: p.can_create,
        can_update: p.can_update,
        can_delete: p.can_delete,
      })),
      { onConflict: 'admin_user_id,module' }
    );

    if (error) return { ok: false, message: `Gagal menyimpan izin Staff: ${error.message}` };

    await recordActivityLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: 'update_permissions',
      module: 'users',
      targetId: targetUserId,
    });

    revalidatePath('/admin/users');
    return { ok: true, message: 'Hak akses granular Staff berhasil diperbarui.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Terjadi kesalahan.' };
  }
}
