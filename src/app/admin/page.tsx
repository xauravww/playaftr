'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { GamingStation, Game, FoodItem, StationCategory, GameCategory, Booking } from '@/types';
import {
  ShieldAlert,
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  DollarSign,
  Monitor,
  Gamepad2,
  Utensils,
  Megaphone,
  Search,
  Filter,
  Check,
  X,
  RotateCcw,
  Sparkles,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

export default function AdminPage() {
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
  const [newGamePlatforms, setNewGamePlatforms] = useState<('PC' | 'PS5' | 'SIM' | 'VR')[]>(['PC']);
  const [newGameRating, setNewGameRating] = useState('9.5');
  const [newGameFps, setNewGameFps] = useState('240+ FPS');
  const [newGameCover, setNewGameCover] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80');
  const [newGameDesc, setNewGameDesc] = useState('');
  const [newGameTrending, setNewGameTrending] = useState(true);

  // New Station Form State
  const [isAddingStation, setIsAddingStation] = useState(false);
  const [newStationName, setNewStationName] = useState('');
  const [newStationCategory, setNewStationCategory] = useState<StationCategory>('god-pc');
  const [newStationRate, setNewStationRate] = useState(180);
  const [newStationGpu, setNewStationGpu] = useState('NVIDIA GeForce RTX 4090 24GB');
  const [newStationCpu, setNewStationCpu] = useState('Intel Core i9-14900KS');
  const [newStationDisplay, setNewStationDisplay] = useState('360Hz BenQ ZOWIE');
  const [newStationPeripherals, setNewStationPeripherals] = useState('Wooting 60HE + Razer DeathAdder V3 Pro');
  const [newStationChair, setNewStationChair] = useState('Secretlab TITAN Evo');
  const [newStationImage, setNewStationImage] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1000&q=80');

  // New Food Item Form State
  const [isAddingFood, setIsAddingFood] = useState(false);
  const [newFoodName, setNewFoodName] = useState('');
  const [newFoodCategory, setNewFoodCategory] = useState<'drinks' | 'bites' | 'burgers' | 'combos'>('drinks');
  const [newFoodPrice, setNewFoodPrice] = useState(150);
  const [newFoodTag, setNewFoodTag] = useState('CHILLED FUEL');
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
    if (!newGameTitle) return;
    addGame({
      title: newGameTitle.toUpperCase(),
      category: newGameCategory,
      platforms: newGamePlatforms,
      rating: newGameRating,
      fpsTarget: newGameFps,
      cover: newGameCover,
      description: newGameDesc || 'High-performance competitive title pre-installed with zero latency.',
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
        ram: '32GB DDR5 High-Speed',
        display: newStationDisplay,
        peripherals: newStationPeripherals,
        seat: newStationChair,
      },
      status: 'available',
      image: newStationImage,
      features: ['240Hz+ Display', 'Mechanical Gear', 'Dual Leased Line'],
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
      description: newFoodDesc || 'Freshly made cafe treat for sustained gaming focus.',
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
      gamerTag: quickGamerTag,
      phone: quickPhone || '+91 99999 00000',
      email: `${quickGamerTag.toLowerCase()}@playaftr.gg`,
      stationId: quickStationId || stations[0].id,
      date: today,
      timeSlot: 'Walk-in Immediate Session',
      durationHours: Number(quickDuration),
      foodItems: [],
    });
    setQuickGamerTag('');
    setQuickGamerName('');
    setQuickPhone('');
    setIsAddingBooking(false);
  };

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
    const matchesSearch =
      b.gamerTag.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.id.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.gamerName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.stationName.toLowerCase().includes(bookingSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#F8F4E8] text-[#09090B] pb-20">
      {/* Top Admin Navigation Header */}
      <header className="bg-[#09090B] text-[#F8F4E8] border-b-2 border-[#09090B] px-4 md:px-8 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] border-2 border-[#F8F4E8] text-xs font-dela bg-transparent text-[#F8F4E8] hover:bg-[#D2E823] hover:text-[#09090B] hover:border-[#D2E823] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>EXIT TO USER SITE</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#D2E823] animate-pulse" />
              <span className="font-dela text-xl tracking-tight text-[#D2E823]">
                PLAYAFTR // CONTROL NEXUS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (confirm('Reset all demo data back to default factory presets?')) {
                  resetToDefaultData();
                }
              }}
              className="px-3 py-1.5 rounded-[8px] border-2 border-[#F8F4E8]/40 text-xs font-mono-code font-bold hover:bg-[#FF3366] hover:border-[#FF3366] text-[#F8F4E8] transition-colors flex items-center gap-1.5"
              title="Reset state to initial default data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESET DEMO DATA</span>
            </button>
            <span className="bg-[#D2E823] text-[#09090B] px-3 py-1 rounded-[6px] font-mono-code text-xs font-bold">
              ADMIN MODE ACTIVE
            </span>
          </div>
        </div>
      </header>

      {/* Main Admin Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-8">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div
            className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-5 shadow-brutal flex flex-col justify-between"
          >
            <span className="font-mono-code text-xs font-bold text-[#09090B]/70 uppercase">
              TOTAL CAFE REVENUE
            </span>
            <div className="my-2">
              <span className="font-dela text-3xl md:text-4xl text-[#09090B]">
                ₹{stats.totalRevenue.toLocaleString()}
              </span>
            </div>
            <span className="font-mono-code text-[11px] text-[#10B981] font-bold">
              ✓ REALTIME TRANSACTIONS
            </span>
          </div>

          <div
            className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-5 shadow-brutal flex flex-col justify-between"
          >
            <span className="font-mono-code text-xs font-bold text-[#09090B]/70 uppercase">
              ACTIVE STATIONS NOW
            </span>
            <div className="my-2">
              <span className="font-dela text-3xl md:text-4xl text-[#09090B]">
                {stats.activeRigs} <span className="text-xl text-[#09090B]/60">/ {stations.length}</span>
              </span>
            </div>
            <span className="font-mono-code text-[11px] text-[#09090B] font-bold">
              OCCUPANCY: {stats.occupancyPercent}%
            </span>
          </div>

          <div
            className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-5 shadow-brutal flex flex-col justify-between"
          >
            <span className="font-mono-code text-xs font-bold text-[#09090B]/70 uppercase">
              TOTAL RESERVATIONS
            </span>
            <div className="my-2">
              <span className="font-dela text-3xl md:text-4xl text-[#09090B]">
                {stats.totalBookings}
              </span>
            </div>
            <span className="font-mono-code text-[11px] text-[#09090B]/70 font-bold">
              SLOTS LOGGED
            </span>
          </div>

          <div
            className="bg-[#D2E823] border-2 border-[#09090B] rounded-[16px] p-5 shadow-brutal flex flex-col justify-between"
          >
            <span className="font-mono-code text-xs font-bold text-[#09090B] uppercase">
              GAMES IN VAULT
            </span>
            <div className="my-2">
              <span className="font-dela text-3xl md:text-4xl text-[#09090B]">
                {games.length} TITLES
              </span>
            </div>
            <span className="font-mono-code text-[11px] text-[#09090B] font-bold">
              READY TO PLAY
            </span>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex gap-2 border-b-2 border-[#09090B] pb-4 mb-8 overflow-x-auto no-scrollbar">
          {[
            { id: 'bookings', label: 'BOOKINGS & SLOTS', icon: Calendar, count: bookings.length },
            { id: 'stations', label: 'HARDWARE RIGS', icon: Monitor, count: stations.length },
            { id: 'games', label: 'GAMES CATALOG', icon: Gamepad2, count: games.length },
            { id: 'menu', label: 'CAFE FUEL & FOOD', icon: Utensils, count: foodMenu.length },
            { id: 'announcer', label: 'LIVE TICKER / MARQUEE', icon: Megaphone },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-3 rounded-[10px] border-2 border-[#09090B] font-dela text-xs uppercase tracking-tight flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs translate-x-[1px] translate-y-[1px]'
                    : 'bg-[#F8F4E8] text-[#09090B] shadow-brutal-xs hover:bg-[#D2E823]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded font-mono-code text-[10px] font-bold ${
                      isActive ? 'bg-[#D2E823] text-[#09090B]' : 'bg-[#09090B] text-[#F8F4E8]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: BOOKINGS & SLOTS */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="SEARCH GAMER TAG, ID..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] px-3 py-2 pl-9 font-mono-code text-xs uppercase font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
                  />
                  <Search className="w-4 h-4 text-[#09090B] absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                {/* Status Filter */}
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] px-3 py-2 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none uppercase"
                >
                  <option value="all">ALL STATUSES</option>
                  <option value="confirmed">CONFIRMED</option>
                  <option value="active">ACTIVE IN-SESSION</option>
                  <option value="completed">COMPLETED</option>
                  <option value="cancelled">CANCELLED</option>
                </select>
              </div>

              {/* Add Walk-in Booking Button */}
              <button
                onClick={() => setIsAddingBooking(true)}
                className="btn-brutal text-xs py-2.5 px-4 rounded-[10px] shadow-brutal-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>+ WALK-IN QUICK BOOKING</span>
              </button>
            </div>

            {/* Walk-in Booking Modal / Overlay */}
            {isAddingBooking && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-6 shadow-brutal mb-6">
                <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-[#09090B]">
                  <h3 className="font-dela text-lg uppercase text-[#09090B]">
                    DESK CHECK-IN // MANUAL WALK-IN BOOKING
                  </h3>
                  <button onClick={() => setIsAddingBooking(false)}>
                    <X className="w-5 h-5 text-[#09090B]" />
                  </button>
                </div>
                <form onSubmit={handleCreateQuickBooking} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      GAMER TAG
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. FLASH_99"
                      value={quickGamerTag}
                      onChange={(e) => setQuickGamerTag(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      FULL NAME
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aarav Sharma"
                      value={quickGamerName}
                      onChange={(e) => setQuickGamerName(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      PHONE NUMBER
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. +91 98765 00000"
                      value={quickPhone}
                      onChange={(e) => setQuickPhone(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      SELECT RIG
                    </label>
                    <select
                      value={quickStationId}
                      onChange={(e) => setQuickStationId(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    >
                      {stations.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} (₹{s.hourlyRate}/h) - [{s.status.toUpperCase()}]
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      DURATION (HOURS)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={quickDuration}
                      onChange={(e) => setQuickDuration(Number(e.target.value))}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full btn-brutal-acid text-xs py-2.5 rounded-[8px] shadow-brutal-xs"
                    >
                      ASSIGN RIG &amp; ACTIVATE
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Bookings Table */}
            <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] overflow-hidden shadow-brutal">
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono-code text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#09090B] text-[#D2E823] border-b-2 border-[#09090B]">
                      <th className="p-3.5">ID / PIN</th>
                      <th className="p-3.5">GAMER</th>
                      <th className="p-3.5">RIG ASSIGNED</th>
                      <th className="p-3.5">DATE &amp; TIME</th>
                      <th className="p-3.5">AMOUNT</th>
                      <th className="p-3.5">STATUS</th>
                      <th className="p-3.5 text-right">OPERATIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-[#09090B]/10">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-[#09090B]/60 font-bold">
                          NO RESERVATIONS MATCHING SEARCH
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#F8F4E8]/50 transition-colors">
                          <td className="p-3.5 font-bold">
                            <span className="block font-dela text-sm text-[#09090B]">#{b.id}</span>
                            <span className="text-[10px] text-[#09090B]/60">PIN: {b.passPin}</span>
                          </td>
                          <td className="p-3.5">
                            <span className="font-bold text-[#09090B] block">{b.gamerTag}</span>
                            <span className="text-[11px] text-[#09090B]/70">{b.gamerName} • {b.phone}</span>
                          </td>
                          <td className="p-3.5 font-bold text-[#09090B]">
                            {b.stationName}
                          </td>
                          <td className="p-3.5">
                            <span className="block font-bold">{b.date}</span>
                            <span className="text-[11px] text-[#09090B]/70">{b.timeSlot}</span>
                          </td>
                          <td className="p-3.5 font-bold text-sm text-[#09090B]">
                            ₹{b.totalAmount}
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-[#09090B] ${
                                b.status === 'confirmed'
                                  ? 'bg-[#3B82F6] text-[#FFFFFF]'
                                  : b.status === 'active'
                                  ? 'bg-[#10B981] text-[#09090B]'
                                  : b.status === 'completed'
                                  ? 'bg-[#9CA3AF] text-[#09090B]'
                                  : 'bg-[#EF4444] text-[#FFFFFF]'
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {b.status === 'confirmed' && (
                                <button
                                  onClick={() => updateBookingStatus(b.id, 'active')}
                                  className="px-2.5 py-1 bg-[#10B981] text-[#09090B] border border-[#09090B] rounded font-mono-code text-[11px] font-bold hover:bg-[#D2E823] transition-colors"
                                  title="Check In & Occupy Rig"
                                >
                                  CHECK IN
                                </button>
                              )}
                              {b.status === 'active' && (
                                <button
                                  onClick={() => updateBookingStatus(b.id, 'completed')}
                                  className="px-2.5 py-1 bg-[#09090B] text-[#D2E823] border border-[#09090B] rounded font-mono-code text-[11px] font-bold hover:bg-[#D2E823] hover:text-[#09090B] transition-colors"
                                  title="Session Finished"
                                >
                                  COMPLETE
                                </button>
                              )}
                              {b.status !== 'cancelled' && b.status !== 'completed' && (
                                <button
                                  onClick={() => cancelBooking(b.id)}
                                  className="px-2 py-1 bg-[#EF4444] text-[#FFFFFF] border border-[#09090B] rounded font-mono-code text-[11px] font-bold hover:bg-[#DC2626] transition-colors"
                                  title="Cancel Booking"
                                >
                                  CANCEL
                                </button>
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

        {/* TAB 2: STATIONS & RIGS */}
        {activeTab === 'stations' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-dela text-2xl uppercase text-[#09090B]">
                  BATTLE RIG FLEET ({stations.length})
                </h3>
                <p className="font-space text-xs text-[#09090B]/70 font-bold">
                  Toggle live rig occupancy, change hourly rates, or register new gaming hardware.
                </p>
              </div>
              <button
                onClick={() => setIsAddingStation(!isAddingStation)}
                className="btn-brutal text-xs py-2.5 px-4 rounded-[10px] shadow-brutal-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>+ ADD NEW RIG</span>
              </button>
            </div>

            {/* Add Station Form */}
            {isAddingStation && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-6 shadow-brutal">
                <h4 className="font-dela text-base uppercase text-[#09090B] mb-4 pb-2 border-b-2 border-[#09090B]">
                  NEW STATION CONFIGURATION
                </h4>
                <form onSubmit={handleCreateStation} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      STATION NAME
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. TITAN-03: RTX 4090 PRO"
                      value={newStationName}
                      onChange={(e) => setNewStationName(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      CATEGORY
                    </label>
                    <select
                      value={newStationCategory}
                      onChange={(e) => setNewStationCategory(e.target.value as StationCategory)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase"
                    >
                      <option value="god-pc">GOD TIER PC (RTX 4090)</option>
                      <option value="pro-pc">PRO RANKED PC</option>
                      <option value="ps5">PS5 PRO 4K LOUNGE</option>
                      <option value="sim-racing">SIM RACING COCKPIT</option>
                      <option value="vr">VR BOOTH</option>
                      <option value="vip-lounge">VIP 5-MAN SUITE</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      HOURLY RATE (₹)
                    </label>
                    <input
                      type="number"
                      required
                      value={newStationRate}
                      onChange={(e) => setNewStationRate(Number(e.target.value))}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      GPU SPEC
                    </label>
                    <input
                      type="text"
                      value={newStationGpu}
                      onChange={(e) => setNewStationGpu(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      DISPLAY SPEC
                    </label>
                    <input
                      type="text"
                      value={newStationDisplay}
                      onChange={(e) => setNewStationDisplay(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      IMAGE URL
                    </label>
                    <input
                      type="text"
                      value={newStationImage}
                      onChange={(e) => setNewStationImage(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code"
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingStation(false)}
                      className="px-4 py-2 border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      className="btn-brutal-acid text-xs py-2 px-6 rounded-[8px]"
                    >
                      SAVE NEW RIG
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Stations Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stations.map((s) => (
                <div
                  key={s.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-5 shadow-brutal flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono-code text-[11px] font-bold text-[#09090B]/60 uppercase">
                        {s.category}
                      </span>
                      <span className="font-dela text-sm text-[#09090B]">
                        ₹{s.hourlyRate} / HR
                      </span>
                    </div>
                    <h4 className="font-dela text-lg uppercase tracking-tight text-[#09090B] mb-2 truncate">
                      {s.name}
                    </h4>

                    {/* Quick Status Toggle */}
                    <div className="flex items-center gap-2 my-3">
                      <span className="font-mono-code text-xs font-bold text-[#09090B]/70">STATUS:</span>
                      <select
                        value={s.status}
                        onChange={(e) =>
                          updateStation(s.id, {
                            status: e.target.value as GamingStation['status'],
                            currentGamer: e.target.value === 'occupied' ? 'WALK-IN' : undefined,
                          })
                        }
                        className={`text-xs font-mono-code font-bold px-2 py-1 rounded border border-[#09090B] ${
                          s.status === 'available'
                            ? 'bg-[#10B981] text-[#09090B]'
                            : s.status === 'occupied'
                            ? 'bg-[#F59E0B] text-[#09090B]'
                            : 'bg-[#EF4444] text-[#FFFFFF]'
                        }`}
                      >
                        <option value="available">AVAILABLE</option>
                        <option value="occupied">OCCUPIED</option>
                        <option value="maintenance">MAINTENANCE</option>
                      </select>
                    </div>

                    <div className="bg-[#F8F4E8] p-3 rounded-[8px] border border-[#09090B]/30 font-mono-code text-[11px] space-y-1 mb-4">
                      <div><span className="font-bold">GPU:</span> {s.specs.gpu}</div>
                      <div><span className="font-bold">DISP:</span> {s.specs.display}</div>
                      <div><span className="font-bold">GEAR:</span> {s.specs.peripherals}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t-2 border-[#09090B]/10">
                    <span className="font-mono-code text-xs text-[#09090B]/60">ID: {s.id}</span>
                    <button
                      onClick={() => {
                        if (confirm(`Delete station ${s.name}?`)) deleteStation(s.id);
                      }}
                      className="p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 rounded border border-[#EF4444]"
                      title="Delete Station"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: GAMES CATALOG */}
        {activeTab === 'games' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-dela text-2xl uppercase text-[#09090B]">
                  GAMES CATALOG MANAGER ({games.length})
                </h3>
                <p className="font-space text-xs text-[#09090B]/70 font-bold">
                  Add new game drops, configure FPS performance targets, and toggle trending tags.
                </p>
              </div>
              <button
                onClick={() => setIsAddingGame(!isAddingGame)}
                className="btn-brutal text-xs py-2.5 px-4 rounded-[10px] shadow-brutal-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>+ ADD NEW GAME</span>
              </button>
            </div>

            {/* Add Game Form */}
            {isAddingGame && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-6 shadow-brutal">
                <h4 className="font-dela text-base uppercase text-[#09090B] mb-4 pb-2 border-b-2 border-[#09090B]">
                  NEW GAME TITLE SUBMISSION
                </h4>
                <form onSubmit={handleCreateGame} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      GAME TITLE
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. DOOM: THE DARK AGES"
                      value={newGameTitle}
                      onChange={(e) => setNewGameTitle(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      GENRE CATEGORY
                    </label>
                    <select
                      value={newGameCategory}
                      onChange={(e) => setNewGameCategory(e.target.value as GameCategory)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase"
                    >
                      <option value="fps">TACTICAL FPS</option>
                      <option value="racing">SIM RACING</option>
                      <option value="fighting">FIGHTING BRAWLER</option>
                      <option value="battle-royale">BATTLE ROYALE</option>
                      <option value="rpg-aaa">AAA &amp; STORY</option>
                      <option value="sports">SPORTS &amp; CO-OP</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      FPS TARGET
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 360 FPS LOCKED"
                      value={newGameFps}
                      onChange={(e) => setNewGameFps(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      RATING
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 9.8"
                      value={newGameRating}
                      onChange={(e) => setNewGameRating(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      COVER ART URL
                    </label>
                    <input
                      type="text"
                      value={newGameCover}
                      onChange={(e) => setNewGameCover(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <label className="flex items-center gap-2 cursor-pointer font-mono-code text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={newGameTrending}
                        onChange={(e) => setNewGameTrending(e.target.checked)}
                        className="w-4 h-4 accent-[#09090B]"
                      />
                      <span>MARK AS HOT / TRENDING</span>
                    </label>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      DESCRIPTION
                    </label>
                    <input
                      type="text"
                      placeholder="Short synopsis, tournament mode specs, etc."
                      value={newGameDesc}
                      onChange={(e) => setNewGameDesc(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code"
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingGame(false)}
                      className="px-4 py-2 border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      className="btn-brutal-acid text-xs py-2 px-6 rounded-[8px]"
                    >
                      PUBLISH GAME TO VAULT
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Games Grid in Admin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {games.map((game) => (
                <div
                  key={game.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] overflow-hidden shadow-brutal flex flex-col justify-between"
                >
                  <div className="relative h-40 w-full bg-[#09090B]">
                    <img
                      src={game.cover}
                      alt={game.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-[#D2E823] text-[#09090B] border border-[#09090B] px-1.5 py-0.5 rounded font-mono-code text-[11px] font-bold">
                      ★ {game.rating}
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <h4 className="font-dela text-base uppercase text-[#09090B] truncate">
                          {game.title}
                        </h4>
                      </div>
                      <div className="font-mono-code text-[11px] text-[#09090B]/70 mb-2 font-bold">
                        {game.category.toUpperCase()} • {game.fpsTarget}
                      </div>
                      <p className="font-space text-xs text-[#09090B]/80 line-clamp-2 mb-4">
                        {game.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t-2 border-[#09090B]/10 flex items-center justify-between">
                      <button
                        onClick={() => updateGame(game.id, { isTrending: !game.isTrending })}
                        className={`px-2 py-1 rounded border border-[#09090B] font-mono-code text-[10px] font-bold ${
                          game.isTrending ? 'bg-[#FF3366] text-[#FFFFFF]' : 'bg-[#F8F4E8] text-[#09090B]'
                        }`}
                      >
                        {game.isTrending ? '★ TRENDING' : '+ SET TRENDING'}
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete game ${game.title}?`)) deleteGame(game.id);
                        }}
                        className="p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 rounded border border-[#EF4444]"
                        title="Delete Game"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CAFE FUEL & FOOD MENU */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-dela text-2xl uppercase text-[#09090B]">
                  CAFE FUEL &amp; SNACKS MENU ({foodMenu.length})
                </h3>
                <p className="font-space text-xs text-[#09090B]/70 font-bold">
                  Manage energy cans, snacks, burgers, and stock availability.
                </p>
              </div>
              <button
                onClick={() => setIsAddingFood(!isAddingFood)}
                className="btn-brutal text-xs py-2.5 px-4 rounded-[10px] shadow-brutal-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>+ ADD MENU ITEM</span>
              </button>
            </div>

            {/* Add Food Form */}
            {isAddingFood && (
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-6 shadow-brutal">
                <h4 className="font-dela text-base uppercase text-[#09090B] mb-4 pb-2 border-b-2 border-[#09090B]">
                  NEW CAFE ITEM
                </h4>
                <form onSubmit={handleCreateFood} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      ITEM NAME
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Monster Ultra White"
                      value={newFoodName}
                      onChange={(e) => setNewFoodName(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      CATEGORY
                    </label>
                    <select
                      value={newFoodCategory}
                      onChange={(e) => setNewFoodCategory(e.target.value as typeof newFoodCategory)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold uppercase"
                    >
                      <option value="drinks">DRINKS &amp; COLD BREW</option>
                      <option value="burgers">SMASH BURGERS</option>
                      <option value="bites">CRUNCHY NACHOS &amp; FRIES</option>
                      <option value="combos">GAMER COMBOS</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      PRICE (₹)
                    </label>
                    <input
                      type="number"
                      required
                      value={newFoodPrice}
                      onChange={(e) => setNewFoodPrice(Number(e.target.value))}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-1">
                      BADGE TAG
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ZERO SUGAR"
                      value={newFoodTag}
                      onChange={(e) => setNewFoodTag(e.target.value)}
                      className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2 text-xs font-mono-code uppercase font-bold"
                    />
                  </div>
                  <div className="sm:col-span-4 flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingFood(false)}
                      className="px-4 py-2 border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      className="btn-brutal-acid text-xs py-2 px-6 rounded-[8px]"
                    >
                      SAVE TO CAFE MENU
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Food Menu Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {foodMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-5 shadow-brutal flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 bg-[#D2E823] text-[#09090B] border border-[#09090B] rounded font-mono-code text-[10px] font-bold uppercase">
                        {item.tag}
                      </span>
                      <span className="font-dela text-lg text-[#09090B]">
                        ₹{item.price}
                      </span>
                    </div>
                    <h4 className="font-dela text-lg uppercase tracking-tight text-[#09090B] mb-1">
                      {item.name}
                    </h4>
                    <p className="font-space text-xs text-[#09090B]/70 font-medium mb-4">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t-2 border-[#09090B]/10 flex items-center justify-between">
                    <button
                      onClick={() => updateFoodItem(item.id, { isSoldOut: !item.isSoldOut })}
                      className={`px-2 py-1 rounded border border-[#09090B] font-mono-code text-[10px] font-bold ${
                        item.isSoldOut ? 'bg-[#EF4444] text-[#FFFFFF]' : 'bg-[#10B981] text-[#09090B]'
                      }`}
                    >
                      {item.isSoldOut ? 'SOLD OUT' : 'IN STOCK'}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete ${item.name}?`)) deleteFoodItem(item.id);
                      }}
                      className="p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 rounded border border-[#EF4444]"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: LIVE TICKER / ANNOUNCER */}
        {activeTab === 'announcer' && (
          <div className="max-w-2xl bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-6 shadow-brutal space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] text-[#09090B] border border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
                <Megaphone className="w-3.5 h-3.5" />
                <span>BROADCAST TRANSMITTER</span>
              </div>
              <h3 className="font-dela text-2xl uppercase tracking-tight text-[#09090B]">
                UPDATE MARQUEE BANNER
              </h3>
              <p className="font-space text-xs text-[#09090B]/70 font-bold">
                The announcement text below scrolls continuously across the top of the entire user website in real time.
              </p>
            </div>

            <form onSubmit={handleSaveAnnouncement} className="space-y-4">
              <div>
                <label className="font-mono-code text-xs font-bold text-[#09090B] block mb-2 uppercase">
                  ACTIVE TICKER MESSAGE:
                </label>
                <textarea
                  rows={3}
                  value={draftAnnouncement}
                  onChange={(e) => setDraftAnnouncement(e.target.value)}
                  className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[10px] p-3 text-xs md:text-sm font-mono-code font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
                />
              </div>

              {announcementSaved && (
                <div className="p-3 bg-[#10B981] text-[#09090B] border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase flex items-center gap-2">
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>MARQUEE UPDATED &amp; TRANSMITTED LIVE!</span>
                </div>
              )}

              <button
                type="submit"
                className="btn-brutal-acid text-xs py-3 px-6 rounded-[10px] shadow-brutal flex items-center gap-2"
              >
                <Megaphone className="w-4 h-4" />
                <span>PUSH TO LIVE BANNER</span>
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
