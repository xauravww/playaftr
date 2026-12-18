'use client';

import Image from 'next/image';
import { cafePhotos } from '@/lib/media';
import { useT } from '@/context/LangContext';

export default function PhotoGallery() {
  const t = useT();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full">
      {cafePhotos.map((photo) => (
        <div
          key={photo.src}
          className={`group relative overflow-hidden rounded-xl border border-(--ink-black)/20 bg-white ${photo.aspect} ${
            photo.wide ? 'col-span-2 sm:col-span-2' : ''
          }`}
        >
          <Image
            src={photo.src}
            alt={t(photo.alt)}
            fill
            sizes={photo.wide ? '(max-width: 639px) 100vw, (max-width: 1280px) 66vw, 800px' : '(max-width: 639px) 50vw, (max-width: 1280px) 33vw, 400px'}
            className="object-cover motion-safe:group-hover:scale-[1.03] motion-safe:transition-transform motion-safe:duration-300"
          />
        </div>
      ))}
    </div>
  );
}
