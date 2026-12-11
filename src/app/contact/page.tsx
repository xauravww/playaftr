import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Clock, ArrowRight, ArrowUpRight, Gamepad2, Users, MessageCircle, AtSign } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageHeader from '@/components/PageHeader';
import MapEmbed from '@/components/MapEmbed';
import { GOOGLE_MAPS_URL, OPENING_HOURS } from '@/lib/place';
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
} from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Contact and directions | PLAYAFTR Gurgaon',
  description:
    'Find PlayAftr on the 1st floor of Sarah Tower, near Mata Chintpurni Mandir, Sector 5, Gurgaon 122001. Open 10:30 AM to 11:30 PM every day. Book a station online or walk in.',
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#F8F4E8] text-[#09090B] flex flex-col justify-between selection:bg-[#D2E823] selection:text-[#09090B]">
      <Navbar />

      <div>
        <PageHeader
          eyebrow="Contact"
          title="Find us in Sector 5"
          intro="Walk in during open hours or book a station before you come. The cafe is open 10:30 AM to 11:30 PM, every day."
        />

        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10 border-b-2 border-[#09090B]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Address and hours */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-[8px] bg-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60 block mb-1">
                      Address
                    </span>
                    <p className="font-space text-sm sm:text-base font-bold leading-relaxed">
                      1st Floor, Sarah Tower, near Mata Chintpurni Mandir, Sector 5, Gurgaon 122001
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-[8px] bg-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60 block mb-1">
                      Opening hours
                    </span>
                    <p className="font-space text-sm sm:text-base font-bold">
                      Open {OPENING_HOURS}, every day
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-[8px] bg-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60 block mb-1">
                      Group bookings
                    </span>
                    <p className="font-space text-sm text-[#09090B]/80 leading-relaxed">
                      Five or more players can take the private room with five PCs and a 75-inch
                      TV. Book it online and the desk will confirm the setup.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 shadow-brutal-xs">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-[8px] bg-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/60 block mb-2">
                      Message us
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="border-2 border-[#09090B] rounded-[8px] px-3 py-2 bg-[#D2E823] flex items-center gap-2 min-h-[44px] hover:bg-[#F8F4E8] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span className="font-mono-code text-[11px] font-bold truncate">
                          {WHATSAPP_DISPLAY}
                        </span>
                      </a>
                      <a
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="border-2 border-[#09090B] rounded-[8px] px-3 py-2 bg-[#D2E823] flex items-center gap-2 min-h-[44px] hover:bg-[#F8F4E8] transition-colors"
                      >
                        <AtSign className="w-4 h-4 shrink-0" />
                        <span className="font-mono-code text-[11px] font-bold truncate">
                          {INSTAGRAM_HANDLE}
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="lg:col-span-5 w-full">
              <div className="bg-[#D2E823] border-2 border-[#09090B] rounded-[14px] p-5 shadow-brutal">
                <h2 className="font-dela text-lg sm:text-xl uppercase mb-2">Before you come</h2>
                <p className="font-space text-sm text-[#09090B]/85 mb-4">
                  Book a station to skip the wait, or walk in and take whatever is free. Bring
                  nothing, the controllers and discs are here.
                </p>
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/#stations"
                    className="btn-brutal w-full text-xs py-3 rounded-[8px] min-h-[44px]"
                  >
                    <Gamepad2 className="w-4 h-4" />
                    Book a slot
                  </Link>
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-brutal-outline w-full text-xs py-3 rounded-[8px] min-h-[44px]"
                  >
                    Get directions
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <Link
                    href="/games"
                    className="w-full border-2 border-[#09090B] rounded-[8px] px-4 py-3 font-mono-code text-xs font-bold uppercase flex items-center justify-center gap-2 min-h-[44px] bg-[#F8F4E8] hover:bg-[#FFFFFF] transition-colors"
                  >
                    Browse the games
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Landmark */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-10">
          <div className="bg-[#09090B] text-[#F8F4E8] border-2 border-[#09090B] rounded-[14px] p-5 sm:p-6 shadow-brutal grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-8 flex items-start gap-3">
              <span className="w-10 h-10 rounded-[8px] bg-[#D2E823] text-[#09090B] border-2 border-[#D2E823] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </span>
              <div>
                <span className="font-mono-code text-[11px] font-bold uppercase text-[#D2E823] block mb-1">
                  Landmark
                </span>
                <h2 className="font-dela text-lg sm:text-xl uppercase mb-1.5">
                  Sarah Tower, Sector 5
                </h2>
                <p className="font-space text-sm text-[#F8F4E8]/80 max-w-lg">
                  The cafe is on the first floor of Sarah Tower, near Mata Chintpurni Mandir. Use
                  the map button for turn by turn directions.
                </p>
              </div>
            </div>
            <div className="md:col-span-4 flex md:justify-end">
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-brutal-acid text-xs py-2.5 px-4 rounded-[8px] min-h-[44px] w-full md:w-auto"
              >
                Open in Google Maps
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="mt-4">
            <MapEmbed />
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
