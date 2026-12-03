import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { servicesSchema } from '@/lib/services-schema';

// The services page's content file (content/services/construction.mdx) against its schema.
const file = matter(readFileSync(join(__dirname, '..', '..', 'content', 'services', 'construction.mdx'), 'utf8'));
const page = servicesSchema.parse(file.data);

describe('services content', () => {
  it('parses the construction page', () => {
    expect(page.slug).toBe('construction');
    expect(page.hero.primary.href).toBe('#inquiry');
    expect(page.offers.items.map((o) => o.id)).toEqual(['setup', 'training', 'custom']);
    expect(page.steps.items).toHaveLength(4);
    expect(page.faq.items.length).toBeGreaterThan(0);
  });

  it('shows no prices while the file sets none', () => {
    expect(page.offers.items.every((o) => o.price === undefined)).toBe(true);
  });

  it('starts with no tutorials, so the section stays hidden', () => {
    expect(page.tutorials.videos).toEqual([]);
  });

  it('rejects an offer without details, a bad video id and a bare link', () => {
    const offer = { ...page.offers.items[0], details: [] };
    expect(servicesSchema.safeParse({ ...file.data, offers: { ...page.offers, items: [offer] } }).success).toBe(false);
    const video = { id: 'not a video id!', title: 't', minutes: 3 };
    expect(servicesSchema.safeParse({ ...file.data, tutorials: { ...page.tutorials, videos: [video] } }).success).toBe(false);
    const hero = { ...page.hero, primary: { label: 'x', href: 'inquiry' } };
    expect(servicesSchema.safeParse({ ...file.data, hero }).success).toBe(false);
  });

  it('accepts a price and a video when set', () => {
    const offers = { ...page.offers, items: [{ ...page.offers.items[0], price: 'From $1' }] };
    const tutorials = { ...page.tutorials, videos: [{ id: 'dQw4w9WgXcQ', title: 'Setup', minutes: 12 }] };
    expect(servicesSchema.safeParse({ ...file.data, offers, tutorials }).success).toBe(true);
  });
});
