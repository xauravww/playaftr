/**
 * Photographs saved from the cafe's Google Business listing.
 * Source: https://maps.app.goo.gl/MGQjvBVqqHQBrpJJA?g_st=ac
 * Files live in public/media so they are served as local assets.
 */

export type CafePhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  aspect: string;
  wide?: boolean;
};

export const cafePhotos: CafePhoto[] = [
  {
    src: '/media/aftr-console-lounge.jpg',
    alt: 'Black bean bags and three wall mounted TVs in the console area',
    width: 1440,
    height: 1080,
    aspect: 'aspect-[4/3]',
    wide: true,
  },
  {
    src: '/media/aftr-gaming-pc.jpg',
    alt: 'Gaming PC with pink lighting beside a monitor and headphones',
    width: 1080,
    height: 1440,
    aspect: 'aspect-[3/4]',
  },
  {
    src: '/media/aftr-racing-forza.jpg',
    alt: 'Player using a racing wheel with Forza Horizon 5 on the screen',
    width: 900,
    height: 1600,
    aspect: 'aspect-[3/4]',
  },
  {
    src: '/media/aftr-racing-dashboard.jpg',
    alt: 'Racing wheel and dashboard with Need for Speed on the screen',
    width: 900,
    height: 1600,
    aspect: 'aspect-[3/4]',
  },
  {
    src: '/media/aftr-social-area.jpg',
    alt: 'Players on bean bags in the shared gaming room',
    width: 900,
    height: 1600,
    aspect: 'aspect-[3/4]',
  },
];
