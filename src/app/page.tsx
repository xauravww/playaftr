'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import StationsSection from '@/components/StationsSection';
import GamesSection from '@/components/GamesSection';
import FoodSection from '@/components/FoodSection';
import LocationSection from '@/components/LocationSection';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import BookingTicketModal from '@/components/BookingTicketModal';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F8F4E8] text-[#09090B] flex flex-col justify-between selection:bg-[#D2E823] selection:text-[#09090B]">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <HeroSection />

      {/* Stations and Prices */}
      <StationsSection />

      {/* Games Catalog */}
      <GamesSection />

      {/* Cafe Menu */}
      <FoodSection />

      {/* Location and Hours */}
      <LocationSection />

      {/* Clean Footer */}
      <Footer />

      {/* Interactive Booking Modal */}
      <BookingModal />

      {/* Digital Pass Ticket Modal */}
      <BookingTicketModal />
    </main>
  );
}
