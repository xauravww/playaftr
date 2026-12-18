'use client';

import { GOOGLE_MAPS_EMBED_URL, PLACE_NAME } from '@/lib/place';
import { useT } from '@/context/LangContext';

type MapEmbedProps = {
  className?: string;
};

export default function MapEmbed({ className = '' }: MapEmbedProps) {
  const t = useT();

  return (
    <div
      className={`h-[280px] w-full overflow-hidden rounded-xl border border-(--ink-black)/20 bg-white sm:h-[360px] ${className}`}
    >
      <iframe
        src={GOOGLE_MAPS_EMBED_URL}
        title={t(`Map showing ${PLACE_NAME} in Sector 5, Gurgaon`)}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className="w-full h-full border-0"
        allowFullScreen
      />
    </div>
  );
}
