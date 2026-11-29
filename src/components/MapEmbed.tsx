import { GOOGLE_MAPS_EMBED_URL, PLACE_NAME } from '@/lib/place';

type MapEmbedProps = {
  className?: string;
};

export default function MapEmbed({ className = '' }: MapEmbedProps) {
  return (
    <div
      className={`w-full h-[280px] sm:h-[360px] bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] shadow-brutal-xs overflow-hidden ${className}`}
    >
      <iframe
        src={GOOGLE_MAPS_EMBED_URL}
        title={`Map showing ${PLACE_NAME} in Sector 5, Gurgaon`}
        loading="eager"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-full border-0"
        allowFullScreen
      />
    </div>
  );
}
