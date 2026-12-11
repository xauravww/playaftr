'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Gamepad2,
  Monitor,
  Gauge,
  Glasses,
  Users,
  Clock,
  Utensils,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageHeader from '@/components/PageHeader';
import PhotoGallery from '@/components/PhotoGallery';
import MapEmbed from '@/components/MapEmbed';
import { GOOGLE_MAPS_URL, OPENING_HOURS, PLACE_ADDRESS } from '@/lib/place';
import { useGamingCafe } from '@/context/GamingCafeContext';

const setupCards = [
  {
    icon: Gamepad2,
    title: 'PS5 pods',
    body: 'A 65-inch 4K OLED, two DualSense controllers and a sofa. Play the full PS4 and PS5 shelf.',
  },
  {
    icon: Monitor,
    title: 'Gaming PCs',
    body: 'RTX 4090 and RTX 4070 Ti rigs with 280Hz and 360Hz screens, mechanical keyboards and gaming mice.',
  },
  {
    icon: Gauge,
    title: 'Racing cockpit',
    body: 'Fanatec direct drive wheel, load cell pedals and three curved 240Hz screens.',
  },
  {
    icon: Glasses,
    title: 'VR booth',
    body: 'Meta Quest 3 in a padded 5x5 metre room with space to move.',
  },
  {
    icon: Users,
    title: 'Private room',
    body: 'Five PCs, a 75-inch TV for replays, a soundproof door and a snack fridge.',
  },
];

export default function AboutPage() {
  const { games, stations } = useGamingCafe();
  const privateRooms = stations.filter((station) => station.category === 'vip-lounge').length;

  return (
    <main className="min-h-screen bg-[#F8F4E8] text-[#09090B] flex flex-col justify-between selection:bg-[#D2E823] selection:text-[#09090B]">
      <Navbar />

      <div>
        <PageHeader
          eyebrow="About"
          title="A gaming cafe in Sector 5, Gurgaon"
          intro="Consoles, PCs, a racing cockpit and a shelf of PS4 and PS5 discs. Open 10:30 AM to 11:30 PM, every day."
        />

        {/* The room */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10 border-b-2 border-[#09090B]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tight mb-3">
                The room
              </h2>
              <p className="font-space text-sm sm:text-base text-[#09090B]/80 mb-3">
                PlayAftr is on the first floor of Sarah Tower, near Mata Chintpurni Mandir in
                Sector 5. You do not need to bring a console, a controller or a disc.
              </p>
              <p className="font-space text-sm sm:text-base text-[#09090B]/80">
                Pick a station, book a slot online or walk in, and the desk sets you up. Food and
                cold drinks are served at your seat.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 w-full">
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <Gamepad2 className="w-5 h-5 mb-2" />
                <span className="font-dela text-2xl block">{games.length}</span>
                <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60">
                  Games on disc
                </span>
              </div>
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <Monitor className="w-5 h-5 mb-2" />
                <span className="font-dela text-2xl block">{stations.length}</span>
                <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60">
                  Stations
                </span>
              </div>
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <Clock className="w-5 h-5 mb-2" />
                <span className="font-dela text-2xl block">13 hrs</span>
                <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60">
                  Open daily
                </span>
              </div>
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <Users className="w-5 h-5 mb-2" />
                <span className="font-dela text-2xl block">{privateRooms || 1}</span>
                <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60">
                  Private room
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Photos from the Google Business listing */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10 border-b-2 border-[#09090B]">
          <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tight mb-1">
            Inside the cafe
          </h2>
          <p className="font-space text-sm text-[#09090B]/80 mb-5">
            The console area, the PC rigs, the racing cockpit and the shared room
          </p>
          <PhotoGallery />
        </section>

        {/* Setup */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10 border-b-2 border-[#09090B]">
          <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tight mb-1">
            The setup
          </h2>
          <p className="font-space text-sm text-[#09090B]/80 mb-5">
            Five ways to play, from a sofa and a controller to a full racing cockpit.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {setupCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs"
                >
                  <span className="w-9 h-9 rounded-[8px] bg-[#D2E823] border-2 border-[#09090B] flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="font-dela text-sm uppercase mb-1.5">{card.title}</h3>
                  <p className="font-space text-xs text-[#09090B]/75 leading-relaxed">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Shelf and food */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10 border-b-2 border-[#09090B]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#D2E823] border-2 border-[#09090B] rounded-[14px] p-5 shadow-brutal">
              <Gamepad2 className="w-6 h-6 mb-3" />
              <h2 className="font-dela text-lg sm:text-xl uppercase mb-2">The shelf</h2>
              <p className="font-space text-sm text-[#09090B]/85 mb-4">
                {games.length} PS4 and PS5 titles, including GTA 6, EA Sports FC 26, Tekken 8,
                Gran Turismo 7 and Red Dead Redemption 2. Shared discs are tagged for both
                consoles.
              </p>
              <Link
                href="/games"
                className="btn-brutal text-xs py-2.5 px-4 rounded-[8px] min-h-[44px]"
              >
                Browse the games
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-5 shadow-brutal">
              <Utensils className="w-6 h-6 mb-3" />
              <h2 className="font-dela text-lg sm:text-xl uppercase mb-2">Food and drinks</h2>
              <p className="font-space text-sm text-[#09090B]/80 mb-4">
                Smash burgers, loaded nachos, crispy fries, chicken tenders, thick shakes and cold
                energy drinks. Add food to your booking and it comes to your station.
              </p>
              <Link
                href="/#stations"
                className="btn-brutal-outline text-xs py-2.5 px-4 rounded-[8px] min-h-[44px]"
              >
                Book a slot
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Address and map */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10">
          <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tight mb-5">
            Find the cafe
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            <div className="bg-[#09090B] text-[#F8F4E8] border-2 border-[#09090B] rounded-[14px] p-5 sm:p-6 shadow-brutal flex flex-col justify-between gap-5">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 shrink-0 mt-0.5 text-[#D2E823]" />
                <div>
                  <p className="font-dela text-base uppercase mb-1">Sarah Tower, Sector 5</p>
                  <p className="font-mono-code text-[11px] sm:text-xs font-bold text-[#F8F4E8]/80 leading-relaxed">
                    {PLACE_ADDRESS}
                  </p>
                  <p className="font-mono-code text-[11px] sm:text-xs font-bold text-[#D2E823] mt-2">
                    Open {OPENING_HOURS}, every day
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-brutal-acid text-xs py-2.5 px-4 rounded-[8px] min-h-[44px]"
                >
                  View on Google Maps
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link
                  href="/contact"
                  className="btn-brutal-outline text-xs py-2.5 px-4 rounded-[8px] min-h-[44px]"
                >
                  Contact the desk
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <MapEmbed />
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
