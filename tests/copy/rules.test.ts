import { describe, expect, it } from 'vitest';
import { lint } from '../../scripts/copy/rules.mjs';

type Row = {
  kind: string; text: string; page?: string; missingAlt?: boolean; searchOnly?: boolean;
  ignore?: { rules: Set<number>; reason: string };
};

let n = 0;
const row = (r: Row) => {
  n += 1;
  const id = `t-${String(n).padStart(3, '0')}`;
  return { id, location: `content/t.mdx:${n}`, surface: 'projects', page: '/projects/t', ...r };
};
const rules = (rows: Row[]) => lint(rows.map(row)).map((p: { rule: number }) => p.rule);
const words = (count: number) => Array.from({ length: count }, (_, i) => `word${i}`).join(' ');

describe('rules on one string', () => {
  it('1: flags a sentence over 30 words', () => {
    expect(rules([{ kind: 'paragraph', text: `${words(31)}.` }])).toContain(1);
    expect(rules([{ kind: 'paragraph', text: `${words(30)}.` }])).not.toContain(1);
  });

  it('2: flags a paragraph over 3 sentences', () => {
    expect(rules([{ kind: 'paragraph', text: 'One. Two. Three. Four.' }])).toEqual([2]);
    expect(rules([{ kind: 'paragraph', text: 'One. Two. Three.' }])).toEqual([]);
  });

  it('3: flags filler words, but not inside inline code or other words', () => {
    expect(rules([{ kind: 'text', text: 'It simply works.' }])).toEqual([3]);
    expect(rules([{ kind: 'text', text: 'We leveraged it in order to ship.' }])).toEqual([3, 3]);
    expect(rules([{ kind: 'text', text: 'Run `just build` with adjusted values.' }])).toEqual([]);
  });

  it('4: flags misspelled names', () => {
    expect(rules([{ kind: 'text', text: 'Agent CM and claude code on Dleer.ai.' }])).toEqual([4, 4, 4]);
    expect(rules([{ kind: 'text', text: 'AgentCM and Claude Code on dleer.ai.' }])).toEqual([]);
  });

  it('6 and 7: limit headings to 6 words and labels to 4', () => {
    expect(rules([{ kind: 'heading', text: words(7) }])).toEqual([6]);
    expect(rules([{ kind: 'heading', text: words(6) }])).toEqual([]);
    expect(rules([{ kind: 'label', text: words(5) }])).toEqual([7]);
    expect(rules([{ kind: 'label', text: words(4) }])).toEqual([]);
  });

  it('8: limits titles to 60 characters and descriptions to 160', () => {
    expect(rules([{ kind: 'page-title', text: 'x'.repeat(61) }])).toEqual([8]);
    expect(rules([{ kind: 'description', text: 'x'.repeat(161) }])).toEqual([8]);
    expect(rules([{ kind: 'description', text: 'x'.repeat(160) }])).toEqual([]);
  });

  it('9: flags a missing alt and one over 125 characters', () => {
    expect(rules([{ kind: 'alt', text: '', missingAlt: true }])).toEqual([9]);
    expect(rules([{ kind: 'alt', text: 'x'.repeat(126) }])).toEqual([9]);
  });

  it('leaves tags alone', () => {
    expect(rules([{ kind: 'tag', text: 'Seamless Robust Very' }])).toEqual([]);
  });
});

describe('rules on a page', () => {
  it('1: flags a page average over 18 words a sentence', () => {
    const long = Array.from({ length: 5 }, (_, i) => ({ kind: 'paragraph', text: `Row${i} ${words(18)}.` }));
    expect(rules(long)).toEqual([1]);
  });

  it('5: flags a sentence repeated on a page', () => {
    const page = { page: '/construction' };
    const found = lint([
      row({ ...page, kind: 'paragraph', text: 'AgentCM reads the whole drawing set.' }),
      row({ ...page, kind: 'text', text: 'AgentCM reads the whole drawing set!' }),
    ]);
    expect(found.map((p: { rule: number }) => p.rule)).toEqual([5]);
    expect(found[0].message).toMatch(/^repeats content\/t\.mdx:/);
  });

  it('5: leaves out a button that names the heading it leads to', () => {
    const page = { page: '/construction' };
    expect(lint([
      row({ ...page, kind: 'label', text: 'Start with one project' }),
      row({ ...page, kind: 'heading', text: 'Start with one project' }),
    ])).toEqual([]);
  });

  it('5: leaves out search-only text and metadata', () => {
    const page = { page: '/construction' };
    expect(lint([
      row({ ...page, kind: 'description', text: 'I help project teams put AI agents to work.', searchOnly: true }),
      row({ ...page, kind: 'paragraph', text: 'I help project teams put AI agents to work.' }),
    ])).toEqual([]);
  });

  it('4: wants Construction Skills and project engineer in full first', () => {
    expect(rules([{ kind: 'text', text: 'Construction Skills has 14 skills.' }])).toEqual([4]);
    expect(rules([
      { kind: 'text', text: 'Construction Skills for Claude Code has 14 skills.' },
      { kind: 'text', text: 'Construction Skills runs evals.' },
    ])).toEqual([]);
    expect(rules([{ kind: 'text', text: 'Built for the PE.' }])).toEqual([4]);
    expect(rules([{ kind: 'text', text: 'A project engineer (PE) reads it.' }])).toEqual([]);
  });

  it('10: reports a reading grade over target as information', () => {
    const hard = ['Comprehensive', 'Technological', 'Institutional'].map((first) => ({
      kind: 'paragraph', page: '/construction',
      text: `${first} interoperability considerations necessitate organizational standardization.`,
    }));
    const found = lint(hard.map(row));
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ rule: 10, info: true });
  });
});

describe('exceptions', () => {
  it('skip a rule when the marker gives a reason', () => {
    expect(rules([{ kind: 'text', text: 'It simply works.', ignore: { rules: new Set([3]), reason: 'a quote' } }])).toEqual([]);
  });

  it('still report a finding whose marker has no reason', () => {
    const found = lint([row({ kind: 'text', text: 'It simply works.', ignore: { rules: new Set([3]), reason: '' } })]);
    expect(found[0].message).toMatch(/needs a reason/);
  });

  it('only cover the rules they name', () => {
    expect(rules([{ kind: 'text', text: 'It simply works with agent cm.', ignore: { rules: new Set([3]), reason: 'a quote' } }])).toEqual([4]);
  });
});
