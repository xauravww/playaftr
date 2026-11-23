'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';

export default function MarqueeBanner() {
  const { announcementText } = useGamingCafe();

  return (
    <div className="w-full bg-[#09090B] text-[#D2E823] border-b-2 border-[#09090B] overflow-hidden py-2 select-none">
      <div className="animate-marquee flex items-center gap-8 whitespace-nowrap text-xs md:text-sm font-dela tracking-wider uppercase">
        <span>{announcementText}</span>
        <span className="text-[#F8F4E8] opacity-50">///</span>
        <span>BENQ 360HZ SCREENS</span>
        <span className="text-[#F8F4E8] opacity-50">///</span>
        <span>FANATEC STEERING WHEEL SIM</span>
        <span className="text-[#F8F4E8] opacity-50">///</span>
        <span>FAST 1000MBPS FIBER INTERNET</span>
        <span className="text-[#F8F4E8] opacity-50">///</span>
        <span>COLD DRINKS AND HOT BURGERS</span>
        <span className="text-[#F8F4E8] opacity-50">///</span>
        <span>{announcementText}</span>
        <span className="text-[#F8F4E8] opacity-50">///</span>
        <span>BENQ 360HZ SCREENS</span>
        <span className="text-[#F8F4E8] opacity-50">///</span>
        <span>FANATEC STEERING WHEEL SIM</span>
      </div>
    </div>
  );
}
