import type { Metadata } from 'next';
import './globals.css';
import { GamingCafeProvider } from '@/context/GamingCafeContext';
import CustomCursor from '@/components/CustomCursor';

export const metadata: Metadata = {
  title: 'PLAYAFTR // High-Octane Gaming Cafe & LAN Sanctuary',
  description:
    'Experience the highest FPS in the city. RTX 4090 watercooled rigs, Fanatec Direct Drive racing cockpits, PS5 Pro lounges, and tournament-grade esports infrastructure.',
  keywords: [
    'Gaming cafe',
    'Esports lounge',
    'RTX 4090 gaming',
    'PS5 gaming cafe',
    'Sim racing cockpit Delhi',
    'LAN tournaments',
    'PlayAftr gaming',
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
      <body className="antialiased min-h-screen bg-[#F8F4E8] text-[#09090B] font-space selection:bg-[#D2E823] selection:text-[#09090B]">
        {/* Global SVG Noise Overlay (3.5% opacity) */}
        <div className="fixed inset-0 pointer-events-none z-[9000] svg-noise-bg" aria-hidden="true" />

        {/* Custom Mix-Blend-Difference Cursor */}
        <CustomCursor />

        {/* Main Gaming Context State */}
        <GamingCafeProvider>
          {children}
        </GamingCafeProvider>
      </body>
    </html>
  );
}
