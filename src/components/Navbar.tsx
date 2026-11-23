'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Gamepad2, Menu, X, ShieldAlert, Sparkles } from 'lucide-react';

export default function Navbar() {
  const { setIsBookingModalOpen } = useGamingCafe();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-4 z-40 mx-4 md:mx-8 max-w-7xl lg:mx-auto">
      <nav className="bg-[#F8F4E8]/90 backdrop-blur-[24px] border-2 border-[#09090B] rounded-[12px] px-4 md:px-6 py-3.5 shadow-brutal flex items-center justify-between transition-all">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] rounded-lg flex items-center justify-center font-dela text-xl shadow-brutal-xs group-hover:bg-[#D2E823] group-hover:text-[#09090B] transition-colors">
            P
          </div>
          <div className="flex flex-col">
            <span className="font-dela text-2xl tracking-tighter text-[#09090B] leading-none glitch-hover">
              PLAYAFTR
            </span>
            <span className="text-[10px] font-mono-code font-bold tracking-widest text-[#09090B]/70 uppercase">
              GAMING CAFE // 24/7 LAN
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-6 text-sm font-bold tracking-tight uppercase">
          <a
            href="#stations"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1 rounded border border-transparent hover:border-[#09090B] transition-all"
          >
            RIGS & SPECS
          </a>
          <a
            href="#games"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1 rounded border border-transparent hover:border-[#09090B] transition-all"
          >
            GAMES (150+)
          </a>
          <a
            href="#drops"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1 rounded border border-transparent hover:border-[#09090B] transition-all"
          >
            NEW DROPS
          </a>
          <a
            href="#tournaments"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1 rounded border border-transparent hover:border-[#09090B] transition-all flex items-center gap-1.5"
          >
            <span className="w-2 h-2 rounded-full bg-[#FF3366] animate-pulse" />
            TOURNAMENTS
          </a>
          <a
            href="#food"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1 rounded border border-transparent hover:border-[#09090B] transition-all"
          >
            FUEL & BITES
          </a>
          <a
            href="#pricing"
            className="text-[#09090B] hover:text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1 rounded border border-transparent hover:border-[#09090B] transition-all"
          >
            PASSES
          </a>
        </div>

        {/* Action Buttons Right */}
        <div className="flex items-center gap-3">
          {/* Admin Panel Link */}
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border-2 border-[#09090B] text-xs font-dela text-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
            title="Open Cafe Admin Panel"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#09090B]" />
            ADMIN
          </Link>

          {/* Book Slot CTA */}
          <button
            onClick={() => setIsBookingModalOpen(true)}
            className="btn-brutal text-xs md:text-sm py-2 px-4 md:px-5 rounded-[10px] shadow-brutal-xs hover:bg-[#D2E823] hover:text-[#09090B] hover:shadow-none transition-all flex items-center gap-2"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>BOOK A RIG</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-[8px] border-2 border-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[12px] p-5 shadow-brutal flex flex-col gap-3 font-dela text-sm">
          <a
            href="#stations"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all"
          >
            ★ GAMING RIGS & SPECS
          </a>
          <a
            href="#games"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all"
          >
            ★ GAMES LIBRARY (150+)
          </a>
          <a
            href="#drops"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all"
          >
            ★ NEW DROPS
          </a>
          <a
            href="#tournaments"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all"
          >
            ★ TOURNAMENTS & PRIZES
          </a>
          <a
            href="#food"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all"
          >
            ★ FOOD, SHAKES & FUEL
          </a>
          <a
            href="#pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all"
          >
            ★ PASSES & RATES
          </a>
          <div className="pt-2 border-t-2 border-[#09090B] flex flex-col gap-2">
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-center border-2 border-[#09090B] bg-[#09090B] text-[#D2E823] rounded-lg shadow-brutal-xs flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              ADMIN CONTROL PANEL
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
