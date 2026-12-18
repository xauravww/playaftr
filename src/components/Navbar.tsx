'use client';

import { useCallback, useEffect, useId, useRef, useState, type ComponentProps, type Ref } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ArrowUpRight, AtSign, ChevronDown, Clock, LogOut, MapPin, Menu, MessageCircle, Shield, User, X } from 'lucide-react';
import { INSTAGRAM_URL, WHATSAPP_URL } from '@/lib/contact';
import { GOOGLE_MAPS_URL, OPENING_HOURS, PLACE_ADDRESS } from '@/lib/place';
import { Button } from '@/components/ui/Button';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { NAV_LABELS } from '@/lib/i18n';
import { useLang, useT } from '@/context/LangContext';

const pages = [
  { href: '/', key: 'home' },
  { href: '/games', key: 'games' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const;

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink-black)';

function Brand({ brandRef }: { brandRef?: Ref<HTMLAnchorElement> }) {
  const t = useT();
  return (
    <Link ref={brandRef} href="/" aria-label={t('PlayAftr home')} className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md bg-(--acid-lime) font-dela text-base text-(--ink-black)">P</span>
      <span className="hidden font-dela text-sm leading-none tracking-tight min-[360px]:inline sm:text-base lg:text-lg">PLAYAFTR</span>
    </Link>
  );
}

function BookLink({ href = '/book', current, inDrawer = false, onNavigate, label = 'Book a slot', shortLabel }: {
  href?: string;
  current: boolean;
  inDrawer?: boolean;
  onNavigate?: ComponentProps<typeof Link>['onNavigate'];
  label?: string;
  shortLabel?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      onNavigate={onNavigate}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border-2 px-2.5 text-sm font-bold motion-safe:transition-colors sm:px-3.5 ${inDrawer ? `w-full border-(--ink-black) bg-(--acid-lime) text-(--ink-black) ${focusRing}` : current ? 'border-(--acid-lime)/70 text-(--acid-lime) hover:bg-white/10' : 'border-(--acid-lime) bg-(--acid-lime) text-(--ink-black) hover:bg-[#c5db1c]'}`}
    >
      {shortLabel && !inDrawer ? (
        <>
          <span className="sm:hidden">{shortLabel}</span>
          <span className="hidden sm:inline">{label}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
      <ArrowRight size={16} className={inDrawer ? 'shrink-0' : 'hidden shrink-0 sm:block'} aria-hidden="true" />
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  return <Navigation key={pathname} pathname={pathname} />;
}

function Navigation({ pathname }: { pathname: string }) {
  const { lang, t } = useLang();
  const labels = NAV_LABELS[lang];
  const [open, setOpen] = useState(false);
  const [businessOpen, setBusinessOpen] = useState<boolean | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const menuId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/platform?resource=business-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.open === 'boolean') setBusinessOpen(data.open);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.user) setUser(data.user);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    if (!userMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [userMenuOpen]);

  async function handleLogout() {
    setUserMenuOpen(false);
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    window.location.href = '/';
  }

  const closeMenu = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia('(min-width: 64rem)');
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });

    function handleResize() {
      if (!desktop.matches) return;
      closeMenu(false);
      requestAnimationFrame(() => brandRef.current?.focus({ preventScroll: true }));
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;

      const controls = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!panelRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    desktop.addEventListener('change', handleResize);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener('change', handleResize);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeMenu, open]);

  const isCurrent = (href: string) => pathname === href || (href !== '/' && pathname?.startsWith(`${href}/`));
  const closeForLink = (href: string) => closeMenu(pathname === href);

  return (
    <>
      <header inert={open} className="sticky top-0 z-40 border-b-2 border-(--ink-black) bg-(--ink-black) text-(--bg-paper) [--admin-focus:var(--acid-lime)]">
        <nav aria-label={t('Main navigation')} className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 md:px-8">
          <Brand brandRef={brandRef} />

          <ul className="hidden min-w-0 items-center gap-0.5 lg:flex lg:gap-1">
            {pages.map(({ href, key }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? 'page' : undefined}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2.5 text-sm font-semibold motion-safe:transition-colors lg:px-3.5 ${isCurrent(href) ? 'bg-white/12 text-(--bg-paper)' : 'text-(--bg-paper)/80 hover:bg-white/10 hover:text-(--bg-paper)'}`}
                >
                  {labels[key]}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {!user && (
              <Link href="/admin" prefetch={false} aria-label={labels.staffConsole} title={labels.staffConsole} className="hidden min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-(--bg-paper)/75 hover:bg-white/10 hover:text-(--bg-paper) md:inline-flex">
                <Shield size={16} aria-hidden="true" />
                <span className="hidden xl:inline">{labels.staff}</span>
              </Link>
            )}
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border-2 border-(--acid-lime) bg-(--acid-lime) px-3 text-sm font-bold text-(--ink-black) hover:bg-[#c5db1c]"
                >
                  <User size={16} aria-hidden="true" />
                  <span className="hidden max-w-24 truncate sm:inline">{user.name}</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border-2 border-(--ink-black) bg-white text-(--ink-black) shadow-brutal z-50"
                  >
                    <div className="border-b border-(--ink-black)/15 px-3.5 py-2.5">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-(--ink-black)/70">{user.email}</p>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <Link
                        href="/account"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-(--bg-paper)"
                      >
                        <User size={15} aria-hidden="true" /> {labels.account}
                      </Link>
                      {(user.role === 'admin' || user.role === 'owner') && (
                        <Link
                          href="/admin"
                          role="menuitem"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-(--bg-paper)"
                        >
                          <Shield size={15} aria-hidden="true" /> {labels.staffConsole}
                        </Link>
                      )}
                      <Link
                        href="/book"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-(--bg-paper)"
                      >
                        <ArrowRight size={15} aria-hidden="true" /> {labels.book}
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleLogout()}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-(--status-danger-ink) hover:bg-(--status-danger-bg)"
                      >
                        <LogOut size={15} aria-hidden="true" /> {labels.signOut}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <BookLink href="/account?next=/book" current={isCurrent('/book')} label={labels.book} shortLabel={labels.bookShort} />
            )}
            <LanguageToggle compact />
            {businessOpen !== null && (
              <span className="hidden items-center gap-1.5 text-xs font-bold text-(--bg-paper)/80 xl:inline-flex" role="status">
                <span aria-hidden="true" className={`size-2 rounded-full ${businessOpen ? 'bg-(--acid-lime)' : 'bg-red-400'}`} />
                {businessOpen ? t('Open now') : t('Closed')}
              </span>
            )}
            <Button ref={triggerRef} variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label={t('Open menu')} aria-haspopup="dialog" aria-expanded={open} aria-controls={menuId} className="min-h-11! w-11 shrink-0 border-(--bg-paper)/35! p-0! text-(--bg-paper)! hover:bg-white/10! lg:hidden">
              <Menu size={20} aria-hidden="true" />
            </Button>
          </div>
        </nav>
      </header>

      <div aria-hidden={!open} inert={!open} className={`fixed inset-0 z-[70] overflow-hidden lg:hidden ${open ? '' : 'pointer-events-none'}`}>
        <div onClick={() => closeMenu()} aria-hidden="true" data-menu-backdrop className={`absolute inset-0 bg-(--ink-black)/65 transition-opacity duration-200 motion-reduce:transition-none ${open ? 'opacity-100' : 'opacity-0'}`} />
        <div
          id={menuId}
          ref={panelRef}
          role="dialog"
          aria-modal={open ? true : undefined}
          aria-labelledby={`${menuId}-title`}
          className={`absolute inset-y-0 right-0 flex w-[calc(100%_-_2.5rem)] max-w-sm flex-col border-l-2 border-(--ink-black) bg-(--bg-paper) text-(--ink-black) transition-transform duration-200 ease-out motion-reduce:transition-none ${open ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-(--ink-black) bg-white p-4 sm:px-5">
            <h2 id={`${menuId}-title`} className="font-dela text-lg tracking-tight">{labels.menu}</h2>
            <Button ref={closeRef} variant="secondary" size="sm" onClick={() => closeMenu()} aria-label={t('Close menu')} className={`min-h-11! w-11 p-0! ${focusRing}`}>
              <X size={19} aria-hidden="true" />
            </Button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
            <nav aria-label={t('Menu navigation')} className="space-y-2.5">
              <ul className="space-y-1">
                {pages.map(({ href, key }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isCurrent(href) ? 'page' : undefined}
                      onNavigate={() => closeForLink(href)}
                      className={`flex min-h-12 items-center justify-between gap-2 rounded-lg border-2 px-3 text-base font-bold ${focusRing} ${isCurrent(href) ? 'border-(--ink-black) bg-white' : 'border-transparent hover:bg-(--ink-black)/8'}`}
                    >
                      {labels[key]}<ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <BookLink href={user ? '/book' : '/account?next=/book'} current={isCurrent('/book')} inDrawer label={labels.book} onNavigate={() => closeForLink('/book')} />
              <Link href="/admin" prefetch={false} onNavigate={() => closeForLink('/admin')} className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-(--ink-black)/75 hover:bg-(--ink-black)/8 ${focusRing}`}>
                <Shield size={16} aria-hidden="true" /> {labels.staffConsole}
              </Link>
            </nav>

            <div className="mt-4 space-y-2 border-t border-(--ink-black)/25 pt-3 text-sm">
              <a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer" className={`flex min-h-11 items-start gap-2 rounded-lg px-2 py-2 text-sm font-semibold hover:bg-(--ink-black)/8 ${focusRing}`}>
                <MapPin size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span>{t(PLACE_ADDRESS)}</span><ArrowUpRight size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
              </a>
              <p className="flex items-center gap-2 px-2 text-sm text-(--ink-black)/75"><Clock size={17} aria-hidden="true" className="shrink-0" /> {t(`Open ${OPENING_HOURS} daily`, `रोज़ाना ${t(OPENING_HOURS)} खुला`)}</p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-(--ink-black)/35 bg-white px-1.5 text-xs font-bold hover:bg-(--acid-lime)/35 ${focusRing}`}>
                  <MessageCircle size={16} aria-hidden="true" className="shrink-0" /> WhatsApp
                </a>
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-(--ink-black)/35 bg-white px-1.5 text-xs font-bold hover:bg-(--acid-lime)/35 ${focusRing}`}>
                  <AtSign size={16} aria-hidden="true" className="shrink-0" /> Instagram
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
