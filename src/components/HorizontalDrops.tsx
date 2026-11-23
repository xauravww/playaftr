'use client';

import React, { useRef } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';

export default function HorizontalDrops() {
  const { games, setIsBookingModalOpen } = useGamingCafe();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const dropItems = games.map((game, idx) => ({
    ...game,
    isSoldOut: idx === 3,
  }));

  return (
    <section id="drops" className="px-3 sm:px-6 md:px-8 max-w-7xl mx-auto py-12 md:py-16 border-t-2 border-[#09090B] overflow-x-hidden">
      {/* Header with Arrow Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 md:mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            PRE-INSTALLED GAMES
          </div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#09090B]">
            FEATURED GAMES
          </h2>
        </div>

        {/* Arrow Navigation Controls */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <button
            onClick={() => scroll('left')}
            className="w-11 h-11 rounded-[10px] bg-[#F8F4E8] text-[#09090B] border-2 border-[#09090B] flex items-center justify-center shadow-brutal-xs hover:bg-[#D2E823] active:translate-x-[2px] active:translate-y-[2px] transition-all min-h-[44px] min-w-[44px]"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-11 h-11 rounded-[10px] bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shadow-brutal-xs hover:bg-[#D2E823] hover:text-[#09090B] active:translate-x-[2px] active:translate-y-[2px] transition-all min-h-[44px] min-w-[44px]"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrolling Flex Container with hidden scrollbars */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar scroll-smooth pb-4 pt-1"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {dropItems.map((item) => (
          <div
            key={item.id}
            className="min-w-[280px] sm:min-w-[320px] max-w-[280px] sm:max-w-[320px] bg-[#F8F4E8] border-2 border-[#09090B] rounded-[18px] p-4 flex flex-col justify-between shrink-0 select-none group transition-all duration-150"
            style={{
              boxShadow: '6px 6px 0px 0px #09090B',
              scrollSnapAlign: 'start',
            }}
          >
            {/* Square Image Container */}
            <div className="relative w-full aspect-square rounded-[12px] border-2 border-[#09090B] overflow-hidden mb-3.5 bg-[#09090B]">
              <img
                src={item.cover}
                alt={item.title}
                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                  item.isSoldOut ? 'grayscale opacity-60' : ''
                }`}
              />

              {/* Platform Tags */}
              <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                {item.platforms.map((p) => (
                  <span
                    key={p}
                    className="px-2 py-0.5 bg-[#09090B] text-[#D2E823] border border-[#09090B] font-mono-code text-[10px] font-bold rounded"
                  >
                    {p}
                  </span>
                ))}
              </div>

              {/* Sold Out or FPS target */}
              {item.isSoldOut ? (
                <div className="absolute inset-0 bg-[#09090B]/60 backdrop-blur-[2px] flex items-center justify-center">
                  <div className="bg-[#FF3366] text-[#F8F4E8] border-2 border-[#09090B] font-dela text-xs px-3 py-1 uppercase -rotate-3 shadow-brutal-xs">
                    FULL RIGHT NOW
                  </div>
                </div>
              ) : item.isNewDrop ? (
                <div className="absolute top-2.5 right-2.5 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] font-dela text-[10px] px-2 py-0.5 rounded shadow-brutal-xs uppercase">
                  NEW
                </div>
              ) : (
                <div className="absolute top-2.5 right-2.5 bg-[#09090B] text-[#F8F4E8] border-2 border-[#09090B] font-mono-code text-[10px] px-2 py-0.5 rounded">
                  {item.fpsTarget}
                </div>
              )}
            </div>

            {/* Content Info */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-dela text-lg uppercase tracking-tight text-[#09090B] truncate">
                    {item.title}
                  </h3>
                  <span className="font-mono-code text-xs font-bold text-[#09090B] bg-[#D2E823] px-1.5 py-0.5 rounded border border-[#09090B]">
                    ★ {item.rating}
                  </span>
                </div>
                <p className="font-space text-xs text-[#09090B]/75 line-clamp-2 mb-3 font-medium">
                  {item.description}
                </p>
              </div>

              {/* Action Button */}
              <button
                disabled={item.isSoldOut}
                onClick={() => setIsBookingModalOpen(true)}
                className={`w-full py-2.5 px-4 rounded-[10px] border-2 border-[#09090B] font-dela text-xs uppercase flex items-center justify-center gap-1.5 transition-all min-h-[44px] ${
                  item.isSoldOut
                    ? 'bg-[#09090B]/10 text-[#09090B]/40 cursor-not-allowed border-[#09090B]/40'
                    : 'btn-brutal hover:bg-[#D2E823] hover:text-[#09090B]'
                }`}
              >
                {item.isSoldOut ? (
                  <span>NEXT SLOT AT 6 PM</span>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>BOOK AND PLAY</span>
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
