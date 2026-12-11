import { siteGuide } from '@/lib/site-seo';

export function GET() {
  return new Response(siteGuide(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
