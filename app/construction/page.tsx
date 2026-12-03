import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { EscKeyHandler } from '@/components/blog/EscKeyHandler';
import { FramedPageLayout } from '@/components/layout/FramedPageLayout';
import { ServicesView } from '@/components/services/ServicesView';
import { postSummaries, projectSummaries } from '@/lib/content-index';
import { withGitHubStats } from '@/lib/github';
import { servicesEnabled, servicesPage } from '@/lib/services';

// Rebuilt daily, like the project pages, so the tools' GitHub numbers stay fresh
export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const page = servicesPage();
  if (!servicesEnabled() || !page) return {};
  return {
    title: page.title,
    description: page.description,
    openGraph: { title: page.title, description: page.description, type: 'website' },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description },
  };
}

/**
 * /construction: the services page (content/services/construction.mdx), behind
 * NEXT_PUBLIC_FEATURE_SERVICES; with the flag off it 404s. docs/CONSTRUCTION_FUNNEL_SPEC.md, PR A.
 */
export default async function ConstructionPage() {
  const page = servicesPage();
  if (!servicesEnabled() || !page) notFound();

  const all = await withGitHubStats(projectSummaries());
  const projects = page.tools.projects.flatMap((slug) => all.filter((p) => p.slug === slug));
  const posts = postSummaries()
    .filter((p) => p.tags.includes(page.writing.tag))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <EscKeyHandler returnPath="/" />
      <FramedPageLayout autoFocus={false}>
        <ServicesView
          page={page}
          projects={projects}
          posts={posts}
          inquiry={
            <p className="services-actions">
              <Link className="services-button" href="/#section-contact">
                Send me a message
              </Link>
            </p>
          }
        />
      </FramedPageLayout>
    </>
  );
}
