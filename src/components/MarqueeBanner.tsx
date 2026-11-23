'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Zap } from 'lucide-react';

export default function MarqueeBanner() {
  const { announcementText } = useGamingCafe();

  return (
    <div className="w-full bg-[#09090B] text-[#D2E823] border-b-2 border-[#09090B] overflow-hidden py-2 select-none">
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap text-xs md:text-sm font-dela tracking-wider uppercase">
        <span className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#D2E823] fill-[#D2E823]" />
          {announcementText}
        </span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span>★ 360HZ BENQ ZOWIE ESPORTS MONITORS</span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span>★ FANATEC PODIUM DD2 25NM SIM RIG</span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span>★ 1000 MBPS DUAL FIBER LEASED LINES (2MS PING)</span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span>★ FRESH BURGERS & CHILLED MONSTER ENERGY</span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#D2E823] fill-[#D2E823]" />
          {announcementText}
        </span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span>★ 360HZ BENQ ZOWIE ESPORTS MONITORS</span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span>★ FANATEC PODIUM DD2 25NM SIM RIG</span>
        <span className="text-[#F8F4E8] opacity-60">///</span>
        <span>★ 1000 MBPS DUAL FIBER LEASED LINES (2MS PING)</span>
      </div>
    </div>
  );
}
