'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function LocationSection() {
  return (
    <section id="location" className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-14 border-t-2 border-[#09090B]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left: Facts */}
        <div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tight text-[#09090B] mb-2">
            Location and hours
          </h2>
          <p className="font-space text-sm sm:text-base text-[#09090B]/80 mb-6">
            Located in Hauz Khas. Walk-ins are always welcome, or reserve your station online to avoid waiting.
          </p>

          <div className="space-y-4 font-mono-code text-xs sm:text-sm">
            <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] shadow-brutal-xs">
              <span className="text-[#09090B]/60 font-bold block text-[11px] uppercase mb-0.5">Address</span>
              <span className="font-bold text-[#09090B]">42 Cyber Lane, Hauz Khas, New Delhi</span>
            </div>

            <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] shadow-brutal-xs">
              <span className="text-[#09090B]/60 font-bold block text-[11px] uppercase mb-0.5">Opening hours</span>
              <span className="font-bold text-[#09090B]">Open 24 hours, 7 days a week</span>
            </div>

            <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] shadow-brutal-xs">
              <span className="text-[#09090B]/60 font-bold block text-[11px] uppercase mb-0.5">Network &amp; policy</span>
              <span className="font-bold text-[#09090B]">Dual 1000Mbps fiber connections. Bring your own mouse or keyboard if preferred.</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Contact & Pass Card */}
        <div className="bg-[#D2E823] border-2 border-[#09090B] rounded-[16px] p-6 shadow-brutal flex flex-col justify-between h-full">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase text-[#09090B] block mb-2">
              Night Owl Special
            </span>
            <h3 className="font-dela text-xl sm:text-2xl uppercase tracking-tight text-[#09090B] mb-3">
              Play all night for ₹599
            </h3>
            <p className="font-space text-xs sm:text-sm text-[#09090B]/85 mb-6">
              Eight full hours from 10 PM to 6 AM on any available PC or console. Includes one cold energy drink.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="https://wa.me"
              target="_blank"
              rel="noreferrer"
              className="btn-brutal text-xs py-3 px-3 rounded-[8px] flex items-center justify-center gap-1.5 flex-1 min-w-0 min-h-[44px]"
            >
              <span>WhatsApp desk</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>
            <a
              href="https://maps.google.com"
              target="_blank"
              rel="noreferrer"
              className="btn-brutal-outline text-xs py-3 px-3 rounded-[8px] flex items-center justify-center gap-1.5 flex-1 min-w-0 min-h-[44px]"
            >
              <span>Get directions</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
