import { describe, expect, it } from 'vitest';
import { extractCode, isCopy } from '../../scripts/copy/extract-code.mjs';
import { extractBody, extractContent } from '../../scripts/copy/extract-mdx.mjs';

const pick = (rows: { kind: string; text: string }[]) => rows.map((r) => `${r.kind}: ${r.text}`);

describe('isCopy', () => {
  it('keeps words and drops class lists, paths, CSS and identifiers', () => {
    expect(isCopy('Send message', 'label')).toBe(true);
    expect(isCopy('1:1 working session', 'option')).toBe(true);
    expect(isCopy('flex items-center gap-2', 'text')).toBe(false);
    expect(isCopy('hidden md:block', 'text')).toBe(false);
    expect(isCopy('/projects/agentcm', 'text')).toBe(false);
    expect(isCopy('var(--accent-text)', 'text')).toBe(false);
    expect(isCopy('projectsOverview', 'text')).toBe(false);
    expect(isCopy('s', 'text')).toBe(false);
  });
});

describe('extractCode', () => {
  it('reads JSX text with inline children, visible attributes and missing alts', () => {
    const source = [
      'export function Card() {',
      '  return (',
      '    <section className="flex gap-2" aria-label="Featured projects">',
      '      <h2>Featured work</h2>',
      '      <p>I build <strong>open-source</strong> tools &mdash; {count} so far.</p>',
      '      <img src="/a.png" />',
      '      <input placeholder="Your email" />',
      '      <a href="/construction">Work with me</a>',
      '    </section>',
      '  );',
      '}',
    ].join('\n');
    expect(pick(extractCode('components/Card.tsx', source))).toEqual([
      'aria: Featured projects',
      'heading: Featured work',
      'text: I build open-source tools — {…} so far.',
      'alt: ',
      'placeholder: Your email',
      'label: Work with me',
    ]);
    expect(extractCode('components/Card.tsx', source)[3]).toMatchObject({ line: 6, missingAlt: true });
  });

  it('marks metadata titles and descriptions', () => {
    const source = "export const metadata = { title: 'Projects', description: 'Case studies.' };";
    expect(extractCode('app/projects/page.tsx', source)).toEqual([
      { line: 1, kind: 'page-title', text: 'Projects', metadata: true },
      { line: 1, kind: 'description', text: 'Case studies.', metadata: true },
    ]);
  });

  it('reads validation messages and lists of choices', () => {
    const source = [
      "const schema = z.string().min(10, 'Tell me a little more.');",
      "export const TIMELINES = ['This month', 'Just exploring'] as const;",
      "const keys = ['home', 'projects'];",
    ].join('\n');
    expect(pick(extractCode('lib/forms/x.ts', source))).toEqual([
      'message: Tell me a little more.',
      'option: This month',
      'option: Just exploring',
    ]);
  });

  it('reads constants and maps named for copy, validators, subjects and built sentences', () => {
    const source = [
      "export const COST_NOTE = 'Residential rate, excludes taxes';",
      "const LABEL: Record<S, string> = { soon: 'coming soon', live: 'production' };",
      "const TEXT_SIZE = 'clamp(14px, 2cqw, 18px)';",
      "const validateName = (v: string) => { if (!v) return 'Name is required'; return ''; };",
      'const subject = `Thanks, ${me} here`;',
      'const line = `${up} targets up`;',
      'const file = `blog/${slug}.mp3`;',
      'console.log(`Sent ${n} emails today`);',
      'const cls = `${base} flex items-center`;',
    ].join('\n');
    expect(pick(extractCode('lib/x.ts', source))).toEqual([
      'text: Residential rate, excludes taxes',
      'label: coming soon',
      'label: production',
      'message: Name is required',
      'subject: Thanks, {…} here',
      'text: {…} targets up',
    ]);
  });

  it("reads the feeds' own titles and descriptions, CDATA included, and not their items'", () => {
    const source = [
      'const rss = `<channel><title><![CDATA[${name} | Writing]]></title>',
      '<description>Posts on AI.</description>',
      '<item><title><![CDATA[${post.title}]]></title><description>${post.summary}</description></item>`;',
    ].join('\n');
    expect(pick(extractCode('app/rss.xml/route.ts', source))).toEqual([
      'page-title: {…} | Writing',
      'description: Posts on AI.',
    ]);
  });
});

describe('extractBody', () => {
  it('reads blocks and leaves code, diagrams and comments out', () => {
    const body = [
      '## How it works',
      '',
      'AgentCM reads the **whole** set. {/* copy-lint-ignore 3: quoted */}',
      '',
      '- One item',
      '- Two `items`',
      '',
      '```bash',
      'npm test',
      '```',
      '',
      '<Terminal title="setup">{`| ls`}</Terminal>',
      '',
      '![A plan sheet](/a.png)',
      '',
      '[Read the docs](/docs)',
    ].join('\n');
    expect(pick(extractBody(body))).toEqual([
      'heading: How it works',
      'paragraph: AgentCM reads the whole set.',
      'list-item: One item',
      'list-item: Two `items`',
      'alt: A plan sheet',
      'label: Read the docs',
    ]);
  });

  it('offsets lines past the frontmatter', () => {
    const source = '---\ntitle: AgentCM\nsummary: Reads drawing sets.\ntech: [Node.js]\n---\n\nBody text.\n';
    expect(extractContent('content/projects/x/index.mdx', source)).toEqual([
      { line: 2, kind: 'page-title', text: 'AgentCM', top: true },
      { line: 3, kind: 'description', text: 'Reads drawing sets.', top: true },
      { line: 4, kind: 'tag', text: 'Node.js' },
      { line: 7, kind: 'paragraph', text: 'Body text.' },
    ]);
  });
});
