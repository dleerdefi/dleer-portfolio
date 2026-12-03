import React from 'react';
import Link from 'next/link';
import type { ServicesPage } from '@/lib/services-schema';
import type { PostSummary, ProjectSummary } from '@/lib/content-types';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { PostCard } from '@/components/blog/PostCard';
import { LiteYouTube } from './LiteYouTube';
import { Faq, Licensing, Offers, Steps } from './ServicesSections';

/**
 * The services page (/construction), server-rendered, in the order of
 * docs/CONSTRUCTION_FUNNEL_SPEC.md (PR A): hero, proof, the tools, the offers, how an engagement
 * runs, tutorials, writing, questions, licensing and the inquiry. Tutorials and Writing are left
 * out while they have nothing to show, and the hero's second button points at whichever shows.
 * `inquiry` is the form (or, until there is one, a way to reach the contact form).
 */
export function ServicesView({
  page,
  projects,
  posts,
  inquiry,
}: {
  page: ServicesPage;
  projects: ProjectSummary[];
  posts: PostSummary[];
  inquiry: React.ReactNode;
}) {
  const videos = page.tutorials.videos;
  const secondaryHref = videos.length > 0 ? '#tutorials' : posts.length > 0 ? '#writing' : null;

  return (
    <div className="services">
      <header className="services-hero">
        <h1>{page.hero.title}</h1>
        <p className="services-pitch">{page.hero.pitch}</p>
        <div className="services-actions">
          <a className="services-button" href={page.hero.primary.href}>
            {page.hero.primary.label}
          </a>
          {page.hero.secondary && secondaryHref && (
            <a className="services-button services-button--quiet" href={secondaryHref}>
              {page.hero.secondary}
            </a>
          )}
        </div>
      </header>

      {page.proof.length > 0 && (
        <ul className="services-proof" aria-label="Background">
          {page.proof.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}

      {projects.length > 0 && (
        <section className="services-section" aria-labelledby="tools-title">
          <h2 id="tools-title">{page.tools.heading}</h2>
          {page.tools.intro && <p>{page.tools.intro}</p>}
          <div className="card-grid">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} sizes="(min-width: 900px) 420px, 100vw" />
            ))}
          </div>
        </section>
      )}

      <Offers offers={page.offers} />
      <Steps steps={page.steps} />

      {videos.length > 0 && (
        <section className="services-section" id="tutorials" aria-labelledby="tutorials-title">
          <h2 id="tutorials-title">{page.tutorials.heading}</h2>
          <p>{page.tutorials.intro}</p>
          <div className="tutorial-grid">
            {videos.map((v) => (
              <LiteYouTube key={v.id} id={v.id} title={v.title} minutes={v.minutes} />
            ))}
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="services-section" id="writing" aria-labelledby="writing-title">
          <h2 id="writing-title">{page.writing.heading}</h2>
          <p>{page.writing.intro}</p>
          <div className="card-grid">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      <Faq faq={page.faq} />
      {page.licensing && <Licensing licensing={page.licensing} />}

      <section className="services-section services-inquiry" id="inquiry" aria-labelledby="inquiry-title">
        <h2 id="inquiry-title">{page.inquiry.heading}</h2>
        <p>{page.inquiry.intro}</p>
        {inquiry}
      </section>

      <p className="services-back">
        <Link href="/">← home</Link>
      </p>
    </div>
  );
}
