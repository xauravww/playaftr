import type { Metadata } from 'next';
import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import { ImpersonationBanner } from '@/components/ui/ImpersonationBanner';
import './globals.css';
import { GamingCafeProvider } from '@/context/GamingCafeContext';
import { LangProvider } from '@/context/LangContext';
import { SITE_URL } from '@/lib/place';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'PlayAftr',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen overflow-x-hidden font-space antialiased selection:bg-(--acid-lime) selection:text-(--ink-black)">
        <LangProvider>
          <ImpersonationBanner />
          <GamingCafeProvider>{children}</GamingCafeProvider>
        </LangProvider>
      </body>
    </html>
  );
}
