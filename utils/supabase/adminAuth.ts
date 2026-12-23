import { redirect } from 'next/navigation';
import { createClient } from './server';

export type AdminRole = 'super_admin' | 'admin' | 'staff';
export type CmsModule =
  | 'profile'
  | 'facilities'
  | 'gallery'
  | 'ticket_prices'
  | 'operating_hours'
  | 'social_links';
export type PermissionAction = 'view' | 'create' | 'update' | 'delete';

export interface StaffModulePermission {
  module: CmsModule;
  can_view: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
}

export interface AdminSessionContext {
  userId: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
  isOwner: boolean;
  permissions: Record<CmsModule, StaffModulePermission>;
}

const ALL_MODULES: CmsModule[] = [
  'profile',
  'facilities',
  'gallery',
  'ticket_prices',
  'operating_hours',
  'social_links',
];

function createDefaultPermissions(fullAccess: boolean): Record<CmsModule, StaffModulePermission> {
  const map = {} as Record<CmsModule, StaffModulePermission>;
  for (const mod of ALL_MODULES) {
    map[mod] = {
      module: mod,
      can_view: fullAccess,
      can_create: fullAccess,
      can_update: fullAccess,
      can_delete: fullAccess,
    };
  }
  return map;
}

export function isOwnerRole(role: string): boolean {
  return role === 'super_admin';
}

export function canPerformModuleAction(
  admin: AdminSessionContext,
  module: CmsModule,
  action: PermissionAction
): boolean {
  if (!admin.isActive) return false;
  if (admin.role === 'super_admin' || admin.role === 'admin') return true;
  const perm = admin.permissions[module];
  if (!perm) return false;
  if (action === 'view') return perm.can_view;
  if (action === 'create') return perm.can_create;
  if (action === 'update') return perm.can_update;
  if (action === 'delete') return perm.can_delete;
  return false;
}

export async function getAdminAuthStatus(): Promise<{
  authenticated: boolean;
  userEmail: string | null;
  userId: string | null;
  admin: AdminSessionContext | null;
  schemaMissing: boolean;
  errorMessage: string | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      authenticated: false,
      userEmail: null,
      userId: null,
      admin: null,
      schemaMissing: false,
      errorMessage: null,
    };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('tuksewu_admin_users')
    .select('id, email, full_name, role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (adminError) {
    const schemaMissing =
      adminError.code === '42P01' ||
      adminError.message.toLowerCase().includes('does not exist') ||
      adminError.message.toLowerCase().includes('schema cache');

    return {
      authenticated: true,
      userEmail: user.email ?? null,
      userId: user.id,
      admin: null,
      schemaMissing,
      errorMessage: adminError.message,
    };
  }

  if (!adminRow || !adminRow.is_active) {
    return {
      authenticated: true,
      userEmail: user.email ?? null,
      userId: user.id,
      admin: null,
      schemaMissing: false,
      errorMessage: adminRow && !adminRow.is_active ? 'Akun admin Anda berstatus nonaktif.' : null,
    };
  }

  const role = (
    adminRow.role === 'super_admin' || adminRow.role === 'admin' || adminRow.role === 'staff'
      ? adminRow.role
      : 'staff'
  ) as AdminRole;

  const fullAccess = role === 'super_admin' || role === 'admin';
  const permissions = createDefaultPermissions(fullAccess);

  if (role === 'staff') {
    const { data: permRows } = await supabase
      .from('tuksewu_staff_permissions')
      .select('module, can_view, can_create, can_update, can_delete')
      .eq('admin_user_id', user.id);

    if (permRows) {
      for (const row of permRows) {
        if (ALL_MODULES.includes(row.module as CmsModule)) {
          const mod = row.module as CmsModule;
          permissions[mod] = {
            module: mod,
            can_view: Boolean(row.can_view),
            can_create: Boolean(row.can_create),
            can_update: Boolean(row.can_update),
            can_delete: Boolean(row.can_delete),
          };
        }
      }
    }
  }

  return {
    authenticated: true,
    userEmail: user.email ?? adminRow.email,
    userId: user.id,
    admin: {
      userId: user.id,
      email: user.email ?? adminRow.email,
      fullName: adminRow.full_name,
      role,
      isActive: adminRow.is_active,
      isOwner: role === 'super_admin',
      permissions,
    },
    schemaMissing: false,
    errorMessage: null,
  };
}

export async function requireAdminSession(): Promise<AdminSessionContext> {
  const status = await getAdminAuthStatus();
  if (!status.authenticated) {
    redirect('/admin/login');
  }
  if (!status.admin) {
    redirect('/admin/unauthorized');
  }
  return status.admin;
}

export async function requireModuleAccess(
  module: CmsModule,
  action: PermissionAction
): Promise<AdminSessionContext> {
  const admin = await requireAdminSession();
  if (!canPerformModuleAction(admin, module, action)) {
    throw new Error(`Anda tidak memiliki izin '${action}' untuk modul '${module}'.`);
  }
  return admin;
}

export async function recordActivityLog(params: {
  actorId: string;
  actorEmail: string;
  action: string;
  module: string;
  targetId?: string | null;
  details?: Record<string, string | number | boolean | null>;
}) {
  try {
    const supabase = await createClient();
    await supabase.from('tuksewu_activity_logs').insert({
      actor_id: params.actorId,
      actor_email: params.actorEmail,
      action: params.action,
      module: params.module,
      target_id: params.targetId ?? null,
      details: params.details ?? null,
    });
  } catch {
    // Log bersifat non-blocking jika tabel migrasi aktivitas belum diterapkan
  }
}
