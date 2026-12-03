import { getPortfolioConfig } from '@/config/portfolio.config';
import { FocusProvider } from '@/contexts/FocusContext';
import { postSummaries, projectSummaries } from '@/lib/content-index';
import { withGitHubStats } from '@/lib/github';
import { labEnabled } from '@/lib/lab/flag';
import { featuredProjects, orderedProjects, otherProjects } from '@/lib/projects';
import { FocusTile } from '@/components/home/FocusTile';
import { HomeShell } from '@/components/home/HomeShell';
import { HomeView } from '@/components/home/HomeView';
import { ProjectsView } from '@/components/home/ProjectsView';
import { LabTile } from '@/components/home/LabIslands';
import NavTree from '@/components/home/NavTree';
import { Neofetch } from '@/components/home/Neofetch';
import { Stage } from '@/components/home/Stage';
import { ContactSection, WorkSection, WritingSection } from '@/components/home/sections/PhoneSections';
import { servicesEnabled, servicesPage } from '@/lib/services';

/**
 * The home page, server-rendered as one document (docs/PORTFOLIO_V2_SPEC.md §4.3). CSS lays the
 * same markup out as the desktop tiles (neofetch, contents, lab, stage) or the phone column
 * (hero, featured, lab, writing, contact); nothing here depends on the width. Lab and
 * writing come and go with their flags. Rebuilt daily so
 * the GitHub numbers on the cards stay fresh (lib/github.ts).
 */
export const revalidate = 86400;

export default async function Home() {
  const projects = await withGitHubStats(projectSummaries());
  const featured = featuredProjects(projects);
  const others = otherProjects(projects, featured);
  const lab = labEnabled();
  const services = servicesEnabled() ? servicesPage() : null;
  // The blog's entry points, with NEXT_PUBLIC_FEATURE_BLOG on: blog/ in the tree, a phone section
  const posts = getPortfolioConfig().features?.blog
    ? postSummaries().sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const sectionIds = ['top', 'home', ...(lab ? ['lab'] : []), ...(services ? ['work'] : []), ...(posts.length ? ['writing'] : []), 'contact'];
  const link = ({ slug, title, url }: { slug: string; title: string; url: string }) => ({ slug, title, url });

  return (
    <FocusProvider>
      <HomeShell hasLab={lab} sectionIds={sectionIds}>
        <FocusTile id="neofetch" sectionId="top" label="Profile" className="home-hero">
          <Neofetch />
        </FocusTile>
        <FocusTile id="navigation" sectionId="contents" label="Contents" className="home-nav">
          <NavTree
            featured={featured.map(link)}
            more={others.length}
            posts={posts.slice(0, 3).map(link)}
            morePosts={Math.max(0, posts.length - 3)}
          />
        </FocusTile>
        <FocusTile id="content" sectionId="home" label="Featured" className="home-stage">
          <Stage
            home={<HomeView featured={featured} others={others} />}
            projects={<ProjectsView projects={orderedProjects(projects)} />}
          />
        </FocusTile>
        {lab && (
          <FocusTile id="lab" sectionId="lab" label="Lab" className="home-lab">
            <LabTile />
          </FocusTile>
        )}
        {services && <WorkSection title={services.hero.title} pitch={services.hero.pitch} link={services.offers.heading} />}
        {posts.length > 0 && <WritingSection posts={posts.slice(0, 4)} total={posts.length} />}
        <ContactSection />
      </HomeShell>
    </FocusProvider>
  );
}
