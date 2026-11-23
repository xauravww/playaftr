'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-[#09090B] text-[#F8F4E8] border-t-2 border-[#09090B] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs font-mono-code">
        <div>
          <span className="font-dela text-base tracking-tight text-[#D2E823] block sm:inline mr-3">
            PLAYAFTR
          </span>
          <span className="text-[#F8F4E8]/70">
            42 Cyber Lane, Hauz Khas, New Delhi. Open 24/7.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[#F8F4E8]/80 uppercase">
          <a href="#stations" className="hover:text-[#D2E823] transition-colors">
            Stations
          </a>
          <a href="#games" className="hover:text-[#D2E823] transition-colors">
            Games
          </a>
          <a href="#menu" className="hover:text-[#D2E823] transition-colors">
            Menu
          </a>
          <Link href="/admin" className="text-[#D2E823] hover:underline">
            Admin
          </Link>
          <a
            href="https://discord.gg"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#D2E823] transition-colors"
          >
            Discord
          </a>
          <a
            href="https://wa.me"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#D2E823] transition-colors"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}
