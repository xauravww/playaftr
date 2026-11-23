'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Send, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
  };

  return (
    <footer className="w-full bg-[#09090B] text-[#F8F4E8] border-t-2 border-[#09090B] pt-12 pb-10 px-4 md:px-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Top Branding & Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b-2 border-[#F8F4E8]/20 items-start">
          <div className="lg:col-span-6">
            <Link href="/" className="inline-block group mb-3">
              <span className="font-dela text-3xl sm:text-4xl uppercase tracking-tighter text-[#F8F4E8] group-hover:text-[#D2E823] transition-colors glitch-hover">
                PLAYAFTR.
              </span>
            </Link>
            <p className="font-space text-sm sm:text-base text-[#F8F4E8]/80 max-w-md mb-4 leading-relaxed">
              Gaming cafe in Hauz Khas, New Delhi. RTX 4090 gaming PCs, PS5 pods, triple-screen racing simulators, and hot food.
            </p>
            <div className="flex items-center gap-2 font-mono-code text-xs text-[#D2E823]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D2E823]" />
              <span>OPEN 24 HOURS, 7 DAYS A WEEK</span>
            </div>
          </div>

          {/* Newsletter Signup */}
          <div className="lg:col-span-6">
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-wider uppercase block mb-1.5">
              NEWSLETTER
            </span>
            <h4 className="font-dela text-lg sm:text-xl uppercase text-[#F8F4E8] mb-2.5">
              GET TOURNAMENT NOTIFICATIONS
            </h4>
            {subscribed ? (
              <div className="p-3.5 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-[10px] font-dela text-xs uppercase shadow-brutal-xs">
                YOU ARE ON THE LIST. WE WILL EMAIL YOU BEFORE WEEKEND CUPS.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  placeholder="ENTER YOUR EMAIL..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-transparent border-2 border-[#F8F4E8] rounded-[10px] px-3.5 py-3 text-xs md:text-sm font-mono-code text-[#F8F4E8] placeholder-[#F8F4E8]/50 focus:outline-none focus:border-[#D2E823] transition-colors min-h-[44px]"
                />
                <button
                  type="submit"
                  className="px-5 py-3 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-[10px] font-dela text-xs uppercase tracking-tight shadow-brutal-xs hover:bg-[#F8F4E8] transition-all flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <span>JOIN</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
            <span className="font-mono-code text-[11px] text-[#F8F4E8]/50 block mt-2">
              Only tournament dates, match brackets, and special weekend pass offers.
            </span>
          </div>
        </div>

        {/* 3-Column Layout: Store, Info, Social */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 border-b-2 border-[#F8F4E8]/20 text-xs">
          {/* Column 1: Stations */}
          <div>
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-wider uppercase block mb-3">
              [ 01 : STATIONS ]
            </span>
            <ul className="space-y-2.5 font-mono-code font-bold uppercase tracking-wide">
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors">
                  RTX 4090 GAMING PCS
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors">
                  RTX 4070 280HZ PCS
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors">
                  FANATEC RACING SIMULATOR
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors">
                  PS5 4K OLED SOFA PODS
                </a>
              </li>
              <li>
                <a href="#stations" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors">
                  PRIVATE 5-MAN SQUAD ROOM
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Info & Rules */}
          <div>
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-wider uppercase block mb-3">
              [ 02 : CAFE INFO ]
            </span>
            <ul className="space-y-2.5 font-mono-code font-bold uppercase tracking-wide">
              <li className="text-[#F8F4E8]/90">
                ADDRESS: 42 CYBER LANE, HAUZ KHAS, NEW DELHI
              </li>
              <li className="text-[#F8F4E8]/90">
                NETWORK: DUAL 1000MBPS FIBER CONNECTIONS
              </li>
              <li className="text-[#F8F4E8]/90">
                GEAR POLICY: BRING YOUR OWN MOUSE OR KEYBOARD IF PREFERRED
              </li>
              <li>
                <a href="#pricing" className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors">
                  NIGHT PASS HOURS: 10 PM TO 6 AM
                </a>
              </li>
              <li>
                <Link href="/admin" className="text-[#D2E823] hover:underline">
                  STAFF &amp; ADMIN PORTAL
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Social & Support */}
          <div>
            <span className="font-mono-code text-xs font-bold text-[#D2E823] tracking-wider uppercase block mb-3">
              [ 03 : COMMUNITY &amp; HELP ]
            </span>
            <ul className="space-y-2.5 font-mono-code font-bold uppercase tracking-wide">
              <li>
                <a
                  href="https://discord.gg"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F8F4E8] hover:text-[#D2E823] transition-colors flex items-center justify-between"
                >
                  <span>DISCORD SERVER</span>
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
                  <span>INSTAGRAM (@PLAYAFTR)</span>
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
                  <span>WHATSAPP DESK HELP</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-code text-xs text-[#F8F4E8]/60">
          <div>
            © 2026 PLAYAFTR GAMING CAFE. ALL RIGHTS RESERVED.
          </div>
          <div className="flex items-center gap-4 uppercase">
            <span>2MS FIBER PING</span>
            <span>OPEN 24 HOURS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
