'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Send, ArrowUpRight, ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
  };

  return (
    <footer className="w-full bg-[#09090B] text-[#F8F4E8] border-t-2 border-[#09090B] pt-16 pb-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Top Branding & Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b-2 border-[#F8F4E8]/20 items-start">
          <div className="lg:col-span-6">
            <Link href="/" className="inline-block group mb-4">
              <span className="font-dela text-4xl sm:text-5xl uppercase tracking-tighter text-[#F8F4E8] group-hover:text-[#D2E823] transition-colors glitch-hover">
                PLAYAFTR.
              </span>
            </Link>
            <p className="font-space text-sm sm:text-base text-[#F8F4E8]/80 max-w-md mb-6 leading-relaxed">
              India&apos;s premier high-refresh-rate gaming sanctuary. Custom watercooled RTX 4090 rigs, triple-screen Fanatec motion cockpits, and LAN tournament stages.
            </p>
            <div className="flex items-center gap-3 font-mono-code text-xs text-[#D2E823]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D2E823] animate-pulse" />
              <span>OPEN 24 HOURS // 7 DAYS A WEEK</span>
            </div>
          </div>

          {/* Newsletter Signup (Transparent bg, 2px border, #D2E823 submit button) */}
          <div className="lg:col-span-6">
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-widest uppercase block mb-2">
              // JOIN THE GUILD DISPATCH
            </span>
            <h4 className="font-dela text-xl uppercase text-[#F8F4E8] mb-3">
              GET TOURNAMENT ALERTS &amp; PASS DROPS
            </h4>
            {subscribed ? (
              <div className="p-4 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-[12px] font-dela text-xs uppercase shadow-brutal-xs">
                ★ WELCOME TO THE PLAYAFTR GUILD. CHECK YOUR INBOX FOR 20% WELCOME PASS!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  placeholder="ENTER YOUR EMAIL ADDRESS..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-transparent border-2 border-[#F8F4E8] rounded-[10px] px-4 py-3 text-xs md:text-sm font-mono-code text-[#F8F4E8] placeholder-[#F8F4E8]/50 focus:outline-none focus:border-[#D2E823] transition-colors"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-[10px] font-dela text-xs uppercase tracking-tight shadow-brutal-xs hover:bg-[#F8F4E8] hover:translate-x-[2px] hover:translate-y-[2px] transition-all flex items-center justify-center gap-2"
                >
                  <span>SUBSCRIBE</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
            <span className="font-mono-code text-[11px] text-[#F8F4E8]/50 block mt-2">
              No spam. Only tournament prize brackets, LAN announcements, and secret discounts.
            </span>
          </div>
        </div>

        {/* 3-Column Layout: Store, Info, Social */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 py-12 border-b-2 border-[#F8F4E8]/20">
          {/* Column 1: Store & Rigs */}
          <div>
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-widest uppercase block mb-4">
              [ 01 // STORE &amp; RIGS ]
            </span>
            <ul className="space-y-3 font-mono-code text-xs font-bold uppercase tracking-wide">
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center gap-1.5">
                  <span>→ RTX 4090 TITAN STATIONS</span>
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center gap-1.5">
                  <span>→ PRO RANKED 280HZ RIGS</span>
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center gap-1.5">
                  <span>→ FANATEC SIMULATOR COCKPITS</span>
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center gap-1.5">
                  <span>→ PS5 PRO 4K OLED COUCHES</span>
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center gap-1.5">
                  <span>→ VIP 5-MAN TOURNAMENT SUITE</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Info & Rules */}
          <div>
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-widest uppercase block mb-4">
              [ 02 // INFO &amp; RULES ]
            </span>
            <ul className="space-y-3 font-mono-code text-xs font-bold uppercase tracking-wide">
              <li>
                <span className="text-[#F8F4E8]/90">LOCATION: 42 CYBER LANE, HAUZ KHAS, NEW DELHI</span>
              </li>
              <li>
                <span className="text-[#F8F4E8]/90">NETWORK: 2x 1000MBPS AIRTEL + TATA DUAL LEASED</span>
              </li>
              <li>
                <span className="text-[#F8F4E8]/90">PERIPHERALS: BYO MOUSE &amp; KEYBOARD ALLOWED</span>
              </li>
              <li>
                <a href="#pricing" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors">
                  → NIGHT OWL PASS (10PM - 6AM)
                </a>
              </li>
              <li>
                <Link href="/admin" className="text-[#D2E823] hover:underline flex items-center gap-1">
                  <span>→ STAFF &amp; ADMIN PORTAL</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Social & Guild */}
          <div>
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-widest uppercase block mb-4">
              [ 03 // GUILD &amp; COMMS ]
            </span>
            <ul className="space-y-3 font-mono-code text-xs font-bold uppercase tracking-wide">
              <li>
                <a
                  href="https://discord.gg"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center justify-between"
                >
                  <span>→ DISCORD SERVER (4,200+ PLAYERS)</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center justify-between"
                >
                  <span>→ INSTAGRAM // @PLAYAFTR</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center justify-between"
                >
                  <span>→ YOUTUBE TOURNAMENT VODS</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center justify-between"
                >
                  <span>→ WHATSAPP DESK ASSISTANT</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-code text-xs text-[#F8F4E8]/60">
          <div>
            © 2026 PLAYAFTR GAMING LOUNGE. ALL RIGHTS RESERVED.
          </div>
          <div className="flex items-center gap-6 uppercase">
            <span className="hover:text-[#D2E823] cursor-pointer">PRIVACY POLICY</span>
            <span className="hover:text-[#D2E823] cursor-pointer">TERMS OF FRAGGING</span>
            <span className="text-[#D2E823] font-bold">2MS PING VERIFIED</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
