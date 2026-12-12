// Role-based access helpers shared by API routes and the staff console.
// Owner: role 'owner', or an admin whose email matches OWNER_EMAIL.
// The owner always has every permission, including when doing staff work.
// Staff: role 'admin' with an explicit permissions list.
export type StaffRole = 'user' | 'admin' | 'owner';

export type PermissionUser = {
  email: string | null;
  role: StaffRole;
  permissions?: string[];
};

export function parsePermissions(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.filter((item): item is string => typeof item === 'string');
    } catch {
      return [];
    }
  }
  return [];
}

export function ownerEmail(): string {
  return process.env.OWNER_EMAIL?.trim().toLowerCase() ?? '';
}

export function isOwner(user: PermissionUser | null | undefined): boolean {
  if (!user) return false;
  if (user.role === 'owner') return true;
  if (user.role !== 'admin') return false;
  const expected = ownerEmail();
  return Boolean(expected) && (user.email ?? '').toLowerCase() === expected;
}

export function effectiveRole(user: PermissionUser | null | undefined): StaffRole {
  if (!user) return 'user';
  return isOwner(user) ? 'owner' : user.role;
}

export function isStaff(user: PermissionUser | null | undefined): boolean {
  return Boolean(user) && (user!.role === 'admin' || user!.role === 'owner' || isOwner(user));
}

// permission examples: 'bookings:view', 'bookings:create', 'stations:edit',
// 'menu:delete', 'operations:edit', 'pricing:edit', 'wallet:edit',
// 'staff:view', 'banner:edit'. A bare section ('bookings') also grants it.
export function hasPermission(user: PermissionUser | null | undefined, permission: string): boolean {
  if (!user || !isStaff(user)) return false;
  if (isOwner(user)) return true;
  const granted = Array.isArray(user.permissions) ? user.permissions : [];
  if (granted.includes(permission)) return true;
  const section = permission.split(':')[0];
  return granted.includes(section);
}
