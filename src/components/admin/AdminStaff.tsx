'use client';

import React, { useEffect, useState, type FormEvent } from 'react';
import { Download, Eye, Pencil, UserCheck } from 'lucide-react';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  ActionButton,
  AdminInput,
  EditorHeader,
  EmptyState,
  Feedback,
  ListFooter,
  PAGE_SIZE,
  SearchField,
  SectionHeader,
  StatusBadge,
  panelClass,
  validateRequired,
  type ConfirmAction,
} from './admin-ui';
import { errorMessage } from './admin-request';

const ALL_PERMISSIONS = [
  {
    value: 'bookings',
    label: 'Bookings',
    subPermissions: [
      { value: 'bookings:view', label: 'View' },
      { value: 'bookings:create', label: 'Create walk-in' },
      { value: 'bookings:edit', label: 'Edit / status' },
      { value: 'bookings:delete', label: 'Cancel / delete' },
    ],
  },
  {
    value: 'stations',
    label: 'Stations',
    subPermissions: [
      { value: 'stations:view', label: 'View' },
      { value: 'stations:create', label: 'Create' },
      { value: 'stations:edit', label: 'Edit' },
      { value: 'stations:delete', label: 'Delete' },
    ],
  },
  {
    value: 'games',
    label: 'Games',
    subPermissions: [
      { value: 'games:view', label: 'View' },
      { value: 'games:create', label: 'Create' },
      { value: 'games:edit', label: 'Edit' },
      { value: 'games:delete', label: 'Delete' },
    ],
  },
  {
    value: 'menu',
    label: 'Café menu',
    subPermissions: [
      { value: 'menu:view', label: 'View' },
      { value: 'menu:create', label: 'Create' },
      { value: 'menu:edit', label: 'Edit / stock' },
      { value: 'menu:delete', label: 'Delete' },
    ],
  },
  {
    value: 'operations',
    label: 'Operations',
    subPermissions: [
      { value: 'operations:view', label: 'View' },
      { value: 'operations:create', label: 'Create' },
      { value: 'operations:edit', label: 'Edit' },
      { value: 'operations:delete', label: 'Delete' },
    ],
  },
  {
    value: 'pricing',
    label: 'Pricing & offers',
    subPermissions: [
      { value: 'pricing:view', label: 'View' },
      { value: 'pricing:edit', label: 'Edit rules & coupons' },
    ],
  },
  {
    value: 'wallet',
    label: 'Customer wallet',
    subPermissions: [
      { value: 'wallet:view', label: 'View balance' },
      { value: 'wallet:edit', label: 'Add / deduct money' },
    ],
  },
  {
    value: 'staff',
    label: 'Staff & activity',
    subPermissions: [
      { value: 'staff:view', label: 'View staff & logs' },
      { value: 'staff:edit', label: 'Manage staff (owner)' },
    ],
  },
  {
    value: 'banner',
    label: 'Banner',
    subPermissions: [
      { value: 'banner:view', label: 'View' },
      { value: 'banner:edit', label: 'Edit' },
    ],
  },
] as const;

type StaffMember = {
  id: string;
  name: string;
  email: string;
  role?: string;
  is_banned?: boolean;
  permissions?: string[];
};

type DirectoryUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
};

type StaffLog = {
  id: string;
  staff_id: string;
  staff_name: string;
  staff_email?: string | null;
  action: string;
  details: string;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: string;
};

