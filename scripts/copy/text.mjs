// Text measures for the copy review (docs/COPY_REVIEW.md): words, sentences, syllables and the
// Flesch-Kincaid grade, the same way for the inventory, the baseline and the lint.

const ABBREVIATIONS = new Set([
  'e.g', 'i.e', 'etc', 'vs', 'st', 'dr', 'mr', 'mrs', 'ms', 'no', 'u.s', 'approx', 'inc', 'ltd', 'jr', 'sr',
]);

/** Text as a visitor reads it: inline code keeps its words, placeholders ({…}) go */
export function prose(text) {
  return text.replace(/`([^`]*)`/g, '$1').replace(/\{…\}/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Text without inline code or placeholders: what the word and name checks read (code is exact) */
export function plain(text) {
  return text.replace(/`[^`]*`/g, ' ').replace(/\{…\}/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Words: whitespace-separated tokens holding a letter or a digit */
export function words(text) {
  return text.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t));
}

export function wordCount(text) {
  return words(text).length;
}

/** Sentences, split after . ! ? (and a closing quote or bracket) before a space and a capital, digit or quote */
export function sentences(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const parts = t.split(/(?<=[.!?…]["'”’)\]]?)\s+(?=["'“‘(\[]?[\p{Lu}\p{N}$])/u);
  const out = [];
  for (const part of parts) {
    const prev = out[out.length - 1];
    const lastWord = prev?.split(' ').pop()?.replace(/[.]+$/, '').toLowerCase();
    const abbreviation = lastWord && ABBREVIATIONS.has(lastWord) && (lastWord !== 'no' || /^\d/.test(part));
    if (prev && abbreviation) out[out.length - 1] = `${prev} ${part}`;
    else out.push(part);
  }
  return out.filter((s) => wordCount(s) > 0);
}

/** Syllables in one word, by vowel groups (an estimate, as every Flesch-Kincaid tool makes) */
export function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 1; // a number or a symbol reads as one
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, (m) => m[0]).replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

/** Totals over a list of texts: words, sentences, syllables, the longest sentence */
export function measure(texts) {
  let w = 0, s = 0, syl = 0, longest = 0;
  for (const text of texts) {
    for (const sentence of sentences(prose(text))) {
      const ws = words(sentence);
      s += 1;
      w += ws.length;
      longest = Math.max(longest, ws.length);
      for (const word of ws) syl += syllables(word);
    }
  }
  return { words: w, sentences: s, syllables: syl, longest };
}

/** Flesch-Kincaid grade level of totals from measure(); null with no sentences */
export function grade({ words: w, sentences: s, syllables: syl }) {
  if (!s || !w) return null;
  return 0.39 * (w / s) + 11.8 * (syl / w) - 15.59;
}

/** A sentence reduced for comparison: lowercase letters, digits and single spaces */
export function normalizeSentence(sentence) {
  return sentence.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const ENTITIES = {
  apos: "'", quot: '"', amp: '&', lt: '<', gt: '>', nbsp: ' ', rarr: '→', larr: '←', middot: '·',
  mdash: '—', ndash: '–', hellip: '…', copy: '©', times: '×', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
};

/** JSX text with its HTML entities decoded and its whitespace collapsed */
export function decodeEntities(text) {
  return text
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
      return ENTITIES[e.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, ' ');
}
