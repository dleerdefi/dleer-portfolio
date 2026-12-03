import { z } from 'zod';

/**
 * A services page's frontmatter (content/services/<slug>.mdx), used by content-collections.ts and
 * tested in tests/content/services-schema.test.ts. Every word on the page lives in the content file,
 * so a fork rewrites the file, not the components.
 */
const link = z.object({ label: z.string(), href: z.string().regex(/^(#|\/|https?:\/\/|mailto:)/, 'a link') });

export const serviceOfferSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'kebab-case'),
  name: z.string(),
  outcome: z.string(),
  details: z.array(z.string()).min(1),
  format: z.string(),
  /** Shown only when set */
  price: z.string().optional(),
  cta: z.string(),
});

export const tutorialSchema = z.object({
  /** The YouTube video id, e.g. dQw4w9WgXcQ */
  id: z.string().regex(/^[A-Za-z0-9_-]{6,20}$/, 'a YouTube video id'),
  title: z.string(),
  minutes: z.number().int().positive(),
});

export const servicesSchema = z.object({
  slug: z.string(),
  /** The page's title in the browser tab and its Open Graph card */
  title: z.string(),
  description: z.string(),
  hero: z.object({
    title: z.string(),
    pitch: z.string(),
    primary: link,
    /** Points at the tutorials, or the writing while there are no tutorials; hidden when neither shows */
    secondary: z.string().optional(),
  }),
  proof: z.array(z.string()).max(4).default([]),
  /** Project slugs shown as cards, in order */
  tools: z.object({ heading: z.string(), intro: z.string().optional(), projects: z.array(z.string()) }),
  offers: z.object({ heading: z.string(), items: z.array(serviceOfferSchema).min(1), footer: z.string().optional() }),
  steps: z.object({ heading: z.string(), items: z.array(z.object({ title: z.string(), body: z.string() })).min(1) }),
  tutorials: z.object({ heading: z.string(), intro: z.string(), videos: z.array(tutorialSchema).default([]) }),
  /** Published posts carrying this tag are listed, newest first */
  writing: z.object({
    heading: z.string(),
    intro: z.string(),
    tag: z.string(),
    /** /blog's two groups while the flag is on: posts with `tag` first, then the rest */
    blog: z.object({ heading: z.string(), earlier: z.string() }).optional(),
  }),
  faq: z.object({ heading: z.string(), items: z.array(z.object({ q: z.string(), a: z.string() })) }),
  licensing: z.object({ heading: z.string(), body: z.string() }).optional(),
  inquiry: z.object({ heading: z.string(), intro: z.string() }),
});

export type ServicesPage = z.output<typeof servicesSchema>;