export function AdminStaff({ canManage = false, confirm }: { canManage?: boolean; confirm?: ConfirmAction }) {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [canImpersonate, setCanImpersonate] = useState(false);
  const [logs, setLogs] = useState<StaffLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeTab, setActiveTab] = useState<'staff' | 'users' | 'activity'>('staff');
  const [search, setSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userLimit, setUserLimit] = useState(PAGE_SIZE);
  const [impersonatingId, setImpersonatingId] = useState('');
  const [permFilter, setPermFilter] = useState('all');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const [logSearch, setLogSearch] = useState('');
  const [logActionFilter, setLogActionFilter] = useState('all');
  const [logSort, setLogSort] = useState<'newest' | 'oldest'>('newest');
  const [logLimit, setLogLimit] = useState(PAGE_SIZE);
  const [selectedLog, setSelectedLog] = useState<StaffLog | null>(null);

  const [shifts, setShifts] = useState<{ id: string; staff_name?: string; date: string; clock_in: string; clock_out?: string | null }[]>([]);
  const [shiftBusy, setShiftBusy] = useState(false);
  const [editor, setEditor] = useState<StaffMember | 'new' | null>(null);
  const [saving, setSaving] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/staff');
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not load staff & RBAC.');
      }
      const data = await res.json();
      setStaff(data.staff || []);
      setLogs(data.logs || []);

      const shiftsRes = await fetch('/api/platform?resource=shifts');
      if (shiftsRes.ok) {
        const shiftsData = await shiftsRes.json();
        setShifts(shiftsData.shifts || []);
      }

      const usersRes = await fetch('/api/admin/impersonate');
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users || []);
        setCanImpersonate(true);
      } else {
        setCanImpersonate(false);
      }
    } catch (err) {
      setLoadError(errorMessage(err, 'Could not load staff & RBAC.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  async function clock(action: 'clockIn' | 'clockOut') {
    setShiftBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload: {} }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not record attendance.');
      await load();
      setNotice({ text: action === 'clockIn' ? 'Clocked in.' : 'Clocked out.' });
    } catch (err) {
      setNotice({ text: errorMessage(err, 'Could not record attendance.'), error: true });
    } finally {
      setShiftBusy(false);
    }
  }

  async function patchAccount(id: string, patch: Record<string, unknown>, message: string) {
    setNotice(null);
    try {
      const res = await fetch('/api/staff', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update the account.');
      await load();
      setNotice({ text: message });
    } catch (err) {
      setNotice({ text: errorMessage(err, 'Could not update the account.'), error: true });
    }
  }

  function openEditor(target: StaffMember | 'new') {
    setEditor(target);
    setNotice(null);
    setEditorError('');
  }

  function closeEditor() {
    const focusId = editor && editor !== 'new' ? `edit-staff-${editor.id}` : 'add-staff-member';
    setEditor(null);
    requestAnimationFrame(() => (document.getElementById(focusId) ?? document.getElementById('add-staff-member'))?.focus());
  }

  const term = search.trim().toLowerCase();
  const filteredStaff = staff.filter((member) => {
    const perms = Array.isArray(member.permissions) ? member.permissions : [];
    const matchesSearch = `${member.name} ${member.email}`.toLowerCase().includes(term);
    const matchesFilter = permFilter === 'all' || perms.includes(permFilter);
    return matchesSearch && matchesFilter;
  });

  const userTerm = userSearch.trim().toLowerCase();
  const filteredUsers = users.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(userTerm));

  async function startImpersonation(target: DirectoryUser) {
    if (impersonatingId) return;
    setImpersonatingId(target.id);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: target.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not start impersonation.');
      }
      window.location.href = '/account';
    } catch (err) {
      setNotice({ text: errorMessage(err, 'Could not start impersonation.'), error: true });
      setImpersonatingId('');
    }
  }

  const logActions = Array.from(new Set(logs.map((l) => l.action))).sort();
  const logTerm = logSearch.trim().toLowerCase();
  const filteredLogs = logs
    .filter((log) => {
      const matchesSearch = `${log.staff_name} ${log.staff_email || ''} ${log.action} ${log.details} ${log.ip_address || ''}`.toLowerCase().includes(logTerm);
      const matchesAction = logActionFilter === 'all' || log.action === logActionFilter;
      return matchesSearch && matchesAction;
    })
    .sort((a, b) => {
      const diff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return logSort === 'oldest' ? diff : -diff;
    });

  function exportLogsCsv() {
    const headers = ['ID', 'Timestamp', 'Staff Name', 'Staff ID', 'Action', 'Details', 'IP Address', 'User Agent'];
    const escape = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredLogs.map((l) => [
      l.id,
      l.created_at,
      l.staff_name,
      l.staff_id,
      l.action,
      l.details,
      l.ip_address || '',
      l.user_agent || '',
    ].map(escape).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `staff-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (selectedLog) {
    return (
      <div className="max-w-3xl space-y-5 sm:space-y-6">
        <EditorHeader
          title="Activity details"
          description={`${selectedLog.staff_name}${selectedLog.staff_email ? ` (${selectedLog.staff_email})` : ''} · ${selectedLog.action}`}
          backLabel="Back to recent activity"
          onBack={() => setSelectedLog(null)}
        />
        <div className={`${panelClass} divide-y divide-(--ink-black)/15`}>
          {[
            ['Log ID', selectedLog.id],
            ['Timestamp', new Date(selectedLog.created_at).toLocaleString()],
            ['Staff', `${selectedLog.staff_name}${selectedLog.staff_email ? ` (${selectedLog.staff_email})` : ''} · ${selectedLog.staff_id}`],
            ['Action', selectedLog.action],
            ['Details', selectedLog.details],
            ['IP address', selectedLog.ip_address || 'Not recorded'],
            ['User agent', selectedLog.user_agent || 'Not recorded'],
          ].map(([label, value]) => (
            <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4 sm:px-5">
              <span className="text-sm font-bold text-(--ink-black)/75">{label}</span>
              <span className="wrap-anywhere text-sm">{value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (editor) {
    return (
      <div className="max-w-3xl space-y-5 sm:space-y-6">
        <EditorHeader
          title={editor === 'new' ? 'Add staff member' : 'Edit permissions'}
          description={editor === 'new' ? 'Create a staff account and choose which admin sections they can access.' : `Update role permissions for ${editor.name}.`}
          backLabel="Back to staff & RBAC"
          onBack={closeEditor}
          busy={saving}
        />
        <StaffEditor
          member={editor === 'new' ? undefined : editor}
          saving={saving}
          error={editorError}
          onCancel={closeEditor}
          onSave={async (payload) => {
            setSaving(true);
            setEditorError('');
            try {
              const isNew = editor === 'new';
              const res = await fetch('/api/staff', {
                method: isNew ? 'POST' : 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
              });
              const data = await res.json().catch(() => ({}));
              if (!res.ok) {
                throw new Error(data.error || 'Could not save staff changes.');
              }
              await load();
              if (isNew) {
                setSearch('');
                setPermFilter('all');
                setLimit(PAGE_SIZE);
              }
              closeEditor();
              setNotice({ text: isNew ? `${payload.name} added to staff.` : `Permissions updated for ${editor.name}.` });
            } catch (err) {
              setEditorError(errorMessage(err, 'Could not save staff changes.'));
            } finally {
              setSaving(false);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Staff & RBAC"
        description="Manage staff accounts, role permissions, and recent activity."
        action={!loading && !loadError && canManage ? 'Add staff member' : undefined}
        actionId="add-staff-member"
        onAction={() => openEditor('new')}
      />

      <section className={`${panelClass} space-y-3 p-4 sm:p-5`} aria-label="Staff attendance">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">Attendance</h2>
            <p className="text-sm text-(--ink-black)/75">Clock in and out for today’s shift. Latest shifts are listed below.</p>
          </div>
          <div className="flex gap-2">
            <ActionButton size="sm" disabled={shiftBusy} onClick={() => void clock('clockIn')}>Clock in</ActionButton>
            <ActionButton size="sm" variant="secondary" disabled={shiftBusy} onClick={() => void clock('clockOut')}>Clock out</ActionButton>
          </div>
        </div>
        {shifts.length ? (
          <ul className="divide-y divide-(--ink-black)/10">
            {shifts.slice(0, 8).map((shift) => (
              <li key={shift.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="font-semibold">{shift.staff_name || 'Staff'} · {shift.date}</span>
                <span className="tabular-nums text-(--ink-black)/75">{new Date(shift.clock_in).toLocaleTimeString()} to {shift.clock_out ? new Date(shift.clock_out).toLocaleTimeString() : 'still in'}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-(--ink-black)/75">No shifts recorded yet.</p>}
      </section>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Staff & RBAC views">
        <ActionButton
          role="tab"
          aria-selected={activeTab === 'staff'}
          size="sm"
          variant={activeTab === 'staff' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('staff')}
        >
          Staff &amp; permissions ({staff.length})
        </ActionButton>
        {canImpersonate && (
          <ActionButton
            role="tab"
            aria-selected={activeTab === 'users'}
            size="sm"
            variant={activeTab === 'users' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </ActionButton>
        )}
        <ActionButton
          role="tab"
          aria-selected={activeTab === 'activity'}
          size="sm"
          variant={activeTab === 'activity' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('activity')}
        >
          Recent activity ({logs.length})
        </ActionButton>
      </div>

      {activeTab === 'staff' ? (
      <section className={panelClass} aria-label="Staff & RBAC list" aria-busy={loading}>
        {loading && staff.length === 0 ? (
          <div className="px-5 py-8" role="status">Loading staff &amp; RBAC…</div>
        ) : loadError && staff.length === 0 ? (
          <EmptyState
            title="Staff & RBAC couldn’t load"
            action={<ActionButton variant="secondary" onClick={() => void load()}>Try again</ActionButton>}
          >
            {loadError}
          </EmptyState>
        ) : (
          <>
            <div className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_12rem] sm:px-5">
              <SearchField
                label="Search staff"
                placeholder="Search staff by name or email"
                value={search}
                onChange={(value) => { setSearch(value); setLimit(PAGE_SIZE); }}
              />
              <CustomSelect
                ariaLabel="Filter by permission"
                value={permFilter}
                onChange={(value) => { setPermFilter(value); setLimit(PAGE_SIZE); }}
                options={[
                  { value: 'all', label: 'All permissions' },
                  ...ALL_PERMISSIONS.map((p) => ({ value: p.value, label: p.label })),
                ]}
              />
              {notice && (
                <div className="sm:col-span-full">
                  <Feedback error={notice.error}>{notice.text}</Feedback>
                </div>
              )}
            </div>

            {filteredStaff.length ? (
              <ul className="divide-y divide-(--ink-black)/15 border-t border-(--ink-black)/15">
                {filteredStaff.slice(0, limit).map((member) => {
                  const perms = Array.isArray(member.permissions) ? member.permissions : [];
                  const enabledSections = ALL_PERMISSIONS.filter((p) => perms.includes(p.value));
                  const sectionSummary = enabledSections.length === 0
                    ? 'No permissions'
                    : enabledSections.length === ALL_PERMISSIONS.length
                      ? 'All 6 sections'
                      : enabledSections.length <= 2
                        ? enabledSections.map((p) => p.label).join(', ')
                        : `${enabledSections.slice(0, 2).map((p) => p.label).join(', ')} +${enabledSections.length - 2} more`;
                  const totalSubPerms = ALL_PERMISSIONS.reduce((sum, p) => sum + p.subPermissions.length, 0);
                  const grantedSubPerms = ALL_PERMISSIONS.reduce(
                    (sum, p) => sum + (perms.includes(p.value) ? p.subPermissions.filter((s) => perms.includes(s.value)).length : 0),
                    0,
                  );
                  const pct = totalSubPerms > 0 ? Math.round((grantedSubPerms / totalSubPerms) * 100) : 0;
                  const tone = grantedSubPerms === totalSubPerms ? 'live' : grantedSubPerms > 0 ? 'ready' : 'muted';
                  const badgeText = grantedSubPerms === totalSubPerms
                    ? 'Full access'
                    : grantedSubPerms > 0
                      ? `Partial access (${pct}%)`
                      : 'No access';

                  return (
                    <li
                      key={member.id}
                      className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5"
                    >
                      <div className="min-w-0">
                        <h2 className="wrap-anywhere leading-tight font-bold">{member.name}</h2>
                        <p className="mt-0.5 wrap-anywhere text-sm text-(--ink-black)/75">
                          {member.email} · {sectionSummary}
                        </p>
                      </div>
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:justify-end">
                        <StatusBadge tone={tone}>{badgeText}</StatusBadge>
                        {canManage && (
                          <ActionButton
                            id={`edit-staff-${member.id}`}
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit permissions for ${member.name}`}
                            className="gap-1.5! px-2!"
                            onClick={() => openEditor(member)}
                          >
                            <Pencil size={14} aria-hidden="true" /> Edit
                          </ActionButton>
                        )}
                        {canManage && member.role !== 'owner' && (
                          <ActionButton
                            variant="ghost"
                            size="sm"
                            aria-label={`Remove staff access for ${member.name}`}
                            className="px-2! text-(--status-danger-ink)!"
                            onClick={() => {
                              const run = () => void patchAccount(member.id, { removeStaff: true }, `${member.name} no longer has staff access.`);
                              if (confirm) confirm({ title: 'Remove staff access?', message: `${member.name} will be turned back into a regular customer account and signed out of the staff console.`, label: 'Remove staff access', run });
                              else run();
                            }}
                          >
                            Remove
                          </ActionButton>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="border-t border-(--ink-black)/15">
                <EmptyState
                  title={staff.length ? 'No matching staff members' : 'No staff accounts yet'}
                  action={staff.length ? (
                    <ActionButton variant="secondary" size="sm" onClick={() => { setSearch(''); setPermFilter('all'); }}>
                      Clear filters
                    </ActionButton>
                  ) : (
                    <ActionButton size="sm" onClick={() => openEditor('new')}>Add staff member</ActionButton>
                  )}
                >
                  {staff.length ? 'Try another name, email, or permission filter.' : 'Add a staff account to delegate admin access.'}
                </EmptyState>
              </div>
            )}

            <ListFooter shown={limit} total={filteredStaff.length} onMore={() => setLimit((n) => n + PAGE_SIZE)} />
          </>
        )}
      </section>
      ) : activeTab === 'users' ? (
      <section className={panelClass} aria-label="Users directory">
        <div className="px-4 py-4 sm:px-5">
          <SearchField
            label="Search users"
            placeholder="Search users by name, email, or role"
            value={userSearch}
            onChange={(value) => { setUserSearch(value); setUserLimit(PAGE_SIZE); }}
          />
          {notice && (
            <div className="mt-3">
              <Feedback error={notice.error}>{notice.text}</Feedback>
            </div>
          )}
        </div>
        {filteredUsers.length ? (
          <ul className="divide-y divide-(--ink-black)/15 border-t border-(--ink-black)/15">
            {filteredUsers.slice(0, userLimit).map((u) => (
              <li
                key={u.id}
                className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5"
              >
                <div className="min-w-0">
                  <h2 className="wrap-anywhere leading-tight font-bold">{u.name}</h2>
                  <p className="mt-0.5 wrap-anywhere text-sm text-(--ink-black)/75">
                    {u.email} · {u.role}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                  <StatusBadge tone={u.role === 'admin' ? 'live' : 'neutral'}>{u.role}</StatusBadge>
                  {canManage && (
                    <ActionButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`${(u as { is_banned?: boolean }).is_banned ? 'Unban' : 'Ban'} ${u.name}`}
                      className="px-2!"
                      onClick={() => {
                        const banned = !(u as { is_banned?: boolean }).is_banned;
                        const run = () => void patchAccount(u.id, { isBanned: banned }, banned ? `${u.name} banned.` : `${u.name} unbanned.`);
                        if (confirm) confirm({ title: banned ? 'Ban this account?' : 'Unban this account?', message: banned ? `${u.name} will be signed out and cannot sign in or book.` : `${u.name} will be able to sign in again.`, label: banned ? 'Ban account' : 'Unban account', run });
                        else run();
                      }}
                    >
                      {(u as { is_banned?: boolean }).is_banned ? 'Unban' : 'Ban'}
                    </ActionButton>
                  )}
                  <ActionButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={Boolean(impersonatingId)}
                    className="gap-1.5!"
                    onClick={() => void startImpersonation(u)}
                  >
                    <UserCheck size={14} aria-hidden="true" />
                    {impersonatingId === u.id ? 'Starting…' : 'Impersonate'}
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="border-t border-(--ink-black)/15">
            <EmptyState
              title="No matching users"
              action={
                <ActionButton variant="secondary" size="sm" onClick={() => setUserSearch('')}>
                  Clear search
                </ActionButton>
              }
            >
              Try another name, email, or role.
            </EmptyState>
          </div>
        )}
        <ListFooter shown={userLimit} total={filteredUsers.length} onMore={() => setUserLimit((n) => n + PAGE_SIZE)} />
      </section>
      ) : (
      <section className={panelClass} aria-label="Recent staff activity">
        {logs.length === 0 ? (
          <EmptyState title="No activity logged yet">
            Staff account and permission changes will appear here.
          </EmptyState>
        ) : (
          <>
            <div className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_10rem_9rem_auto] sm:px-5">
              <SearchField
                label="Search activity"
                placeholder="Search by staff, action, details, or IP"
                value={logSearch}
                onChange={(value) => { setLogSearch(value); setLogLimit(PAGE_SIZE); }}
              />
              <CustomSelect
                ariaLabel="Filter by action"
                value={logActionFilter}
                onChange={(value) => { setLogActionFilter(value); setLogLimit(PAGE_SIZE); }}
                options={[
                  { value: 'all', label: 'All actions' },
                  ...logActions.map((a) => ({ value: a, label: a })),
                ]}
              />
              <CustomSelect
                ariaLabel="Sort activity"
                value={logSort}
                onChange={(value) => setLogSort(value as 'newest' | 'oldest')}
                options={[
                  { value: 'newest', label: 'Newest first' },
                  { value: 'oldest', label: 'Oldest first' },
                ]}
              />
              <ActionButton
                type="button"
                variant="secondary"
                size="sm"
                className="gap-1.5!"
                disabled={filteredLogs.length === 0}
                onClick={exportLogsCsv}
              >
                <Download size={15} aria-hidden="true" /> Export
              </ActionButton>
            </div>

            {filteredLogs.length ? (
              <ul className="divide-y divide-(--ink-black)/15 border-t border-(--ink-black)/15">
                {filteredLogs.slice(0, logLimit).map((log) => (
                  <li
                    key={log.id}
                    className="grid min-w-0 gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="wrap-anywhere text-sm font-bold">{log.staff_name}{log.staff_email ? ` (${log.staff_email})` : ''} · {log.action}</p>
                      <p className="mt-0.5 wrap-anywhere text-sm text-(--ink-black)/75">
                        {log.details}{log.ip_address ? ` · IP ${log.ip_address}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                      <StatusBadge tone="neutral">{new Date(log.created_at).toLocaleString()}</StatusBadge>
                      <ActionButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="gap-1.5! px-2!"
                        aria-label={`View details for ${log.action}`}
                        onClick={() => setSelectedLog(log)}
                      >
                        <Eye size={14} aria-hidden="true" /> View
                      </ActionButton>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="border-t border-(--ink-black)/15">
                <EmptyState
                  title="No matching activity"
                  action={
                    <ActionButton variant="secondary" size="sm" onClick={() => { setLogSearch(''); setLogActionFilter('all'); }}>
                      Clear filters
                    </ActionButton>
                  }
                >
                  Try another search term or action filter.
                </EmptyState>
              </div>
            )}
            <ListFooter shown={logLimit} total={filteredLogs.length} onMore={() => setLogLimit((n) => n + PAGE_SIZE)} />
          </>
        )}
      </section>
      )}
    </div>
  );
}

function StaffEditor({
  member,
  saving,
  error,
  onCancel,
  onSave,
}: {
  member?: StaffMember;
  saving: boolean;
  error?: string;
  onCancel: () => void;
  onSave: (payload: { id?: string; name?: string; email?: string; password?: string; permissions: string[] }) => Promise<void>;
}) {
  const isNew = !member;
  const [name, setName] = useState(member?.name ?? '');
  const [email, setEmail] = useState(member?.email ?? '');
  const [password, setPassword] = useState('');
  const [permissions, setPermissions] = useState<string[]>(
    Array.isArray(member?.permissions) ? member.permissions : ['bookings', 'operations'],
  );
  const [attempted, setAttempted] = useState(false);

  const nameError = validateRequired('a staff name');
  const emailError = (v: string) => (v.trim() && v.includes('@') ? null : 'Enter a valid email address.');
  const passwordError = (v: string) => (v.length >= 6 ? null : 'Enter a password of at least 6 characters.');

  function toggleSection(sectionValue: string, subValues: readonly string[]) {
    setPermissions((prev) => {
      if (prev.includes(sectionValue)) {
        return prev.filter((p) => p !== sectionValue && !p.startsWith(`${sectionValue}:`));
      }
      return [...prev, sectionValue, ...subValues];
    });
  }

  function toggleSubPerm(subValue: string) {
    setPermissions((prev) => (prev.includes(subValue) ? prev.filter((p) => p !== subValue) : [...prev, subValue]));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (saving) return;
    if (isNew && (nameError(name) || emailError(email) || passwordError(password))) return;
    void onSave(
      isNew
        ? { name: name.trim(), email: email.trim().toLowerCase(), password, permissions }
        : { id: member.id, permissions },
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`${panelClass} space-y-5 p-4 sm:p-6`}>
      {isNew ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            label="Full name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            validate={nameError}
            error={attempted ? nameError(name) ?? undefined : undefined}
          />
          <AdminInput
            label="Email address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            validate={emailError}
            error={attempted ? emailError(email) ?? undefined : undefined}
          />
          <div className="sm:col-span-2">
            <AdminInput
              label="Temporary password"
              type="password"
              required
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              validate={passwordError}
              error={attempted ? passwordError(password) ?? undefined : undefined}
            />
          </div>
        </div>
      ) : (
        <div className="border-b border-(--ink-black)/15 pb-4">
          <p className="font-bold">{member.name}</p>
          <p className="text-sm text-(--ink-black)/75">{member.email}</p>
        </div>
      )}

      <div className="space-y-3">
        <p className="text-sm font-bold">Section permissions &amp; sub-permissions</p>
        <div className="divide-y divide-(--ink-black)/15 rounded-lg border border-(--ink-black)/20">
          {ALL_PERMISSIONS.map((perm) => {
            const sectionActive = permissions.includes(perm.value);
            return (
              <div key={perm.value} className="space-y-2.5 p-3.5">
                <label className="flex cursor-pointer items-center gap-2.5 font-bold">
                  <input
                    type="checkbox"
                    checked={sectionActive}
                    onChange={() => toggleSection(perm.value, perm.subPermissions.map((s) => s.value))}
                    className="size-4 accent-(--ink-black)"
                  />
                  <span>{perm.label}</span>
                </label>
                {sectionActive && (
                  <div className="flex flex-wrap gap-x-4 gap-y-2 pl-6">
                    {perm.subPermissions.map((sub) => (
                      <label key={sub.value} className="flex cursor-pointer items-center gap-2 text-sm text-(--ink-black)/85">
                        <input
                          type="checkbox"
                          checked={permissions.includes(sub.value)}
                          onChange={() => toggleSubPerm(sub.value)}
                          className="size-3.5 accent-(--ink-black)"
                        />
                        <span>{sub.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {error && <Feedback error>{error}</Feedback>}

      <div className="flex flex-wrap items-center gap-3 border-t border-(--ink-black)/15 pt-4">
        <ActionButton type="submit" disabled={saving}>
          {saving ? 'Saving…' : isNew ? 'Create staff member' : 'Save permissions'}
        </ActionButton>
        <ActionButton type="button" variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </ActionButton>
      </div>
    </form>
  );
}
