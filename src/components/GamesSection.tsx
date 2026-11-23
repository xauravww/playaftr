'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { GameCategory, GamingStation } from '@/types';
import { Search, ArrowRight } from 'lucide-react';
import GuestBookingModal from '@/components/GuestBookingModal';
import GameCoverArt from '@/components/GameCoverArt';

const categoryFilters: { id: GameCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'fps', label: 'Shooters' },
  { id: 'racing', label: 'Racing' },
  { id: 'fighting', label: 'Fighting' },
  { id: 'battle-royale', label: 'Battle Royale' },
  { id: 'rpg-aaa', label: 'Story & Action' },
  { id: 'sports', label: 'Sports' },
];

export default function GamesSection() {
  const { games } = useGamingCafe();
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState<GamingStation | null>(null);

  const openBooking = (station: GamingStation | null) => {
    setSelectedStation(station);
    setBookingOpen(true);
  };

  const filteredGames = games.filter((game) => {
    const matchesCategory = selectedCategory === 'all' || game.category === selectedCategory;
    const matchesSearch =
      game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.platforms.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="games" className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-14 border-t-2 border-[#09090B]">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tight text-[#09090B]">
            Pre-installed games
          </h2>
          <p className="font-space text-sm sm:text-base text-[#09090B]/80 max-w-lg mt-1">
            Over 150 titles installed and updated. Log into your own account or use our cafe library.
          </p>
        </div>

        {/* Search Input + Book a slot */}
        <div className="flex flex-col items-stretch gap-3 w-full md:w-72">
          <div className="relative">
            <input
              type="text"
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] px-3.5 py-2 pl-9 font-mono-code text-xs font-bold text-[#09090B] placeholder-[#09090B]/50 shadow-brutal-xs focus:outline-none min-h-[44px]"
            />
            <Search className="w-4 h-4 text-[#09090B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button
            onClick={() => openBooking(null)}
            className="btn-brutal-acid text-xs py-2.5 rounded-[8px] shadow-brutal flex items-center justify-center gap-1.5 min-h-[44px]"
          >
            <span>Book a slot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {categoryFilters.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-[6px] border-2 border-[#09090B] font-mono-code text-xs font-bold whitespace-nowrap transition-colors min-h-[38px] flex items-center ${
              selectedCategory === cat.id
                ? 'bg-[#09090B] text-[#D2E823]'
                : 'bg-[#F8F4E8] text-[#09090B] hover:bg-[#D2E823]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid of Games */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredGames.slice(0, 8).map((game) => (
          <div
            key={game.id}
            className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] overflow-hidden flex flex-col justify-between shadow-brutal-xs hover:translate-x-[1px] hover:translate-y-[1px] transition-transform"
          >
            <div className="relative h-32 sm:h-36 w-full bg-[#09090B]">
              <GameCoverArt game={game} />
              <div className="absolute bottom-2 left-2 flex gap-1">
                {game.platforms.map((p) => (
                  <span
                    key={p}
                    className="px-1.5 py-0.2 bg-[#09090B] text-[#D2E823] font-mono-code text-[10px] font-bold rounded"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-dela text-xs sm:text-sm uppercase text-[#09090B] truncate mb-0.5">
                  {game.title}
                </h3>
                <span className="font-mono-code text-[10px] text-[#09090B]/60 font-bold block mb-3">
                  {game.fpsTarget}
                </span>
              </div>

              <button
                onClick={() => openBooking(null)}
                className="w-full btn-brutal-outline text-[11px] py-1.5 rounded-[6px] min-h-[36px]"
              >
                Book a slot
              </button>
            </div>
          </div>
        ))}
      </div>

      <GuestBookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialStation={selectedStation}
      />
    </section>
  );
}
