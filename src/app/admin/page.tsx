'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGamingCafe } from '@/context/GamingCafeContext';
import GameCoverArt from '@/components/GameCoverArt';
import { GamingStation, GameCategory, GamePlatform, StationCategory } from '@/types';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AuthGate } from '@/components/ui/AuthGate';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { InfiniteScrollTrigger } from '@/components/ui/InfiniteScrollTrigger';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Calendar,
  Monitor,
  Gamepad2,
  Utensils,
  Megaphone,
  Search,
  Check,
  X,
  RotateCcw,
  Menu,
  LogOut,
  RefreshCw,
} from 'lucide-react';

export default function AdminPage() {
  return (
    <AuthGate requireAdmin>
      {(_user, logout) => <AdminDashboard onLogout={logout} />}
    </AuthGate>
  );
}

function AdminDashboard({ onLogout }: { onLogout: () => Promise<void> }) {
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ open: false, title: '', message: '', onConfirm: () => {} });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [visibleBookingsCount, setVisibleBookingsCount] = useState(20);
  const [visibleGamesCount, setVisibleGamesCount] = useState(20);

  const openConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmState({ open: true, title, message, onConfirm });
  };

  const {
    stations,
    games,
    foodMenu,
    bookings,
    stats,
    announcementText,
    setAnnouncementText,
    addStation,
    updateStation,
    deleteStation,
    addGame,
    updateGame,
    deleteGame,
    addFoodItem,
    updateFoodItem,
    deleteFoodItem,
    updateBookingStatus,
    cancelBooking,
    createBooking,
    resetToDefaultData,
  } = useGamingCafe();

  const [activeTab, setActiveTab] = useState<'bookings' | 'stations' | 'games' | 'menu' | 'announcer'>('bookings');

  // Bookings Filter & Search
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');

  // New Game Form State
  const [isAddingGame, setIsAddingGame] = useState(false);
  const [newGameTitle, setNewGameTitle] = useState('');
  const [newGameCategory, setNewGameCategory] = useState<GameCategory>('fps');
  const [newGamePlatforms, setNewGamePlatforms] = useState<GamePlatform[]>(['PS5']);
  const [newGameCover, setNewGameCover] = useState('');
  const [newGameDesc, setNewGameDesc] = useState('');
  const [newGameTrending, setNewGameTrending] = useState(true);

  // New Station Form State
  const [isAddingStation, setIsAddingStation] = useState(false);
  const [newStationName, setNewStationName] = useState('');
  const [newStationCategory, setNewStationCategory] = useState<StationCategory>('god-pc');
  const [newStationRate, setNewStationRate] = useState(180);
  const [newStationGpu, setNewStationGpu] = useState('RTX 4090 24GB');
  const [newStationCpu, setNewStationCpu] = useState('Intel Core i9-14900KS');
  const [newStationDisplay, setNewStationDisplay] = useState('360Hz BenQ ZOWIE');
  const [newStationPeripherals, setNewStationPeripherals] = useState('Wooting 60HE keyboard and Razer mouse');
  const [newStationChair, setNewStationChair] = useState('Secretlab Titan chair');
  const [newStationImage, setNewStationImage] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1000&q=80');

  // New Food Item Form State
  const [isAddingFood, setIsAddingFood] = useState(false);
  const [newFoodName, setNewFoodName] = useState('');
  const [newFoodCategory, setNewFoodCategory] = useState<'drinks' | 'bites' | 'burgers' | 'combos'>('drinks');
  const [newFoodPrice, setNewFoodPrice] = useState(150);
  const [newFoodTag, setNewFoodTag] = useState('COLD DRINK');
  const [newFoodDesc, setNewFoodDesc] = useState('');

  // Walk-in Quick Booking Form State
  const [isAddingBooking, setIsAddingBooking] = useState(false);
  const [quickGamerTag, setQuickGamerTag] = useState('');
  const [quickGamerName, setQuickGamerName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickStationId, setQuickStationId] = useState(stations[0]?.id || '');
  const [quickDuration, setQuickDuration] = useState(2);

  // Broadcast text draft
  const [draftAnnouncement, setDraftAnnouncement] = useState(announcementText);
  const [announcementSaved, setAnnouncementSaved] = useState(false);

  // Handlers
  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    setAnnouncementText(draftAnnouncement);
    setAnnouncementSaved(true);
    setTimeout(() => setAnnouncementSaved(false), 2000);
  };

  const handleCreateGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGameTitle || newGamePlatforms.length === 0) return;
    addGame({
      title: newGameTitle.toUpperCase(),
      category: newGameCategory,
      platforms: newGamePlatforms,
      cover: newGameCover,
      description: newGameDesc || 'Pre-installed game ready to play.',
      isTrending: newGameTrending,
      isNewDrop: true,
    });
    setNewGameTitle('');
    setNewGameDesc('');
    setIsAddingGame(false);
  };

  const handleCreateStation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStationName) return;
    addStation({
      name: newStationName.toUpperCase(),
      category: newStationCategory,
      hourlyRate: Number(newStationRate),
      specs: {
        gpu: newStationGpu,
        cpu: newStationCpu,
        ram: '32GB DDR5',
        display: newStationDisplay,
        peripherals: newStationPeripherals,
        seat: newStationChair,
      },
      status: 'available',
      image: newStationImage,
      features: ['High refresh screen', 'Mechanical gear', 'Low ping fiber'],
    });
    setNewStationName('');
    setIsAddingStation(false);
  };

  const handleCreateFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFoodName) return;
    addFoodItem({
      name: newFoodName,
      category: newFoodCategory,
      price: Number(newFoodPrice),
      tag: newFoodTag.toUpperCase(),
      description: newFoodDesc || 'Cafe item made fresh to order.',
      isPopular: true,
      isSoldOut: false,
    });
    setNewFoodName('');
    setNewFoodDesc('');
    setIsAddingFood(false);
  };

  const handleCreateQuickBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickGamerTag || !quickGamerName) return;
    const today = new Date().toISOString().split('T')[0];
    createBooking({
      gamerName: quickGamerName,
      phone: quickPhone || '+91 99999 00000',
      email: `${quickGamerTag.toLowerCase()}@playaftr.gg`,
      stationId: quickStationId || stations[0].id,
      date: today,
      timeSlot: 'Walk-in Desk Session',
      durationHours: Number(quickDuration),
      foodItems: [],
    });
    setQuickGamerTag('');
    setQuickGamerName('');
    setQuickPhone('');
    setIsAddingBooking(false);
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
    const matchesSearch =
      b.gamerName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.id.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.gamerName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.stationName.toLowerCase().includes(bookingSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#F8F4E8] text-[#09090B] pb-16 overflow-x-hidden">
      {/* Top Admin Header */}
      <header className="bg-[#09090B] text-[#F8F4E8] border-b-2 border-[#09090B] px-3 sm:px-6 md:px-8 py-3.5 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSidebarOpen((o) => !o)}
              className="lg:hidden !p-2 min-w-[44px]"
              aria-label="Toggle admin sidebar"
            >
              <Menu className="w-4 h-4" />
            </Button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border-2 border-[#F8F4E8] text-xs font-dela bg-transparent text-[#F8F4E8] hover:bg-[#D2E823] hover:text-[#09090B] hover:border-[#D2E823] transition-colors min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>USER SITE</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D2E823]" />
              <span className="font-dela text-lg sm:text-xl tracking-tight text-[#D2E823]">
                PLAYAFTR ADMIN
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                openConfirm(
                  'Reset Data',
                  'Reset demo data back to default presets?',
                  () => resetToDefaultData(),
                );
              }}
              title="Reset state to default data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESET DATA</span>
            </Button>
            <span className="bg-[#D2E823] text-[#09090B] px-2.5 py-1 rounded-[6px] font-mono-code text-xs font-bold">
              STAFF MODE
            </span>
            <Button variant="secondary" size="sm" onClick={onLogout} title="Sign out">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">LOGOUT</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Admin Container with Sidebar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8 pt-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* Mobile Sidebar Backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`${
            sidebarOpen ? 'fixed inset-y-0 left-0 z-50 w-72 p-4 bg-[#F8F4E8] border-r-2 border-[#09090B] overflow-y-auto' : 'hidden'
          } lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-24`}
        >
          <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-3 shadow-brutal space-y-1.5">
            <div className="px-2 py-1.5 mb-2 border-b-2 border-[#09090B]/15 flex items-center justify-between">
              <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60">
                NAVIGATION
              </span>
              {sidebarOpen && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSidebarOpen(false)}
                  className="lg:hidden !p-1.5 !min-h-0"
                  aria-label="Close sidebar"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {[
              { id: 'bookings', label: 'BOOKINGS', icon: Calendar, count: bookings.length },
              { id: 'stations', label: 'STATIONS', icon: Monitor, count: stations.length },
              { id: 'games', label: 'GAMES', icon: Gamepad2, count: games.length },
              { id: 'menu', label: 'CAFE FOOD', icon: Utensils, count: foodMenu.length },
              { id: 'announcer', label: 'MARQUEE BANNER', icon: Megaphone },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <Button
                  key={tab.id}
                  fullWidth
                  variant={isActive ? 'primary' : 'ghost'}
                  onClick={() => {
                    setActiveTab(tab.id as typeof activeTab);
                    setSidebarOpen(false);
                  }}
                  className="!justify-between px-3 py-2.5"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  {tab.count !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono-code text-[10px] font-bold ${
                        isActive ? 'bg-[#D2E823] text-[#09090B]' : 'bg-[#09090B] text-[#F8F4E8]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
        </aside>

        <main className="flex-1 min-w-0 w-full">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6">
          <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 shadow-brutal flex flex-col justify-between">
            <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70 uppercase">
              TOTAL CAFE REVENUE
            </span>
            <div className="my-1.5">
              <span className="font-dela text-2xl sm:text-3xl text-[#09090B]">
                ₹{stats.totalRevenue.toLocaleString()}
              </span>
            </div>
            <span className="font-mono-code text-[10px] text-[#10B981] font-bold">
              PAID &amp; CONFIRMED
            </span>
          </div>

          <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 shadow-brutal flex flex-col justify-between">
            <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70 uppercase">
              ACTIVE STATIONS
            </span>
            <div className="my-1.5">
              <span className="font-dela text-2xl sm:text-3xl text-[#09090B]">
                {stats.activeRigs} <span className="text-lg text-[#09090B]/60">/ {stations.length}</span>
              </span>
            </div>
            <span className="font-mono-code text-[10px] text-[#09090B] font-bold">
              OCCUPANCY: {stats.occupancyPercent}%
            </span>
          </div>

          <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 shadow-brutal flex flex-col justify-between">
            <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70 uppercase">
              TOTAL RESERVATIONS
            </span>
            <div className="my-1.5">
              <span className="font-dela text-2xl sm:text-3xl text-[#09090B]">
                {stats.totalBookings}
              </span>
            </div>
            <span className="font-mono-code text-[10px] text-[#09090B]/70 font-bold">
              SLOTS LOGGED
            </span>
          </div>

          <div className="bg-[#D2E823] border-2 border-[#09090B] rounded-[14px] p-4 shadow-brutal flex flex-col justify-between">
            <span className="font-mono-code text-[11px] font-bold text-[#09090B] uppercase">
              GAMES READY
            </span>
            <div className="my-1.5">
              <span className="font-dela text-2xl sm:text-3xl text-[#09090B]">
                {games.length} TITLES
              </span>
            </div>
            <span className="font-mono-code text-[10px] text-[#09090B] font-bold">
              IN LOCAL CAFE LIBRARY
            </span>
          </div>
        </div>

        {/* TAB 1: BOOKINGS */}
        {activeTab === 'bookings' && (
          <div className="space-y-5">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="SEARCH GAMER TAG, ID..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] px-3 py-2 pl-9 font-mono-code text-xs uppercase font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
                  />
                  <Search className="w-4 h-4 text-[#09090B] absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <CustomSelect
                  value={bookingStatusFilter}
                  onChange={setBookingStatusFilter}
                  className="min-w-[180px]"
                  options={[
                    { value: 'all', label: 'ALL STATUSES' },
                    { value: 'confirmed', label: 'CONFIRMED' },
                    { value: 'active', label: 'ACTIVE IN-SESSION' },
                    { value: 'completed', label: 'COMPLETED' },
                    { value: 'cancelled', label: 'CANCELLED' },
                  ]}
                />
              </div>

              <Button
                onClick={() => setIsAddingBooking(true)}
                className="btn-brutal text-xs py-2 px-3.5 rounded-[8px] shadow-brutal-xs flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>+ WALK-IN BOOKING</span>
              </Button>
            </div>

            {/* Walk-in Booking Form */}
            {isAddingBooking && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 sm:p-5 shadow-brutal mb-4">
                <div className="flex items-center justify-between mb-3 pb-2 border-b-2 border-[#09090B]">
                  <h3 className="font-dela text-sm sm:text-base uppercase text-[#09090B]">
                    DESK CHECK-IN / WALK-IN BOOKING
                  </h3>
                  <Button onClick={() => setIsAddingBooking(false)} className="p-1 min-h-[44px] min-w-[44px] flex items-center justify-center">
                    <X className="w-5 h-5 text-[#09090B]" />
                  </Button>
                </div>
                <form onSubmit={handleCreateQuickBooking} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      GAMER TAG
                    </label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. FLASH_99"
                      value={quickGamerTag}
                      onChange={(e) => setQuickGamerTag(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      FULL NAME
                    </label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. Aarav Sharma"
                      value={quickGamerName}
                      onChange={(e) => setQuickGamerName(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      PHONE NUMBER
                    </label>
                    <Input
                      type="tel"
                      placeholder="e.g. +91 98765 00000"
                      value={quickPhone}
                      onChange={(e) => setQuickPhone(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      SELECT RIG
                    </label>
                    <CustomSelect
                      value={quickStationId}
                      onChange={setQuickStationId}
                      searchable
                      options={stations.map((s) => ({
                        value: s.id,
                        label: `${s.name} (₹${s.hourlyRate}/hr) - [${s.status.toUpperCase()}]`,
                      }))}
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      HOURS
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={12}
                      value={quickDuration}
                      onChange={(e) => setQuickDuration(Number(e.target.value))}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="submit"
                      className="w-full btn-brutal-acid text-xs py-2 rounded-[8px] shadow-brutal-xs min-h-[44px]"
                    >
                      ASSIGN SEAT NOW
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Bookings Table with smooth horizontal scroll */}
            <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] overflow-hidden shadow-brutal">
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono-code text-xs border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-[#09090B] text-[#D2E823] border-b-2 border-[#09090B]">
                      <th className="p-3">ID / PIN</th>
                      <th className="p-3">PLAYER</th>
                      <th className="p-3">STATION</th>
                      <th className="p-3">DATE &amp; TIME</th>
                      <th className="p-3">AMOUNT</th>
                      <th className="p-3">STATUS</th>
                      <th className="p-3 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-[#09090B]/10">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-[#09090B]/60 font-bold">
                          NO RESERVATIONS FOUND
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.slice(0, visibleBookingsCount).map((b) => (
                        <tr key={b.id} className="hover:bg-[#F8F4E8]/50 transition-colors">
                          <td className="p-3 font-bold">
                            <span className="block font-mono-code font-bold text-xs text-[#09090B] whitespace-nowrap">#{b.id}</span>
                            <span className="text-[10px] text-[#09090B]/60">PIN: {b.passPin}</span>
                          </td>
                          <td className="p-3">
                            <span className="font-bold text-[#09090B] block">{b.gamerTag}</span>
                            <span className="text-[10px] text-[#09090B]/70">{b.gamerName} • {b.phone}</span>
                          </td>
                          <td className="p-3 font-bold text-[#09090B]">
                            {b.stationName}
                          </td>
                          <td className="p-3">
                            <span className="block font-bold">{b.date}</span>
                            <span className="text-[10px] text-[#09090B]/70">{b.timeSlot}</span>
                          </td>
                          <td className="p-3 font-bold text-xs text-[#09090B]">
                            ₹{b.totalAmount}
                          </td>
                          <td className="p-3 min-w-[145px]">
                            <CustomSelect
                              value={b.status}
                              onChange={(v) =>
                                updateBookingStatus(
                                  b.id,
                                  v as 'confirmed' | 'active' | 'completed' | 'cancelled',
                                )
                              }
                              options={[
                                { value: 'confirmed', label: 'CONFIRMED' },
                                { value: 'active', label: 'ACTIVE' },
                                { value: 'completed', label: 'COMPLETED' },
                                { value: 'cancelled', label: 'CANCELLED' },
                              ]}
                            />
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {b.status === 'confirmed' && (
                                <Button
                                  variant="acid"
                                  size="sm"
                                  onClick={() => updateBookingStatus(b.id, 'active')}
                                  className="whitespace-nowrap"
                                >
                                  CHECK IN
                                </Button>
                              )}
                              {b.status === 'active' && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => updateBookingStatus(b.id, 'completed')}
                                  className="whitespace-nowrap"
                                >
                                  FINISH
                                </Button>
                              )}
                              {b.status !== 'cancelled' && b.status !== 'completed' && (
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => cancelBooking(b.id)}
                                  className="whitespace-nowrap"
                                >
                                  CANCEL
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STATIONS */}
        {activeTab === 'stations' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-dela text-xl uppercase text-[#09090B]">
                  ALL STATIONS ({stations.length})
                </h3>
                <p className="font-space text-xs text-[#09090B]/70 font-bold">
                  Toggle seat availability, update prices, or add new gaming PCs.
                </p>
              </div>
              <Button
                onClick={() => setIsAddingStation(!isAddingStation)}
                className="btn-brutal text-xs py-2 px-3.5 rounded-[8px] shadow-brutal-xs flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>+ ADD NEW STATION</span>
              </Button>
            </div>

            {/* Add Station Form */}
            {isAddingStation && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 sm:p-5 shadow-brutal">
                <h4 className="font-dela text-sm uppercase text-[#09090B] mb-3 pb-2 border-b-2 border-[#09090B]">
                  ADD NEW STATION
                </h4>
                <form onSubmit={handleCreateStation} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      STATION NAME
                    </label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. PC 08: RTX 4080"
                      value={newStationName}
                      onChange={(e) => setNewStationName(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      CATEGORY
                    </label>
                    <CustomSelect
                      value={newStationCategory}
                      onChange={(v) => setNewStationCategory(v as StationCategory)}
                      options={[
                        { value: 'god-pc', label: 'RTX 4090 PC' },
                        { value: 'pro-pc', label: 'RTX 4070 PC' },
                        { value: 'ps5', label: 'PS5 CONSOLE POD' },
                        { value: 'sim-racing', label: 'RACING SIMULATOR' },
                        { value: 'vr', label: 'VR BOOTH' },
                        { value: 'vip-lounge', label: '5-PLAYER SQUAD ROOM' },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      PRICE PER HOUR (₹)
                    </label>
                    <Input
                      type="number"
                      required
                      value={newStationRate}
                      onChange={(e) => setNewStationRate(Number(e.target.value))}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      GRAPHICS CARD
                    </label>
                    <Input
                      type="text"
                      value={newStationGpu}
                      onChange={(e) => setNewStationGpu(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      MONITOR
                    </label>
                    <Input
                      type="text"
                      value={newStationDisplay}
                      onChange={(e) => setNewStationDisplay(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      IMAGE LINK
                    </label>
                    <Input
                      type="text"
                      value={newStationImage}
                      onChange={(e) => setNewStationImage(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code min-h-[44px]"
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-2.5 pt-1">
                    <Button
                      type="button"
                      onClick={() => setIsAddingStation(false)}
                      className="px-3.5 py-2 border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase min-h-[44px]"
                    >
                      CANCEL
                    </Button>
                    <Button
                      type="submit"
                      className="btn-brutal-acid text-xs py-2 px-5 rounded-[8px] min-h-[44px]"
                    >
                      SAVE STATION
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Stations Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {stations.map((s) => (
                <div
                  key={s.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 shadow-brutal flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono-code text-[10px] font-bold text-[#09090B]/60 uppercase">
                        {s.category}
                      </span>
                      <span className="font-dela text-xs text-[#09090B]">
                        ₹{s.hourlyRate} / HR
                      </span>
                    </div>
                    <h4 className="font-dela text-base uppercase tracking-tight text-[#09090B] mb-2 truncate">
                      {s.name}
                    </h4>

                    {/* Quick Status Toggle */}
                    <div className="flex items-center gap-2 my-2.5">
                      <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70">STATUS:</span>
                      <CustomSelect
                        value={s.status}
                        onChange={(v) =>
                          updateStation(s.id, {
                            status: v as GamingStation['status'],
                            currentGamer: v === 'occupied' ? 'WALK-IN' : undefined,
                          })
                        }
                        className="flex-1"
                        options={[
                          { value: 'available', label: 'AVAILABLE' },
                          { value: 'occupied', label: 'OCCUPIED' },
                          { value: 'maintenance', label: 'REPAIR' },
                        ]}
                      />
                    </div>

                    <div className="bg-[#F8F4E8] p-2.5 rounded-[8px] border border-[#09090B]/30 font-mono-code text-[11px] space-y-0.5 mb-3">
                      <div><span className="font-bold">GPU:</span> {s.specs.gpu}</div>
                      <div><span className="font-bold">DISP:</span> {s.specs.display}</div>
                      <div><span className="font-bold">GEAR:</span> {s.specs.peripherals}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t-2 border-[#09090B]/10">
                    <span className="font-mono-code text-[11px] text-[#09090B]/60">ID: {s.id}</span>
                    <Button
                      onClick={() => {
                        openConfirm(
                          'Delete Station',
                          `Delete station ${s.name}?`,
                          () => deleteStation(s.id),
                        );
                      }}
                      className="p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 rounded border border-[#EF4444] min-h-[36px] min-w-[36px] flex items-center justify-center"
                      title="Delete Station"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: GAMES */}
        {activeTab === 'games' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-dela text-xl uppercase text-[#09090B]">
                  GAMES CATALOG ({games.length})
                </h3>
                <p className="font-space text-xs text-[#09090B]/70 font-bold">
                  Add new games or mark games as popular on the website.
                </p>
              </div>
              <Button
                onClick={() => setIsAddingGame(!isAddingGame)}
                className="btn-brutal text-xs py-2 px-3.5 rounded-[8px] shadow-brutal-xs flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>+ ADD NEW GAME</span>
              </Button>
            </div>

            {/* Add Game Form */}
            {isAddingGame && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 sm:p-5 shadow-brutal">
                <h4 className="font-dela text-sm uppercase text-[#09090B] mb-3 pb-2 border-b-2 border-[#09090B]">
                  ADD NEW GAME
                </h4>
                <form onSubmit={handleCreateGame} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      GAME TITLE
                    </label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. DOOM: THE DARK AGES"
                      value={newGameTitle}
                      onChange={(e) => setNewGameTitle(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      GENRE
                    </label>
                    <CustomSelect
                      value={newGameCategory}
                      onChange={(v) => setNewGameCategory(v as GameCategory)}
                      options={[
                        { value: 'fps', label: 'SHOOTER' },
                        { value: 'racing', label: 'RACING' },
                        { value: 'fighting', label: 'FIGHTING' },
                        { value: 'battle-royale', label: 'BATTLE ROYALE' },
                        { value: 'rpg-aaa', label: 'STORY & ACTION' },
                        { value: 'sports', label: 'SPORTS' },
                        { value: 'party', label: 'PARTY' },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      PLATFORMS
                    </label>
                    <div className="flex gap-2">
                      {(['PS4', 'PS5'] as GamePlatform[]).map((platform) => {
                        const checked = newGamePlatforms.includes(platform);
                        return (
                          <Button
                            key={platform}
                            type="button"
                            aria-pressed={checked}
                            onClick={() =>
                              setNewGamePlatforms((prev) =>
                                checked ? prev.filter((p) => p !== platform) : [...prev, platform]
                              )
                            }
                            className={`flex-1 rounded-[8px] border-2 border-[#09090B] px-2 py-2 font-mono-code text-xs font-bold min-h-[44px] ${
                              checked ? 'bg-[#09090B] text-[#D2E823]' : 'bg-[#F8F4E8] text-[#09090B]'
                            }`}
                          >
                            {platform}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      COVER ART URL (OPTIONAL)
                    </label>
                    <Input
                      type="text"
                      value={newGameCover}
                      onChange={(e) => setNewGameCover(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code min-h-[44px]"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-4">
                    <label className="flex items-center gap-2 cursor-pointer font-mono-code text-xs font-bold min-h-[44px]">
                      <Input
                        type="checkbox"
                        checked={newGameTrending}
                        onChange={(e) => setNewGameTrending(e.target.checked)}
                        className="w-4 h-4 accent-[#09090B]"
                      />
                      <span>MARK AS POPULAR</span>
                    </label>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      DESCRIPTION
                    </label>
                    <Input
                      type="text"
                      placeholder="Short description of the game"
                      value={newGameDesc}
                      onChange={(e) => setNewGameDesc(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code min-h-[44px]"
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-2.5 pt-1">
                    <Button
                      type="button"
                      onClick={() => setIsAddingGame(false)}
                      className="px-3.5 py-2 border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase min-h-[44px]"
                    >
                      CANCEL
                    </Button>
                    <Button
                      type="submit"
                      className="btn-brutal-acid text-xs py-2 px-5 rounded-[8px] min-h-[44px]"
                    >
                      SAVE GAME
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Games Grid in Admin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {games.slice(0, visibleGamesCount).map((game) => (
                <div
                  key={game.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] overflow-hidden shadow-brutal flex flex-col justify-between"
                >
                  <div className="relative h-36 w-full bg-[#09090B]">
                    <GameCoverArt game={game} />
                    <div className="absolute top-2 right-2 bg-[#D2E823] text-[#09090B] border border-[#09090B] px-1.5 py-0.5 rounded font-mono-code text-[10px] font-bold">
                      {game.platforms.join(' / ')}
                    </div>
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-dela text-sm sm:text-base uppercase text-[#09090B] truncate mb-1">
                        {game.title}
                      </h4>
                      <div className="font-mono-code text-[10px] text-[#09090B]/70 mb-2 font-bold">
                        {game.category.toUpperCase()}
                      </div>
                      <p className="font-space text-xs text-[#09090B]/80 line-clamp-2 mb-3">
                        {game.description}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t-2 border-[#09090B]/10 flex items-center justify-between">
                      <Button
                        onClick={() => updateGame(game.id, { isTrending: !game.isTrending })}
                        className={`px-2 py-1 rounded border border-[#09090B] font-mono-code text-[10px] font-bold min-h-[36px] ${
                          game.isTrending ? 'bg-[#FF3366] text-[#FFFFFF]' : 'bg-[#F8F4E8] text-[#09090B]'
                        }`}
                      >
                        {game.isTrending ? '★ POPULAR' : '+ MARK POPULAR'}
                      </Button>
                      <Button
                        onClick={() => {
                          openConfirm(
                            'Delete Game',
                            `Delete game ${game.title}?`,
                            () => deleteGame(game.id),
                          );
                        }}
                        className="p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 rounded border border-[#EF4444] min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Delete Game"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: MENU */}
        {activeTab === 'menu' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-dela text-xl uppercase text-[#09090B]">
                  CAFE MENU ITEMS ({foodMenu.length})
                </h3>
                <p className="font-space text-xs text-[#09090B]/70 font-bold">
                  Manage food and drinks served in the cafe.
                </p>
              </div>
              <Button
                onClick={() => setIsAddingFood(!isAddingFood)}
                className="btn-brutal text-xs py-2 px-3.5 rounded-[8px] shadow-brutal-xs flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>+ ADD ITEM</span>
              </Button>
            </div>

            {/* Add Food Form */}
            {isAddingFood && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 sm:p-5 shadow-brutal">
                <h4 className="font-dela text-sm uppercase text-[#09090B] mb-3 pb-2 border-b-2 border-[#09090B]">
                  ADD CAFE MENU ITEM
                </h4>
                <form onSubmit={handleCreateFood} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      ITEM NAME
                    </label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. Cold Coffee"
                      value={newFoodName}
                      onChange={(e) => setNewFoodName(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      CATEGORY
                    </label>
                    <CustomSelect
                      value={newFoodCategory}
                      onChange={(v) => setNewFoodCategory(v as typeof newFoodCategory)}
                      options={[
                        { value: 'drinks', label: 'DRINKS & COFFEE' },
                        { value: 'burgers', label: 'BURGERS' },
                        { value: 'bites', label: 'NACHOS & FRIES' },
                        { value: 'combos', label: 'COMBOS' },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      PRICE (₹)
                    </label>
                    <Input
                      type="number"
                      required
                      value={newFoodPrice}
                      onChange={(e) => setNewFoodPrice(Number(e.target.value))}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-[11px] font-bold text-[#09090B] block mb-1">
                      TAG
                    </label>
                    <Input
                      type="text"
                      placeholder="e.g. COLD DRINK"
                      value={newFoodTag}
                      onChange={(e) => setNewFoodTag(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code uppercase font-bold min-h-[44px]"
                    />
                  </div>
                  <div className="sm:col-span-4 flex justify-end gap-2.5 pt-1">
                    <Button
                      type="button"
                      onClick={() => setIsAddingFood(false)}
                      className="px-3.5 py-2 border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase min-h-[44px]"
                    >
                      CANCEL
                    </Button>
                    <Button
                      type="submit"
                      className="btn-brutal-acid text-xs py-2 px-5 rounded-[8px] min-h-[44px]"
                    >
                      SAVE ITEM
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Food Menu Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {foodMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 shadow-brutal flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="px-2 py-0.5 bg-[#D2E823] text-[#09090B] border border-[#09090B] rounded font-mono-code text-[10px] font-bold uppercase">
                        {item.tag}
                      </span>
                      <span className="font-dela text-base text-[#09090B]">
                        ₹{item.price}
                      </span>
                    </div>
                    <h4 className="font-dela text-base uppercase tracking-tight text-[#09090B] mb-1">
                      {item.name}
                    </h4>
                    <p className="font-space text-xs text-[#09090B]/70 font-medium mb-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t-2 border-[#09090B]/10 flex items-center justify-between">
                    <Button
                      onClick={() => updateFoodItem(item.id, { isSoldOut: !item.isSoldOut })}
                      className={`px-2 py-1 rounded border border-[#09090B] font-mono-code text-[10px] font-bold min-h-[36px] ${
                        item.isSoldOut ? 'bg-[#EF4444] text-[#FFFFFF]' : 'bg-[#10B981] text-[#09090B]'
                      }`}
                    >
                      {item.isSoldOut ? 'SOLD OUT' : 'IN STOCK'}
                    </Button>
                    <Button
                      onClick={() => {
                        openConfirm(
                          'Delete Menu Item',
                          `Delete ${item.name}?`,
                          () => deleteFoodItem(item.id),
                        );
                      }}
                      className="p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 rounded border border-[#EF4444] min-h-[36px] min-w-[36px] flex items-center justify-center"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: MARQUEE */}
        {activeTab === 'announcer' && (
          <div className="max-w-2xl bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 sm:p-6 shadow-brutal space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] text-[#09090B] border border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-1.5">
                <Megaphone className="w-3.5 h-3.5" />
                <span>WEBSITE BANNER</span>
              </div>
              <h3 className="font-dela text-xl uppercase tracking-tight text-[#09090B]">
                EDIT MARQUEE TICKER
              </h3>
              <p className="font-space text-xs text-[#09090B]/70 font-bold">
                This scrolling text displays at the very top of the website for all visitors.
              </p>
            </div>

            <form onSubmit={handleSaveAnnouncement} className="space-y-3.5">
              <div>
                <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1 uppercase">
                  BANNER TEXT:
                </label>
                <textarea
                  rows={3}
                  value={draftAnnouncement}
                  onChange={(e) => setDraftAnnouncement(e.target.value)}
                  className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-3 text-xs md:text-sm font-mono-code font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
                />
              </div>

              {announcementSaved && (
                <div className="p-2.5 bg-[#10B981] text-[#09090B] border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase flex items-center gap-2">
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>BANNER UPDATED LIVE!</span>
                </div>
              )}

              <Button
                type="submit"
                className="btn-brutal-acid text-xs py-3 px-5 rounded-[8px] shadow-brutal flex items-center justify-center gap-2 min-h-[44px]"
              >
                <Megaphone className="w-4 h-4" />
                <span>SAVE &amp; UPDATE WEBSITE</span>
              </Button>
            </form>
          </div>
        )}
      </main>
      </div>

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={() => {
          confirmState.onConfirm();
          setConfirmState((prev) => ({ ...prev, open: false }));
        }}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
