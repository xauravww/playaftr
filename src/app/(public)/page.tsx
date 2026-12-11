import HeroSection from '@/components/HeroSection';
import GamesSection from '@/components/GamesSection';
import LocationSection from '@/components/LocationSection';
import BookingModal from '@/components/BookingModal';
import BookingTicketModal from '@/components/BookingTicketModal';
import { SiteAnnouncement } from '@/components/SiteAnnouncement';
import { JsonLd } from '@/components/public/PublicUI';
import { StationHighlights } from '@/components/public/StationHighlights';
import { homeStructuredData, publicMetadata } from '@/lib/site-seo';

export const metadata = publicMetadata('/');

export default function Home() {
  return (
    <>
      <JsonLd data={homeStructuredData} />
      <HeroSection />
      <SiteAnnouncement />
      <StationHighlights />
      <GamesSection />
      <LocationSection />
      <BookingModal />
      <BookingTicketModal />
    </>
  );
}
