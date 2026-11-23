'use client';

import React from 'react';
import MarqueeBanner from '@/components/MarqueeBanner';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import BentoCategoryGrid from '@/components/BentoCategoryGrid';
import HorizontalDrops from '@/components/HorizontalDrops';
import StationsShowcase from '@/components/StationsShowcase';
import GamesLibrary from '@/components/GamesLibrary';
import TournamentsSection from '@/components/TournamentsSection';
import FoodMenuSection from '@/components/FoodMenuSection';
import PricingPasses from '@/components/PricingPasses';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import BookingTicketModal from '@/components/BookingTicketModal';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F8F4E8] text-[#09090B] flex flex-col justify-between selection:bg-[#D2E823] selection:text-[#09090B]">
      {/* 20s Continuous Linear Highlight Marquee */}
      <MarqueeBanner />

      {/* Sticky Neo-Brutalist Navigation Bar */}
      <Navbar />

      {/* 12-Column Hero Section with 8rem Glitch Headline and Overlapping Floating Card */}
      <HeroSection />

      {/* Bento Category Grid (2x2 Dark Card + 1x1 cards with radial dot patterns) */}
      <BentoCategoryGrid />

      {/* Horizontal Scrolling "NEW DROPS" with Arrow Navigation & 8px Hard Shadows */}
      <HorizontalDrops />

      {/* Comprehensive Stations Showcase & Live Hardware Directory */}
      <StationsShowcase />

      {/* 150+ Games Library with Category Filters & Search */}
      <GamesLibrary />

      {/* Esports Tournaments & LAN Scrims */}
      <TournamentsSection />

      {/* Cafe Munchies & Gaming Fuel Bar */}
      <FoodMenuSection />

      {/* Membership Passes & Hourly Rates Matrix */}
      <PricingPasses />

      {/* Inverted Full-Width Neo-Brutalist Footer */}
      <Footer />

      {/* Interactive Booking Engine Modal */}
      <BookingModal />

      {/* Digital Gamer Pass Ticket Modal */}
      <BookingTicketModal />
    </main>
  );
}
