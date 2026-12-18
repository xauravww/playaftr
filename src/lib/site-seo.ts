import type { Metadata } from 'next';
import { cafePhotos } from '@/lib/media';
import { GOOGLE_MAPS_URL, OPENING_HOURS, PLACE_ADDRESS, PLACE_LATITUDE, PLACE_LONGITUDE, PLACE_NAME, PLACE_STREET_ADDRESS, SITE_URL } from '@/lib/place';
import { INSTAGRAM_URL, WHATSAPP_DISPLAY } from '@/lib/contact';

export const publicPages = {
  '/': { label: 'Home', title: 'Gaming Café in Gurgaon | PlayAftr', description: `Book gaming PCs, PS5 pods, and racing simulators at PlayAftr in Sector 5, Gurgaon. Open ${OPENING_HOURS} daily.` },
  '/games': { label: 'Games', title: 'PS4 and PS5 Games | PlayAftr Gurgaon', description: 'Browse the PlayAftr disc library in Sector 5, Gurgaon. Filter PS4 and PS5 games by console and genre, then book a gaming slot.' },
  '/about': { label: 'About', title: 'About Our Gaming Café | PlayAftr Gurgaon', description: `See inside PlayAftr in Sector 5, Gurgaon, and explore our gaming PCs, PS5 pods, racing cockpit, VR booth, and private room. Open ${OPENING_HOURS} daily.` },
  '/contact': { label: 'Contact', title: 'Contact, Hours and Directions | PlayAftr Gurgaon', description: `Find PlayAftr at Sarah Tower, Sector 5, Gurgaon. Get directions, check our ${OPENING_HOURS} opening hours, or reach the desk on WhatsApp.` },
  '/community': { label: 'Community', title: 'Community, Reviews and Tournaments | PlayAftr Gurgaon', description: 'See PlayAftr leaderboards, upcoming tournaments, and customer reviews from players in Sector 5, Gurgaon.' },
  '/book': { label: 'Book a slot', title: 'Book a Gaming Slot in Gurgaon | PlayAftr', description: 'Reserve a gaming PC, PS5 pod, or racing simulator at PlayAftr in Sector 5, Gurgaon. Choose a station and time online and pay at the café.' },
  '/privacy': { label: 'Privacy policy', title: 'Privacy Policy | PlayAftr', description: 'Learn how PlayAftr uses account and booking information, sign-in cookies, and email, and how to contact us about your data.' },
  '/terms': { label: 'Terms', title: 'Terms of Use | PlayAftr', description: 'Read the terms for PlayAftr accounts, online reservations, check-in, and use of gaming stations at the café.' },
} as const;

export type PublicPath = keyof typeof publicPages;
export const publicPaths = Object.keys(publicPages) as PublicPath[];
export const siteUrl = (path = '/') => new URL(path, SITE_URL).href;

export function publicMetadata(path: PublicPath): Metadata {
  const { title, description } = publicPages[path];
  const photo = cafePhotos[0];
  const image = { url: siteUrl(photo.src), alt: photo.alt, width: photo.width, height: photo.height };
  return {
    title,
    description,
    alternates: { canonical: siteUrl(path) },
    openGraph: { title, description, siteName: 'PlayAftr', type: 'website', locale: 'en_IN', url: siteUrl(path), images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export const homeStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite', '@id': siteUrl('/#website'), url: siteUrl(), name: 'PlayAftr', alternateName: PLACE_NAME, inLanguage: 'en-IN',
      publisher: { '@id': siteUrl('/#cafe') },
    },
    {
      '@type': 'EntertainmentBusiness', '@id': siteUrl('/#cafe'), name: PLACE_NAME, alternateName: 'PlayAftr',
      url: siteUrl(), description: publicPages['/'].description, telephone: WHATSAPP_DISPLAY.replace(/\s/g, ''),
      image: cafePhotos.slice(0, 3).map(({ src }) => siteUrl(src)),
      address: { '@type': 'PostalAddress', streetAddress: PLACE_STREET_ADDRESS, addressLocality: 'Gurugram', addressRegion: 'Haryana', postalCode: '122001', addressCountry: 'IN' },
      geo: { '@type': 'GeoCoordinates', latitude: PLACE_LATITUDE, longitude: PLACE_LONGITUDE },
      hasMap: GOOGLE_MAPS_URL,
      sameAs: [INSTAGRAM_URL, GOOGLE_MAPS_URL],
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '10:30', closes: '23:30',
      },
    },
  ],
};

export function breadcrumbs(path: Exclude<PublicPath, '/'>) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl() },
      { '@type': 'ListItem', position: 2, name: publicPages[path].label, item: siteUrl(path) },
    ],
  };
}

export function siteGuide() {
  const link = (path: PublicPath) => `- [${publicPages[path].label}](${siteUrl(path)}): ${publicPages[path].description}`;
  return [
    '# PlayAftr',
    '',
    `> ${publicPages['/'].description}`,
    '',
    `PlayAftr is listed as ${PLACE_NAME}. Address: ${PLACE_ADDRESS}. Contact the desk on WhatsApp at ${WHATSAPP_DISPLAY}.`,
    '',
    '## Visit or play',
    '',
    ...(['/', '/book', '/games', '/community', '/about', '/contact'] as const).map(link),
    '',
    '## Optional',
    '',
    link('/privacy'),
    link('/terms'),
    '',
  ].join('\n');
}
