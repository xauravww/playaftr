'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { GameCategory } from '@/types';
import { Search, Gamepad, Play } from 'lucide-react';

const categoryFilters: { id: GameCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'ALL GAMES' },
  { id: 'fps', label: 'SHOOTERS' },
  { id: 'racing', label: 'RACING' },
  { id: 'fighting', label: 'FIGHTING' },
  { id: 'battle-royale', label: 'BATTLE ROYALE' },
  { id: 'rpg-aaa', label: 'STORY & ACTION' },
  { id: 'sports', label: 'SPORTS & CO-OP' },
];

export default function GamesLibrary() {
  const { games, setIsBookingModalOpen } = useGamingCafe();
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGames = games.filter((game) => {
    const matchesCategory = selectedCategory === 'all' || game.category === selectedCategory;
    const matchesSearch =
      game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.platforms.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="games" className="px-3 sm:px-6 md:px-8 max-w-7xl mx-auto py-12 md:py-16 border-t-2 border-[#09090B] overflow-x-hidden">
      {/* Title & Search Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-6 md:mb-8 gap-4">
        <div>
          <div className="inline-block px-3 py-1 bg-[#09090B] text-[#D2E823] font-mono-code text-xs font-bold uppercase rounded mb-2">
            150+ INSTALLED TITLES
          </div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#09090B]">
            GAMES LIST
          </h2>
        </div>

        {/* Search Bar with Brutalist Styling */}
        <div className="w-full lg:w-80 relative">
          <input
            type="text"
            placeholder="SEARCH BY GAME TITLE..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] px-3.5 py-2.5 pl-10 font-mono-code text-xs uppercase font-bold text-[#09090B] placeholder-[#09090B]/50 shadow-brutal-xs focus:outline-none min-h-[44px]"
          />
          <Search className="w-4 h-4 text-[#09090B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Category Filter Buttons with min-h-[44px] */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-6">
        {categoryFilters.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-2 rounded-[8px] border-2 border-[#09090B] font-dela text-xs uppercase tracking-tight whitespace-nowrap transition-all cursor-pointer min-h-[44px] flex items-center ${
              selectedCategory === cat.id
                ? 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs'
                : 'bg-[#F8F4E8] text-[#09090B] shadow-brutal-xs hover:bg-[#D2E823]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Games Grid */}
      {filteredGames.length === 0 ? (
        <div className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[16px] p-8 sm:p-12 text-center shadow-brutal">
          <Gamepad className="w-10 h-10 text-[#09090B] mx-auto mb-2.5" />
          <h3 className="font-dela text-lg uppercase text-[#09090B] mb-1">NO GAMES FOUND</h3>
          <p className="font-space text-xs text-[#09090B]/70">
            Try searching for &quot;Valorant&quot;, &quot;PS5&quot;, &quot;Racing&quot;, or clear your filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[16px] overflow-hidden flex flex-col justify-between group transition-all duration-150 hover:translate-x-[2px] hover:translate-y-[2px] shadow-brutal"
            >
              {/* Cover Art */}
              <div className="relative h-44 w-full border-b-2 border-[#09090B] bg-[#09090B] overflow-hidden">
                <img
                  src={game.cover}
                  alt={game.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-transparent to-transparent" />

                {/* Platform Tags */}
                <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                  {game.platforms.map((p) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 bg-[#09090B] text-[#D2E823] border border-[#09090B] rounded font-mono-code text-[10px] font-bold"
                    >
                      {p}
                    </span>
                  ))}
                </div>

                {/* Rating Badge */}
                <div className="absolute top-2 right-2 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] font-mono-code text-xs font-bold px-1.5 py-0.5 rounded shadow-brutal-xs">
                  ★ {game.rating}
                </div>

                {/* FPS Target Banner */}
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-xs font-mono-code">
                  <span className="text-[#D2E823] font-bold">{game.fpsTarget}</span>
                  {game.isTrending && (
                    <span className="bg-[#FF3366] text-[#F8F4E8] text-[9px] font-dela uppercase px-1.5 py-0.5 rounded">
                      POPULAR
                    </span>
                  )}
                </div>
              </div>

              {/* Game Info */}
              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-dela text-base sm:text-lg uppercase tracking-tight text-[#09090B] mb-1.5 truncate">
                    {game.title}
                  </h3>
                  <p className="font-space text-xs text-[#09090B]/75 line-clamp-2 mb-3.5 font-medium">
                    {game.description}
                  </p>
                </div>

                {/* Quick Launch CTA with min-h-[44px] */}
                <button
                  onClick={() => setIsBookingModalOpen(true)}
                  className="w-full btn-brutal-outline text-xs py-2.5 rounded-[8px] flex items-center justify-center gap-1.5 shadow-brutal-xs min-h-[44px]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>PLAY THIS GAME</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
