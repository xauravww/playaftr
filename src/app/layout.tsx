import type { Metadata } from 'next';
import './globals.css';
import { GamingCafeProvider } from '@/context/GamingCafeContext';
import CustomCursor from '@/components/CustomCursor';

export const metadata: Metadata = {
  title: 'PLAYAFTR : Gaming Cafe in Gurgaon, Open 24/7',
  description:
    'Gaming cafe on the 1st floor of Sarah Tower, Sector 5, Gurgaon. Play GTA 6, EA Sports FC 26, Tekken 8 and 53 PS4 and PS5 games on our consoles. Open 24/7.',
  keywords: [
    'Gaming cafe Gurgaon',
    'Game cafe Sector 5',
    '24/7 gaming',
    'LAN tournaments',
    'PG and console gaming',
    'PlayAftr Gurgaon',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-[#F8F4E8] text-[#09090B] font-space selection:bg-[#D2E823] selection:text-[#09090B] overflow-x-hidden">
        {/* Global SVG Noise Overlay (3% opacity) */}
        <div className="fixed inset-0 pointer-events-none z-[9000] svg-noise-bg" aria-hidden="true" />

        {/* CRT scanline overlay for retro arcade feel */}
        <div className="crt-scanlines fixed inset-0 pointer-events-none z-[8990]" aria-hidden="true" />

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
