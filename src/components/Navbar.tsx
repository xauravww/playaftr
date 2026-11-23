'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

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
        <div className="hidden md:flex items-center gap-6 text-xs font-bold tracking-tight uppercase">
          <a
            href="#games"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded transition-colors min-h-[44px] flex items-center"
          >
            Games
          </a>
          <a
            href="#location"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded transition-colors min-h-[44px] flex items-center"
          >
            Location
          </a>
          <Link
            href="/admin"
            className="text-[#09090B]/70 hover:text-[#09090B] px-2 py-1.5 min-h-[44px] flex items-center"
          >
            Admin
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded border-2 border-[#09090B] bg-[#F8F4E8] min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden mt-2 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal flex flex-col gap-2 font-dela text-xs">
          <a
            href="#games"
            onClick={() => setMenuOpen(false)}
            className="p-3 hover:bg-[#D2E823] rounded min-h-[44px] flex items-center"
          >
            Games list
          </a>
          <a
            href="#location"
            onClick={() => setMenuOpen(false)}
            className="p-3 hover:bg-[#D2E823] rounded min-h-[44px] flex items-center"
          >
            Location and hours
          </a>
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="p-3 bg-[#09090B] text-[#D2E823] rounded min-h-[44px] flex items-center justify-center"
          >
            Admin portal
          </Link>
        </div>
      )}
    </header>
  );
}
