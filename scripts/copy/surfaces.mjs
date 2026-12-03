// Where each string belongs: its surface (the baseline's totals and the audit's order), the page
// it is read on, and that page's primary reader (docs/COPY_REVIEW.md, "Readers").

/** Surfaces in the audit's order: how many people see the text */
export const SURFACES = [
  'home', 'metadata', 'services', 'construction-projects', 'projects', 'microcopy', 'blog', 'blog-drafts', 'lab',
  'template-defaults', 'readme',
];

export const READERS = { practitioner: 'practitioner', buyer: 'buyer', peer: 'peer', all: 'all' };

/** The pages held to grade 9 (rule 10); everything else to grade 12 */
export const PLAIN_PAGES = new Set(['/', '/construction', '/projects/agentcm', '/projects/claude-code-construction']);

/**
 * The Railway variables a visitor reads. Their values are not in the repo: the inventory takes
 * them from the environment (.env.local, or --env <file>), and leaves out any that are unset.
 */
export const RAILWAY = [
  { name: 'NEXT_PUBLIC_GREETING', kind: 'heading', surface: 'home' },
  { name: 'NEXT_PUBLIC_BIO_INTRO', kind: 'paragraph', surface: 'home' },
  { name: 'NEXT_PUBLIC_BIO_SUMMARY', kind: 'paragraph', surface: 'home' },
  { name: 'NEXT_PUBLIC_TITLE', kind: 'text', surface: 'home' },
  { name: 'NEXT_PUBLIC_LOCATION', kind: 'text', surface: 'home' },
  { name: 'NEXT_PUBLIC_PROFILE_ALT', kind: 'alt', surface: 'home' },
  { name: 'NEXT_PUBLIC_SEO_TITLE', kind: 'page-title', surface: 'metadata' },
  { name: 'NEXT_PUBLIC_SEO_DESCRIPTION', kind: 'description', surface: 'metadata' },
];

const BLOG_READERS = { 'why-ai-fails-on-construction-drawings': READERS.practitioner };
const CONSTRUCTION_PROJECTS = new Set(['agentcm', 'claude-code-construction']);

/** Surface, page and reader of a content file (content/…/index.mdx, README.md) */
export function contentPlace(file) {
  const project = file.match(/^content\/projects\/([^/]+)\//);
  if (project) {
    const slug = project[1];
    const construction = CONSTRUCTION_PROJECTS.has(slug);
    return {
      surface: construction ? 'construction-projects' : 'projects',
      page: `/projects/${slug}`,
      reader: construction ? READERS.practitioner : READERS.peer,
    };
  }
  const post = file.match(/^content\/blog\/([^/]+)\//);
  if (post) return { surface: 'blog', page: `/blog/${post[1]}`, reader: BLOG_READERS[post[1]] ?? READERS.peer };
  if (file === 'content/services/construction.mdx') return { surface: 'services', page: '/construction', reader: READERS.buyer };
  if (file === 'README.md') return { surface: 'readme', page: 'README.md', reader: READERS.peer };
  return { surface: 'microcopy', page: file, reader: READERS.all };
}

const HOME_FILES = new Set([
  'app/page.tsx',
  'components/home/HomeView.tsx', 'components/home/Neofetch.tsx', 'components/home/HeroPhoto.tsx',
  'components/home/ProjectsView.tsx', 'components/home/Stage.tsx', 'components/home/HomeShell.tsx',
  'components/home/FocusTile.tsx', 'components/home/LabIslands.tsx', 'components/home/sections/PhoneSections.tsx',
]);

const METADATA = [/^app\/layout\.tsx$/, /opengraph-image\.tsx$/, /^lib\/og\//, /^app\/rss\.xml\//, /^app\/feed\.json\//];

/**
 * Surface, page and reader of a string in code. A page's metadata (its title and description)
 * counts as metadata wherever it is written; `isMetadata` says the string is one.
 */
export function codePlace(file, { isMetadata = false } = {}) {
  if (file === 'config/portfolio.config.ts') return { surface: 'template-defaults', page: file, reader: READERS.peer };
  if (isMetadata || METADATA.some((re) => re.test(file))) return { surface: 'metadata', page: file, reader: READERS.buyer };
  if (HOME_FILES.has(file)) return { surface: 'home', page: '/', reader: READERS.buyer };
  if (/^(app\/construction|components\/services)\//.test(file)) return { surface: 'services', page: '/construction', reader: READERS.buyer };
  if (/^(app\/lab|app\/api\/lab|components\/lab|lib\/lab)\//.test(file)) return { surface: 'lab', page: file, reader: READERS.peer };
  return { surface: 'microcopy', page: file, reader: READERS.all };
}

/** The code the inventory reads: visible strings live here */
export const CODE_ROOTS = ['app', 'components', 'hooks', 'lib', 'config/portfolio.config.ts'];

/** Code with no visible text, or none that a visitor reads */
export const CODE_SKIP = [
  /\.d\.ts$/, /\.generated\.ts$/, /^lib\/lab\/(fixtures|schemas)\//, /^app\/api\/revalidate\//, /^app\/sitemap\.ts$/,
  /^lib\/(audio-analytics|image-paths|tile-navigation|wallpapers|themes|content-schema|services-schema|types|content-types)\.ts$/,
];
