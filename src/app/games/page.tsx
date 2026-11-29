import React from 'react';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import GamesSection from '@/components/GamesSection';

export const metadata: Metadata = {
  title: 'PS4 and PS5 games | PLAYAFTR Gurgaon',
  description:
    'Browse every PS4 and PS5 disc on the PlayAftr shelf. Filter by genre and console, then book a station in Sector 5, Gurgaon.',
};

export default function GamesPage() {
  return (
    <main className="min-h-screen bg-[#F8F4E8] text-[#09090B] flex flex-col justify-between selection:bg-[#D2E823] selection:text-[#09090B]">
      <Navbar />
      <div>
        <GamesSection standalone />
      </div>
      <Footer />
    </main>
  );
}
