import { MetadataRoute } from 'next';
import { allBlogs, allProjects } from 'content-collections';
import { labEnabled, labThreatsEnabled } from '@/lib/lab/flag';
import { servicesEnabled } from '@/lib/services';

/**
 * Dynamic sitemap generation for SEO
 * Includes all published blog posts and projects
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    // Projects over the blog (docs/PORTFOLIO_V2_SPEC.md, phase 3): the case studies are the story
    {
      url: `${siteUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  // Blog posts (only published)
  const blogPages: MetadataRoute.Sitemap = allBlogs
    .filter((blog) => blog.status === 'published')
    .map((blog) => ({
      url: `${siteUrl}${blog.url}`,
      lastModified: new Date(blog.updated || blog.date),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }));

  // Project pages
  const projectPages: MetadataRoute.Sitemap = allProjects.map((project) => ({
    url: `${siteUrl}${project.url}`,
    lastModified: new Date(project.updated || project.date),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Lab pages, only when the lab is on, and /lab/threats only with the threat map (docs/lab)
  const labPages: MetadataRoute.Sitemap = [
    ...(labEnabled() ? [{ url: `${siteUrl}/lab`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.6 }] : []),
    ...(labThreatsEnabled()
      ? [{ url: `${siteUrl}/lab/threats`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.6 }]
      : []),
  ];

  // The services page, only with its flag on
  const servicePages: MetadataRoute.Sitemap = servicesEnabled()
    ? [{ url: `${siteUrl}/construction`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 }]
    : [];

  return [...staticPages, ...servicePages, ...blogPages, ...projectPages, ...labPages];
}
