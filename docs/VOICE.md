# Voice

How dleer.ai is written. Every word a visitor sees should help them understand who David is, trust
David's work, or take the next step. When a word does none of those, cut it.

**The message:** David integrates AI with construction management. Every page supports it; pages
that don't (the earlier projects) stay, shorter and lower down.

**Readers.** Each page has one primary reader (`docs/copy/inventory.tsv` names it).

| Reader | Needs to see |
| --- | --- |
| Construction practitioners: project engineers, PMs, VDC staff | What the tools do, proof they work on real documents, how to start |
| Construction buyers: operations leaders, owners | Who David is, what they get, how it's priced (a fixed price per proposal, never on the site), why it's safe |
| Technical peers and employers | Depth of thinking, judgment, what David has built |

**One name for each thing:** AgentCM · Construction Skills for Claude Code ("Construction Skills"
after the first mention) · Claude Code · project engineer (spelled out before "PE") · dleer.ai.

## Checked by script

`npm run copy:lint` lists every finding; `npm test` prints the counts. It reports only until the
rewrite (phase 4 of `docs/COPY_REVIEW.md`) ends, then it fails the build.

| # | Rule | Limit |
| --- | --- | --- |
| 1 | Sentence length | Page average 18 words or fewer; no sentence over 30 |
| 2 | Paragraph length | 3 sentences or fewer |
| 3 | Filler and hype | None of: just, simply, really, very, actually, basically, leverage, utilize, seamless, robust, cutting-edge, state-of-the-art, powerful, innovative, revolutionize, game-changer, unlock, supercharge, empower, world-class, next-generation, "in order to", "it's important to note", "the fact that", "a variety of" |
| 4 | Names | As above |
| 5 | Repetition | No sentence twice on one page |
| 6 | Headings | 6 words or fewer |
| 7 | Buttons and link labels | 4 words or fewer; a verb or the destination's name |
| 8 | Titles and descriptions | Titles 60 characters or fewer; descriptions 160 or fewer |
| 9 | Image alt text | On every image; 125 characters or fewer |
| 10 | Reading grade (reported) | Flesch-Kincaid 9 or lower on `/`, `/construction`, AgentCM and Construction Skills; 12 elsewhere |

An exception is a comment on the string's line or the line above, with its reason:
`copy-lint-ignore 3: "just" is part of the quoted command name`. In MDX it is `{/* copy-lint-ignore 3: ... */}`.
Code blocks, `<Terminal>` and `<Window>` diagrams, URLs and inline code are exact terms; the lint
does not read them as prose.

## Checked by the reviewer

- **Lead with the point.** A page's or a section's first sentence says the most important thing.
- **Say it once.** No first sentence that restates its heading, no claim twice on a page, no closing summary.
- **Specifics over adjectives.** Numbers, names and outcomes instead of praise.
- **The reader's words.** Construction pages use construction words (drawings, specs, submittals,
  RFIs) and define any software term on first use. Technical pages can be technical.
- **True today.** No passed dates, stale statuses, old counts or "coming soon" that already came.
- **One next step.** A page's copy ends with one call to action. The link rows a component draws don't count.
- **Useful microcopy.** An error says what happened and what to do; an empty state says what will appear.
- **David's voice.** First person, direct, practical: a builder talking. No corporate tone, no hype.

## Facts

Never invent a number, client, result, quote or testimonial. A claim not already on the site or in
the facts table of `docs/COPY_REVIEW.md` needs David's OK. `docs/copy/facts.tsv` lists every number
and name on each page; `npm run copy:inventory -- --check-facts --env <file>` names any a rewrite
lost. Dropping one needs David's approval, written in its status column.

Template defaults in `config/portfolio.config.ts` stay short and generic; David's words live in
`content/` and the Railway variables.
