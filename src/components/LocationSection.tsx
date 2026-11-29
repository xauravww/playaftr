'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { WHATSAPP_URL } from '@/lib/contact';
import { GOOGLE_MAPS_URL, OPENING_HOURS } from '@/lib/place';

export default function LocationSection() {
  return (
    <section id="location" className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10 border-t-2 border-[#09090B]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left: Facts */}
        <div>
          <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tight text-[#09090B] mb-2">
            Location and hours
          </h2>
          <p className="font-space text-sm text-[#09090B]/80 mb-5">
            In Sector 5, Gurgaon. Walk in during open hours or reserve a station online.
          </p>

          <div className="space-y-4 font-mono-code text-xs sm:text-sm">
            <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] shadow-brutal-xs">
              <span className="text-[#09090B]/60 font-bold block text-[11px] uppercase mb-0.5">Address</span>
              <span className="font-bold text-[#09090B]">1st Floor, Sarah Tower, near Mata Chintpurni Mandir, Sector 5, Gurgaon 122001</span>
            </div>

            <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] shadow-brutal-xs">
              <span className="text-[#09090B]/60 font-bold block text-[11px] uppercase mb-0.5">Opening hours</span>
              <span className="font-bold text-[#09090B]">Open {OPENING_HOURS}, every day</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Contact & Pass Card */}
        <div className="bg-[#D2E823] border-2 border-[#09090B] rounded-[16px] p-6 shadow-brutal flex flex-col justify-between h-full">
          <div>
            <span className="font-mono-code text-xs font-bold uppercase text-[#09090B] block mb-2">
              Open every day
            </span>
            <h3 className="font-dela text-xl sm:text-2xl uppercase tracking-tight text-[#09090B] mb-3">
              {OPENING_HOURS}
            </h3>
            <p className="font-space text-xs sm:text-sm text-[#09090B]/85 mb-6">
              Book a PC or PS5 before you come, or walk in and take whatever is free. Food and
              drinks come to your seat.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-brutal text-xs py-3 px-3 rounded-[8px] flex items-center justify-center gap-1.5 flex-1 min-w-0 min-h-[44px]"
            >
              <span>WhatsApp desk</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>
            <a
              href={GOOGLE_MAPS_URL}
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
