'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight, MapPin, Clock, Gamepad2, Monitor, MessageCircle, AtSign } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { INSTAGRAM_URL, WHATSAPP_URL } from '@/lib/contact';

const menuLinks = [
  { href: '/', label: 'Home', index: '01' },
  { href: '/games', label: 'Games', index: '02' },
  { href: '/about', label: 'About', index: '03' },
  { href: '/contact', label: 'Contact', index: '04' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { games, stations } = useGamingCafe();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <header className="sticky top-3 z-40 w-full max-w-6xl mx-auto px-4 sm:px-6">
      <nav className="bg-[#F8F4E8]/95 backdrop-blur-md border-2 border-[#09090B] rounded-[12px] px-3 sm:px-6 py-2.5 shadow-brutal flex items-center justify-between gap-2">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-h-[44px] min-w-0">
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded bg-[#09090B] text-[#D2E823] border border-[#09090B] font-dela text-sm sm:text-base flex items-center justify-center shrink-0">
            P
          </span>
          <span className="font-dela text-base sm:text-xl lg:text-2xl tracking-tighter text-[#09090B] truncate">
            PLAYAFTR
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-2 text-xs font-bold tracking-tight uppercase">
          <Link
            href="/games"
            className={`px-2.5 py-1.5 rounded transition-colors min-h-[44px] flex items-center ${
              isActive('/games')
                ? 'bg-[#D2E823] text-[#09090B]'
                : 'text-[#09090B] hover:bg-[#D2E823]'
            }`}
          >
            Games
          </Link>
          <Link
            href="/about"
            className={`px-2.5 py-1.5 rounded transition-colors min-h-[44px] flex items-center ${
              isActive('/about')
                ? 'bg-[#D2E823] text-[#09090B]'
                : 'text-[#09090B] hover:bg-[#D2E823]'
            }`}
          >
            About
          </Link>
          <Link
            href="/contact"
            className={`px-2.5 py-1.5 rounded transition-colors min-h-[44px] flex items-center ${
              isActive('/contact')
                ? 'bg-[#D2E823] text-[#09090B]'
                : 'text-[#09090B] hover:bg-[#D2E823]'
            }`}
          >
            Contact
          </Link>
          <Link
            href="/admin"
            className="text-[#09090B]/70 hover:text-[#09090B] px-2 py-1.5 min-h-[44px] flex items-center"
          >
            Admin
          </Link>
          <Link
            href="/book"
            className="btn-brutal-acid text-[11px] px-3.5 py-2 rounded-[8px] shadow-brutal-xs ml-1 min-h-[44px]"
          >
            Book a slot
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          ref={triggerRef}
          onClick={() => setOpen(true)}
          className="md:hidden p-2 rounded border-2 border-[#09090B] bg-[#F8F4E8] min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </nav>

      {/* Backdrop */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-[#09090B]/50 backdrop-blur-[2px] transition-opacity duration-300 md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Slide-in drawer */}
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-[70] w-[86vw] max-w-sm bg-[#F8F4E8] border-l-2 border-[#09090B] flex flex-col transition-transform duration-300 ease-out md:hidden ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b-2 border-[#09090B] bg-[#D2E823]">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded bg-[#09090B] text-[#D2E823] font-dela text-base flex items-center justify-center">
              P
            </span>
            <span className="font-dela text-lg tracking-tighter text-[#09090B]">PLAYAFTR</span>
          </div>
          <button
            ref={closeRef}
            onClick={close}
            className="p-2 rounded-[8px] border-2 border-[#09090B] bg-[#F8F4E8] shadow-brutal-xs min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer links */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60">
            Menu
          </span>
          <nav className="mt-2 flex flex-col" aria-label="Mobile navigation">
            {menuLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`group flex items-center justify-between gap-3 py-3.5 border-b-2 border-[#09090B] min-h-[56px] ${
                  isActive(link.href) ? 'text-[#09090B]' : 'text-[#09090B]/80'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-code text-[10px] font-bold text-[#09090B]/50">
                    {link.index}
                  </span>
                  <span className="font-dela text-xl uppercase truncate">{link.label}</span>
                </span>
                <span
                  className={`w-8 h-8 rounded-[6px] border-2 border-[#09090B] flex items-center justify-center shrink-0 ${
                    isActive(link.href) ? 'bg-[#D2E823]' : 'bg-[#FFFFFF] group-hover:bg-[#D2E823]'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </nav>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-3 shadow-brutal-xs">
              <Gamepad2 className="w-4 h-4 mb-1.5" />
              <span className="font-dela text-xl block leading-none">{games.length}</span>
              <span className="font-mono-code text-[10px] font-bold uppercase text-[#09090B]/60">
                Games
              </span>
            </div>
            <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-3 shadow-brutal-xs">
              <Monitor className="w-4 h-4 mb-1.5" />
              <span className="font-dela text-xl block leading-none">{stations.length}</span>
              <span className="font-mono-code text-[10px] font-bold uppercase text-[#09090B]/60">
                Stations
              </span>
            </div>
          </div>
        </div>

        {/* Drawer footer */}
        <div className="px-5 py-4 border-t-2 border-[#09090B] bg-[#FFFFFF] space-y-3">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-mono-code text-[11px] font-bold leading-relaxed text-[#09090B]">
              1st Floor, Sarah Tower, near Mata Chintpurni Mandir, Sector 5, Gurgaon 122001
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 shrink-0" />
            <p className="font-mono-code text-[11px] font-bold text-[#09090B]">
              Open 10:30 AM to 11:30 PM, every day
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="border-2 border-[#09090B] rounded-[8px] px-2 py-2 bg-[#D2E823] flex items-center justify-center gap-1.5 min-h-[44px] font-mono-code text-[11px] font-bold"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="border-2 border-[#09090B] rounded-[8px] px-2 py-2 bg-[#D2E823] flex items-center justify-center gap-1.5 min-h-[44px] font-mono-code text-[11px] font-bold"
            >
              <AtSign className="w-4 h-4" />
              Instagram
            </a>
          </div>
          <Link
            href="/book"
            onClick={() => setOpen(false)}
            className="btn-brutal-acid w-full text-xs py-3 rounded-[8px] shadow-brutal min-h-[44px]"
          >
            <Gamepad2 className="w-4 h-4" />
            Book a slot
          </Link>
        </div>
      </div>
    </header>
  );
}
