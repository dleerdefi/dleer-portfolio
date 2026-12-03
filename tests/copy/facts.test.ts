import { describe, expect, it } from 'vitest';
import { dates, extractFacts, missingFacts, names, numbers } from '../../scripts/copy/facts.mjs';
import { collect } from '../../scripts/copy/collect.mjs';
import { SURFACES } from '../../scripts/copy/surfaces.mjs';

const row = (page: string, kind: string, text: string, location = 'content/x.mdx:1') => ({ page, kind, text, location });

describe('numbers, dates and names', () => {
  it('finds amounts, counts and percentages', () => {
    expect(numbers('$63M of scope, 12+ engineers, 95% of 300 sheets in 2021')).toEqual(['$63M', '12+', '95%', '300', '2021']);
    expect(numbers('Station 172, 1,200 sheets and 3.5x faster')).toEqual(['172', '1,200', '3.5x']);
  });

  it('finds dates', () => {
    expect(dates('Out December 4, 2026; beta Oct 16; logged 2026-12-04.')).toEqual(['December 4, 2026', 'Oct 16', '2026-12-04']);
  });

  it('finds runs of capitalized words, acronyms and brand spellings', () => {
    expect(names('I worked on the St. Michael Medical Center with RFIs and AgentCM.')).toEqual(
      ['St. Michael Medical Center', 'RFIs', 'AgentCM'],
    );
    expect(names('We bid the Bank of America tower.')).toEqual(['Bank of America']);
    expect(names('Built with Claude Code (Anthropic) and Next.js.')).toEqual(['Claude Code', 'Anthropic', 'Next.js']);
  });

  it('counts a sentence-initial word only when it is known as a name', () => {
    expect(names('Seattle is home.')).toEqual([]);
    expect(names('Seattle is home.', new Set(['Seattle']))).toEqual(['Seattle']);
  });
});

describe('extractFacts and missingFacts', () => {
  const rows = [
    row('/', 'paragraph', 'I managed $63M in scope and moved to Seattle in 2021.'),
    row('/', 'paragraph', 'Seattle is where I build AgentCM.'),
    row('/', 'heading', 'What I Build Today'),
    row('/', 'text', 'Seattle, WA', 'railway:NEXT_PUBLIC_LOCATION'),
  ];
  const facts = extractFacts(rows);

  it('keeps each fact once per page with its first location', () => {
    const seattle = facts.find((f: { fact: string }) => f.fact === 'Seattle');
    expect(seattle).toMatchObject({ page: '/', kind: 'name', count: 2, location: 'content/x.mdx:1' });
    expect(facts.map((f: { fact: string }) => f.fact)).toEqual(expect.arrayContaining(['$63M', '2021', 'AgentCM', 'Seattle, WA']));
  });

  it('reads no names from headings', () => {
    expect(facts.map((f: { fact: string }) => f.fact)).not.toContain('What I Build Today');
  });

  it('lists the facts a rewrite lost, unless dropped with approval', () => {
    const rewritten = [row('/', 'paragraph', 'I build AgentCM in Seattle, WA.')];
    const lost = missingFacts(facts, rewritten).map((f: { fact: string }) => f.fact);
    expect(lost).toEqual(expect.arrayContaining(['$63M', '2021']));
    expect(lost).not.toContain('AgentCM');
    const approved = facts.map((f: { fact: string; status: string }) => (f.fact === '$63M' ? { ...f, status: 'dropped (approved 2026-12-10)' } : f));
    expect(missingFacts(approved, rewritten).map((f: { fact: string }) => f.fact)).not.toContain('$63M');
  });
});

describe('the inventory of this repository', () => {
  const all = collect({ envFile: '/nonexistent' });

  it('gives every row a unique id, a known surface and text', () => {
    expect(new Set(all.map((r: { id: string }) => r.id)).size).toBe(all.length);
    for (const r of all) {
      expect(SURFACES).toContain(r.surface);
      expect(r.text.length > 0 || r.missingAlt).toBeTruthy();
    }
  });

  it('keeps every fact it finds on its own page', () => {
    expect(missingFacts(extractFacts(all), all)).toEqual([]);
  });
});
