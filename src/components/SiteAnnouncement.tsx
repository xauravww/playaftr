'use client';

import { Megaphone } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';

export function SiteAnnouncement() {
  const text = useGamingCafe().announcementText.trim();
  if (!text) return null;

  return (
    <aside aria-label="Café announcement" className="bg-(--ink-black) text-(--bg-paper)">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-semibold md:px-8">
        <Megaphone size={16} aria-hidden="true" className="shrink-0 text-(--acid-lime)" />
        <p className="min-w-0 wrap-anywhere">{text}</p>
      </div>
    </aside>
  );
}
