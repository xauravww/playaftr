import type { Metadata } from 'next';
import './globals.css';
import { GamingCafeProvider } from '@/context/GamingCafeContext';
import CustomCursor from '@/components/CustomCursor';
import { cafePhotos } from '@/lib/media';
import {
  GOOGLE_MAPS_URL,
  PLACE_ADDRESS_FULL,
  PLACE_LATITUDE,
  PLACE_LONGITUDE,
  PLACE_NAME,
  SITE_URL,
} from '@/lib/place';
import { INSTAGRAM_URL, WHATSAPP_DISPLAY } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'PLAYAFTR : Gaming Cafe in Gurgaon, Open 10:30 AM to 11:30 PM',
  description:
    'Gaming cafe on the 1st floor of Sarah Tower, Sector 5, Gurgaon. Play GTA 6, EA Sports FC 26, Tekken 8 and 53 PS4 and PS5 games on our consoles. Open 10:30 AM to 11:30 PM every day.',
  keywords: [
    'Gaming cafe Gurgaon',
    'Game cafe Sector 5',
    'Gaming cafe open late Gurgaon',
    'LAN tournaments',
    'PG and console gaming',
    'PlayAftr Gurgaon',
  ],
};

const placeJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: PLACE_NAME,
  alternateName: 'PlayAftr',
  description:
    'Gaming cafe in Sector 5, Gurgaon with consoles, gaming PCs, a racing cockpit and food served at your seat',
  url: SITE_URL,
  telephone: WHATSAPP_DISPLAY.replace(/\s/g, ''),
  image: cafePhotos.slice(0, 3).map((photo) => new URL(photo.src, SITE_URL).toString()),
  address: {
    '@type': 'PostalAddress',
    streetAddress: PLACE_ADDRESS_FULL,
    addressLocality: 'Gurugram',
    addressRegion: 'Haryana',
    postalCode: '122001',
    addressCountry: 'IN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: PLACE_LATITUDE,
    longitude: PLACE_LONGITUDE,
  },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
    opens: '10:30',
    closes: '23:30',
  },
  sameAs: [GOOGLE_MAPS_URL, INSTAGRAM_URL],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(placeJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-[#F8F4E8] text-[#09090B] font-space selection:bg-[#D2E823] selection:text-[#09090B] overflow-x-hidden">
        {/* Global SVG Noise Overlay (3% opacity) */}
        <div className="fixed inset-0 pointer-events-none z-[9000] svg-noise-bg" aria-hidden="true" data-site-effect />

        {/* CRT scanline overlay for retro arcade feel */}
        <div className="crt-scanlines fixed inset-0 pointer-events-none z-[8990]" aria-hidden="true" data-site-effect />

        {/* Custom Mix-Blend-Difference Cursor (desktop fine pointer only) */}
        <CustomCursor />

        {/* Main Gaming Context State */}
        <GamingCafeProvider>
          {children}
        </GamingCafeProvider>
      </body>
    </html>
  );
}
