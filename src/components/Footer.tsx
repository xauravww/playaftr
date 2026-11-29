'use client';

import React from 'react';
import Link from 'next/link';
import { INSTAGRAM_URL, WHATSAPP_URL } from '@/lib/contact';

export default function Footer() {
  return (
    <footer className="w-full bg-[#09090B] text-[#F8F4E8] border-t-2 border-[#09090B] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs font-mono-code">
        <div>
          <span className="font-dela text-base tracking-tight text-[#D2E823] block sm:inline mr-3">
            PLAYAFTR
          </span>
          <span className="text-[#F8F4E8]/70">
            1st Floor, Sarah Tower, Sector 5, Gurgaon 122001. Open 10:30 AM to 11:30 PM.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[#F8F4E8]/80 uppercase">
          <Link href="/games" className="hover:text-[#D2E823] transition-colors">
            Games
          </Link>
          <Link href="/about" className="hover:text-[#D2E823] transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-[#D2E823] transition-colors">
            Contact
          </Link>
          <Link href="/admin" className="text-[#D2E823] hover:underline">
            Admin
          </Link>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#D2E823] transition-colors"
          >
            WhatsApp
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#D2E823] transition-colors"
          >
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
