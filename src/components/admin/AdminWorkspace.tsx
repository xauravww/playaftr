'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, ClipboardList, Gamepad2, LogOut, Megaphone, Monitor, ShieldCheck, Utensils } from 'lucide-react';
import { AuthGate } from '@/components/ui/AuthGate';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AdminBookings } from './AdminBookings';
import { AdminBanner } from './AdminBanner';
import { AdminGames, AdminMenu, AdminStations } from './AdminInventory';
import { AdminOperations } from './AdminOperations';
import { AdminStaff } from './AdminStaff';
import { useAdminCafe } from './useAdminCafe';
import { ActionButton, Feedback, type ConfirmAction } from './admin-ui';

const sections = [
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'stations', label: 'Stations', icon: Monitor },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'menu', label: 'Café menu', icon: Utensils },
  { id: 'operations', label: 'Operations', icon: ClipboardList },
  { id: 'staff', label: 'Staff & RBAC', shortLabel: 'Staff', icon: ShieldCheck },
  { id: 'banner', label: 'Website banner', shortLabel: 'Banner', icon: Megaphone },
] as const;

type Section = typeof sections[number]['id'];

export function AdminWorkspace() {
  return (
    <div data-admin-workspace className="min-h-dvh bg-(--bg-paper) text-(--ink-black)">
      <AuthGate requireAdmin>{(_user, logout) => <AdminDashboard onLogout={logout} />}</AuthGate>
    </div>
  );
}

function AdminDashboard({ onLogout }: { onLogout: () => Promise<void> }) {
  const [activeSection, setActiveSection] = useState<Section>('bookings');
  const [confirmation, setConfirmation] = useState<Parameters<ConfirmAction>[0] | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const cafe = useAdminCafe();

  function openSection(section: Section) {
    if (section === activeSection) return;
    setActiveSection(section);
    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>('#admin-content > :not([hidden]) h1');
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  }

  async function signOut() {
    setSigningOut(true);
    setLogoutError(false);
    try {
      await onLogout();
    } catch {
      setLogoutError(true);
      setSigningOut(false);
    }
  }

  const renderSectionLink = (section: typeof sections[number], mobile = false) => {
    const Icon = section.icon;
    const selected = activeSection === section.id;
    return (
      <ActionButton
        key={section.id}
        variant="ghost"
        aria-current={selected ? 'true' : undefined}
        aria-label={section.label}
        onClick={() => openSection(section.id)}
        className={`${selected ? 'border-(--ink-black)! bg-(--acid-lime)!' : 'hover:border-(--ink-black)/20!'} ${mobile ? 'min-w-0! flex-col gap-1! rounded-lg! px-0.5! py-2! text-[11px]! sm:text-sm!' : 'w-full justify-start! rounded-lg! px-3! text-sm!'}`}
      >
        <Icon size={17} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
        {mobile && 'shortLabel' in section ? section.shortLabel : section.label}
      </ActionButton>
    );
  };

  return (
    <>
      <a href="#admin-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-(--acid-lime) focus:p-3">Skip to content</a>
      <header className="sticky top-0 z-30 border-b-2 border-(--ink-black) bg-(--ink-black) text-(--bg-paper) [--admin-focus:var(--acid-lime)]">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span aria-hidden="true" className="hidden size-8 shrink-0 place-items-center rounded-md bg-(--acid-lime) font-dela text-base text-(--ink-black) min-[360px]:grid">P</span>
            <span className="font-dela text-sm tracking-tight sm:text-base">PLAYAFTR</span>
            <span className="hidden border-l border-(--bg-paper)/35 pl-3 text-sm font-semibold text-(--bg-paper)/75 sm:inline">Staff console</span>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link href="/" target="_blank" rel="noopener" aria-label="View site (opens in a new tab)" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold hover:bg-white/10 sm:gap-2 sm:px-3 sm:text-sm">
              <span>View site</span><ArrowUpRight size={16} aria-hidden="true" className="hidden min-[360px]:block" />
            </Link>
            <ActionButton variant="ghost" size="sm" onClick={signOut} disabled={signingOut} aria-label="Sign out" className="border-(--bg-paper)/35! px-2.5! text-(--bg-paper)! hover:bg-white/10! sm:px-3!">
              <LogOut size={16} aria-hidden="true" className="hidden min-[360px]:block" /><span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
            </ActionButton>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-4 pb-12 md:px-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8 lg:pt-8">
        <nav aria-label="Staff sections" className="sticky top-[calc(4rem_+_2px)] z-20 grid min-w-0 grid-cols-5 gap-0.5 self-start rounded-xl border border-(--ink-black)/20 bg-white p-1 sm:gap-1 lg:hidden">
          {sections.map((section) => renderSectionLink(section, true))}
        </nav>

        <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
          <nav aria-label="Staff sections" className="space-y-6 rounded-xl border border-(--ink-black)/20 bg-white p-3">
            <div className="space-y-1">
              <p className="px-3 pt-1 pb-1.5 text-xs font-bold text-(--ink-black)/65">Front desk</p>
              {sections.slice(0, 2).map((section) => renderSectionLink(section))}
            </div>
            <div className="space-y-1 border-t border-(--ink-black)/15 pt-4">
              <p className="px-3 pb-1.5 text-xs font-bold text-(--ink-black)/65">Public website</p>
              {sections.slice(2).map((section) => renderSectionLink(section))}
            </div>
          </nav>
        </aside>

        <main id="admin-content" tabIndex={-1} className="min-w-0 scroll-mt-40 space-y-4 lg:scroll-mt-20">
          {logoutError && <Feedback error>Couldn’t sign out. Try again.</Feedback>}
          <div hidden={activeSection !== 'bookings'}>
            <AdminBookings stations={cafe.data?.stations ?? []} cafeLoading={cafe.loading} cafeError={cafe.error} retryCafe={cafe.reload} confirm={setConfirmation} />
          </div>
          {activeSection === 'stations' && <AdminStations cafe={cafe} confirm={setConfirmation} />}
          {activeSection === 'games' && <AdminGames cafe={cafe} confirm={setConfirmation} />}
          {activeSection === 'menu' && <AdminMenu cafe={cafe} confirm={setConfirmation} />}
          {activeSection === 'operations' && <AdminOperations />}
          {activeSection === 'staff' && <AdminStaff />}
          {activeSection === 'banner' && <AdminBanner cafe={cafe} />}
        </main>
      </div>

      <ConfirmDialog
        open={Boolean(confirmation)}
        title={confirmation?.title ?? ''}
        message={confirmation?.message ?? ''}
        confirmLabel={confirmation?.label}
        cancelLabel="Go back"
        destructive
        onConfirm={() => {
          const run = confirmation?.run;
          setConfirmation(null);
          run?.();
        }}
        onCancel={() => setConfirmation(null)}
      />
    </>
  );
}
