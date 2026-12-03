import { notFound } from 'next/navigation';
import { OG_CONTENT_TYPE, OG_SIZE, renderPageCard } from '@/lib/og/card';
import { servicesEnabled, servicesPage } from '@/lib/services';

// The /construction card (lib/og/card.tsx). Like the page, it 404s with the services flag off.
export const alt = 'Services';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  const page = servicesPage();
  if (!servicesEnabled() || !page) notFound();
  return renderPageCard({
    path: `~/${page.slug}`,
    title: page.hero.title,
    summary: page.hero.pitch,
    chips: page.offers.items.map((o) => o.name),
  });
}
