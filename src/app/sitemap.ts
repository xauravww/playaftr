import type { MetadataRoute } from 'next';
import { publicPaths, siteUrl } from '@/lib/site-seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({ url: siteUrl(path) }));
}
