'use client';

import React, { useRef } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { ChevronLeft, ChevronRight, Flame, Sparkles, Play, ShieldAlert } from 'lucide-react';

export default function HorizontalDrops() {
  const { games, setIsBookingModalOpen } = useGamingCafe();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // We can include some items as "New Drops" with 1 marked as sold out or demoing that state
  const dropItems = games.map((game, idx) => ({
    ...game,
    isSoldOut: idx === 3, // demoing the requested Sold Out state
  }));

  return (
    <section id="drops" className="px-4 md:px-8 max-w-7xl mx-auto py-16 border-t-2 border-[#09090B]">
      {/* Header with Arrow Navigation */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            <Flame className="w-3.5 h-3.5 fill-[#09090B]" />
            <span>SEASON 2026 // HOT RELEASES</span>
          </div>
          <h2 className="font-dela text-3xl sm:text-5xl uppercase tracking-tighter text-[#09090B]">
            NEW DROPS
          </h2>
        </div>

        {/* Arrow Navigation Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => scroll('left')}
            className="w-12 h-12 rounded-[12px] bg-[#F8F4E8] text-[#09090B] border-2 border-[#09090B] flex items-center justify-center shadow-brutal hover:bg-[#D2E823] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] transition-all cursor-pointer"
            aria-label="Scroll drops left"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-12 h-12 rounded-[12px] bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shadow-brutal hover:bg-[#D2E823] hover:text-[#09090B] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] transition-all cursor-pointer"
            aria-label="Scroll drops right"
          >
            <ChevronRight className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrolling Flex Container with hidden scrollbars */}
      <div
        ref={scrollContainerRef}
        className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth pb-6 pt-2"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {dropItems.map((item) => (
          <div
            key={item.id}
            className="min-w-[320px] max-w-[320px] bg-[#F8F4E8] border-2 border-[#09090B] rounded-[20px] p-4 flex flex-col justify-between shrink-0 select-none group transition-all duration-150"
            style={{
              boxShadow: '8px 8px 0px 0px #09090B',
              scrollSnapAlign: 'start',
            }}
          >
            {/* Square Image Container */}
            <div className="relative w-full aspect-square rounded-[14px] border-2 border-[#09090B] overflow-hidden mb-4 bg-[#09090B]">
              <img
                src={item.cover}
                alt={item.title}
                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                  item.isSoldOut ? 'grayscale opacity-60' : ''
                }`}
              />

              {/* Tag Badges */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {item.platforms.map((p) => (
                  <span
                    key={p}
                    className="px-2 py-0.5 bg-[#09090B] text-[#D2E823] border border-[#09090B] font-mono-code text-[10px] font-bold rounded"
                  >
                    {p}
                  </span>
                ))}
              </div>

              {/* Sold Out Overlay / Tag */}
              {item.isSoldOut ? (
                <div className="absolute inset-0 bg-[#09090B]/60 backdrop-blur-[2px] flex items-center justify-center">
                  <div className="bg-[#FF3366] text-[#F8F4E8] border-2 border-[#09090B] font-dela text-sm px-4 py-1.5 uppercase -rotate-6 shadow-brutal-xs">
                    ★ SLOTS SOLD OUT
                  </div>
                </div>
              ) : item.isNewDrop ? (
                <div className="absolute top-3 right-3 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] font-dela text-[10px] px-2 py-0.5 rounded shadow-brutal-xs uppercase">
                  NEW DROP
                </div>
              ) : (
                <div className="absolute top-3 right-3 bg-[#09090B] text-[#F8F4E8] border-2 border-[#09090B] font-mono-code text-[10px] px-2 py-0.5 rounded">
                  {item.fpsTarget}
                </div>
              )}
            </div>

            {/* Content Info */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="font-dela text-xl uppercase tracking-tight text-[#09090B] truncate">
                    {item.title}
                  </h3>
                  <span className="font-mono-code text-xs font-bold text-[#09090B] bg-[#D2E823] px-1.5 py-0.5 rounded border border-[#09090B]">
                    ★ {item.rating}
                  </span>
                </div>
                <p className="font-space text-xs text-[#09090B]/75 line-clamp-2 mb-4 font-medium">
                  {item.description}
                </p>
              </div>

              {/* Action Button */}
              <button
                disabled={item.isSoldOut}
                onClick={() => setIsBookingModalOpen(true)}
                className={`w-full py-2.5 px-4 rounded-[10px] border-2 border-[#09090B] font-dela text-xs uppercase flex items-center justify-center gap-2 transition-all ${
                  item.isSoldOut
                    ? 'bg-[#09090B]/10 text-[#09090B]/40 cursor-not-allowed border-[#09090B]/40'
                    : 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs hover:bg-[#D2E823] hover:text-[#09090B] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[3px] active:translate-y-[3px]'
                }`}
              >
                {item.isSoldOut ? (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>NEXT SESSION 18:00</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>LAUNCH ON A RIG</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
