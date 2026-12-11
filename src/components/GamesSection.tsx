'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { GameCategory, GamePlatform, GamingStation } from '@/types';
import { Search, ArrowRight } from 'lucide-react';
import GuestBookingModal from '@/components/GuestBookingModal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import GameCoverArt from '@/components/GameCoverArt';

const categoryFilters: { id: GameCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'fps', label: 'Shooters' },
  { id: 'racing', label: 'Racing' },
  { id: 'fighting', label: 'Fighting' },
  { id: 'battle-royale', label: 'Battle Royale' },
  { id: 'rpg-aaa', label: 'Story & Action' },
  { id: 'sports', label: 'Sports' },
  { id: 'party', label: 'Party' },
];

const platformFilters: { id: GamePlatform | 'all'; label: string }[] = [
  { id: 'all', label: 'All consoles' },
  { id: 'PS4', label: 'PS4' },
  { id: 'PS5', label: 'PS5' },
];

const PAGE_SIZE = 12;

export default function GamesSection({ standalone = false }: { standalone?: boolean }) {
  const { games } = useGamingCafe();
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'all'>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<GamePlatform | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState<GamingStation | null>(null);

  const openBooking = (station: GamingStation | null) => {
    setSelectedStation(station);
    setBookingOpen(true);
  };

  const chooseCategory = (id: GameCategory | 'all') => {
    setSelectedCategory(id);
    setVisibleCount(PAGE_SIZE);
  };

  const choosePlatform = (id: GamePlatform | 'all') => {
    setSelectedPlatform(id);
    setVisibleCount(PAGE_SIZE);
  };

  const filteredGames = games.filter((game) => {
    const matchesCategory = selectedCategory === 'all' || game.category === selectedCategory;
    const matchesPlatform = selectedPlatform === 'all' || game.platforms.includes(selectedPlatform);
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      game.title.toLowerCase().includes(query) ||
      game.description.toLowerCase().includes(query) ||
      game.platforms.some((p) => p.toLowerCase().includes(query));
    return matchesCategory && matchesPlatform && matchesSearch;
  });

  const visibleGames = filteredGames.slice(0, visibleCount);

  return (
    <section id="games" className={`px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto ${standalone ? 'pt-8 pb-10' : 'py-10 border-t-2'} border-[#09090B]`}>
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
        <div>
          <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tight text-[#09090B]">
            Games on the shelf
          </h2>
          <p className="font-space text-sm text-[#09090B]/80 max-w-lg mt-1">
            All {games.length} PS4 and PS5 titles we keep at the cafe. Pick one and book your slot.
          </p>
        </div>

        {/* Search Input + Book a slot */}
        <div className="flex flex-col items-stretch gap-3 w-full md:w-72">
          <div className="relative">
            <Input
              type="text"
              placeholder={`Search ${games.length} games...`}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="pl-9"
            />
            <Search className="w-4 h-4 text-[#09090B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <Button variant="acid" size="sm" onClick={() => openBooking(null)}>
            <span>Book a slot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-3">
        {categoryFilters.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => chooseCategory(cat.id)}
            className="whitespace-nowrap"
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {/* Platform Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {platformFilters.map((platform) => (
          <Button
            key={platform.id}
            variant={selectedPlatform === platform.id ? 'acid' : 'secondary'}
            size="sm"
            onClick={() => choosePlatform(platform.id)}
            className="whitespace-nowrap"
          >
            {platform.label}
          </Button>
        ))}
        <span className="font-mono-code text-[11px] font-bold text-[#09090B]/60 ml-1">
          {filteredGames.length} {filteredGames.length === 1 ? 'game' : 'games'} found
        </span>
      </div>

      {/* Grid of Games */}
      {visibleGames.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {visibleGames.map((game) => (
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
                  <h3 className="font-dela text-xs sm:text-sm uppercase text-[#09090B] truncate mb-3">
                    {game.title}
                  </h3>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  onClick={() => openBooking(null)}
                >
                  Book slot
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-8 text-center shadow-brutal-xs">
          <p className="font-dela text-sm uppercase text-[#09090B] mb-1">No games match that search</p>
          <p className="font-space text-sm text-[#09090B]/70">Clear the filters or ask the desk about a title.</p>
        </div>
      )}

      {/* Show more */}
      {filteredGames.length > visibleGames.length && (
        <div className="flex justify-center mt-6">
          <Button
            variant="secondary"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          >
            Show more games ({filteredGames.length - visibleGames.length} left)
          </Button>
        </div>
      )}

      <GuestBookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialStation={selectedStation}
      />
    </section>
  );
}
