import Link from 'next/link';
import type { Metadata } from 'next';
import { getPortfolioConfig } from '@/config/portfolio.config';
import { PostCard } from '@/components/blog/PostCard';
import { FramedPageLayout } from '@/components/layout/FramedPageLayout';
import { ListKeys } from '@/components/ui/ListKeys';
import { postSummaries } from '@/lib/content-index';
import { groupPosts } from '@/lib/blog-groups';
import { servicesEnabled, servicesPage } from '@/lib/services';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Posts on AI, agents and building software.',
};

/**
 * /blog: published posts as cards, newest first, server-rendered. With the blog's entry points
 * off (NEXT_PUBLIC_FEATURE_BLOG=false) the page says it is an archive and points at the projects.
 * With the services flag on, the services page's posts come first, in their own group
 * (lib/blog-groups.ts), and the archive note moves under the earlier ones.
 */
export default function BlogPage() {
  const posts = postSummaries().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const archive = !getPortfolioConfig().features?.blog;
  const writing = servicesEnabled() ? servicesPage()?.writing : undefined;
  const groups = groupPosts(posts, writing?.blog && { tag: writing.tag, ...writing.blog });
  const note = (
    <p className="list-note">
      An archive of earlier writing. The current work is in <Link href="/projects">projects</Link>.
    </p>
  );
  return (
    <FramedPageLayout autoFocus={false}>
      <ListKeys />
      <div className="list-page">
        <header className="list-head">
          <div>
            <h1>Writing</h1>
            <p>Posts on AI, agents and building software.</p>
          </div>
          <div className="list-head-side">
            <span className="key-hints">j/k move · Enter open · Esc back</span>
            <Link href="/" className="list-close" aria-label="Close and return home">
              ✕
            </Link>
          </div>
        </header>
        {posts.length === 0 ? (
          <p className="list-foot">No posts yet.</p>
        ) : (
          groups.map((group) => (
            <section key={group.heading ?? 'all'} className="list-group" aria-label={group.heading}>
              {group.heading && <h2 className="list-group-title">{group.heading}</h2>}
              {archive && group.archive && note}
              <div className="card-grid">
                {group.posts.map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
            </section>
          ))
        )}
        <p className="list-foot">
          {posts.length} post{posts.length === 1 ? '' : 's'}
        </p>
      </div>
    </FramedPageLayout>
  );
}
