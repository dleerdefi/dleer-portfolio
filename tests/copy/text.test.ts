import { describe, expect, it } from 'vitest';
import {
  decodeEntities, grade, measure, normalizeSentence, plain, prose, sentences, syllables, wordCount,
} from '../../scripts/copy/text.mjs';

describe('prose and plain', () => {
  it('keeps the words of inline code in prose, and drops them in plain', () => {
    expect(prose('Run `npm test` now {…}')).toBe('Run npm test now');
    expect(plain('Run `npm test` now {…}')).toBe('Run now');
  });
});

describe('words and sentences', () => {
  it('counts tokens with a letter or a digit', () => {
    expect(wordCount('Drawings, specs — and 12 RFIs.')).toBe(5);
  });

  it('splits after . ! ? before a capital, a digit or a quote', () => {
    expect(sentences('One. Two! "Three?" 4 left.')).toEqual(['One.', 'Two!', '"Three?"', '4 left.']);
  });

  it('does not split after an abbreviation', () => {
    expect(sentences('Use a set, e.g. Sanibel. Then run it.')).toEqual(['Use a set, e.g. Sanibel.', 'Then run it.']);
    expect(sentences('St. Michael Medical Center is in Silverdale.')).toHaveLength(1);
  });

  it('reads "No." as a word, and as "number" only before a digit', () => {
    expect(sentences('No. Every output is a draft.')).toEqual(['No.', 'Every output is a draft.']);
    expect(sentences('See No. 5 on the list.')).toHaveLength(1);
  });

  it('does not split before a lowercase word or inside a number', () => {
    expect(sentences('Version 4.5 ships. node.js runs it.')).toHaveLength(1);
  });
});

describe('syllables and grade', () => {
  it('estimates syllables from vowel groups', () => {
    expect(syllables('the')).toBe(1);
    expect(syllables('drawing')).toBe(2);
    expect(syllables('construction')).toBe(3);
    expect(syllables('engineer')).toBe(3);
    expect(syllables('make')).toBe(1);
    expect(syllables('63M')).toBe(1);
  });

  it('measures words, sentences and the longest sentence', () => {
    expect(measure(['One two three. Four five.', 'Six.'])).toMatchObject({ words: 6, sentences: 3, longest: 3 });
  });

  it('computes the Flesch-Kincaid grade, and null with no sentences', () => {
    const m = { words: 20, sentences: 2, syllables: 30 };
    expect(grade(m)).toBeCloseTo(0.39 * 10 + 11.8 * 1.5 - 15.59, 5);
    expect(grade({ words: 0, sentences: 0, syllables: 0 })).toBeNull();
  });
});

describe('normalizeSentence and decodeEntities', () => {
  it('reduces a sentence to lowercase words', () => {
    expect(normalizeSentence('It reads drawings — fast!')).toBe('it reads drawings fast');
  });

  it('decodes named and numeric entities and collapses whitespace', () => {
    expect(decodeEntities('David&apos;s   work &rarr; &#36;63M &#x2014;')).toBe("David's work → $63M —");
  });
});
