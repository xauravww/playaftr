import Image from 'next/image';
import { cafePhotos } from '@/lib/media';

export default function PhotoGallery() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full">
      {cafePhotos.map((photo) => (
        <div
          key={photo.src}
          className={`group relative overflow-hidden bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] shadow-brutal-xs ${photo.aspect} ${
            photo.wide ? 'col-span-2 sm:col-span-2' : ''
          }`}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 33vw"
            className="object-cover motion-safe:group-hover:scale-[1.03] motion-safe:transition-transform motion-safe:duration-300"
          />
        </div>
      ))}
    </div>
  );
}
