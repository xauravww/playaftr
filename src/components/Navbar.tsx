'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Gamepad2, Menu, X, ShieldAlert } from 'lucide-react';

export default function Navbar() {
  const { setIsBookingModalOpen } = useGamingCafe();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-3 z-40 mx-3 md:mx-8 max-w-7xl lg:mx-auto">
      <nav className="bg-[#F8F4E8]/95 backdrop-blur-[24px] border-2 border-[#09090B] rounded-[12px] px-3.5 md:px-6 py-2.5 md:py-3.5 shadow-brutal flex items-center justify-between transition-all">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group min-h-[44px]">
          <div className="w-10 h-10 bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] rounded-lg flex items-center justify-center font-dela text-xl shadow-brutal-xs group-hover:bg-[#D2E823] group-hover:text-[#09090B] transition-colors shrink-0">
            P
          </div>
          <div className="flex flex-col">
            <span className="font-dela text-xl sm:text-2xl tracking-tighter text-[#09090B] leading-none glitch-hover">
              PLAYAFTR
            </span>
            <span className="text-[10px] font-mono-code font-bold tracking-wider text-[#09090B]/70 uppercase">
              GAMING CAFE / OPEN 24/7
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-5 text-xs font-bold tracking-tight uppercase">
          <a
            href="#stations"
            className="text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded border border-transparent hover:border-[#09090B] transition-all min-h-[44px] flex items-center"
          >
            STATIONS
          </a>
          <a
            href="#games"
            className="text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded border border-transparent hover:border-[#09090B] transition-all min-h-[44px] flex items-center"
          >
            GAMES LIST
          </a>
          <a
            href="#drops"
            className="text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded border border-transparent hover:border-[#09090B] transition-all min-h-[44px] flex items-center"
          >
            FEATURED
          </a>
          <a
            href="#tournaments"
            className="text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded border border-transparent hover:border-[#09090B] transition-all min-h-[44px] flex items-center gap-1.5"
          >
            <span className="w-2 h-2 rounded-full bg-[#FF3366]" />
            TOURNAMENTS
          </a>
          <a
            href="#food"
            className="text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded border border-transparent hover:border-[#09090B] transition-all min-h-[44px] flex items-center"
          >
            FOOD &amp; DRINKS
          </a>
          <a
            href="#pricing"
            className="text-[#09090B] hover:bg-[#D2E823] px-2.5 py-1.5 rounded border border-transparent hover:border-[#09090B] transition-all min-h-[44px] flex items-center"
          >
            PRICING
          </a>
        </div>

        {/* Action Buttons Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Admin Panel Link */}
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border-2 border-[#09090B] text-xs font-dela text-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] min-h-[44px] transition-all"
            title="Open Admin Panel"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            ADMIN
          </Link>

          {/* Book Slot CTA */}
          <button
            onClick={() => setIsBookingModalOpen(true)}
            className="btn-brutal text-xs py-2 px-3.5 sm:px-4 rounded-[10px] shadow-brutal-xs hover:bg-[#D2E823] hover:text-[#09090B] transition-all flex items-center gap-1.5 min-h-[44px]"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>BOOK A SEAT</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-[8px] border-2 border-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal flex flex-col gap-2 font-dela text-xs">
          <a
            href="#stations"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all min-h-[44px] flex items-center"
          >
            GAMING STATIONS AND PCS
          </a>
          <a
            href="#games"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all min-h-[44px] flex items-center"
          >
            GAMES LIST (150+ TITLES)
          </a>
          <a
            href="#drops"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all min-h-[44px] flex items-center"
          >
            FEATURED GAMES
          </a>
          <a
            href="#tournaments"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all min-h-[44px] flex items-center"
          >
            WEEKEND TOURNAMENTS
          </a>
          <a
            href="#food"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all min-h-[44px] flex items-center"
          >
            FOOD AND DRINKS MENU
          </a>
          <a
            href="#pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3 border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823] rounded-lg transition-all min-h-[44px] flex items-center"
          >
            PRICING AND PASSES
          </a>
          <div className="pt-2 border-t-2 border-[#09090B] flex flex-col gap-2">
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 text-center border-2 border-[#09090B] bg-[#09090B] text-[#D2E823] rounded-lg shadow-brutal-xs flex items-center justify-center gap-2 min-h-[44px]"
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
