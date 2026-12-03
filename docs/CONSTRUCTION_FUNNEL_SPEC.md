# dleer.ai Spec: Construction Funnel and Two Blog Posts

2026-12-03 · @david

## How to use this spec

**For David:** export this doc as Markdown, save it in the portfolio repo as `docs/CONSTRUCTION_FUNNEL_SPEC.md`, and tell the session: *"Read docs/CONSTRUCTION_FUNNEL_SPEC.md, ask me the questions in its last section, then start PR A."* Everything below that line is written to the Claude Code session.

**For Claude Code:** this is the work order for four PRs, each on its own branch into `main`, in this order: **A** the `/construction` page, **B** the inquiry intake, **C** home repositioning, **D** two blog posts. D can start once A has merged. Before any code, ask David the questions in the last section.

### Why the site changes

dleer.ai was a resume with a ConsumerFi-era pitch. It becomes the hub of a funnel for David's construction × AI practice:

- **Top:** the Construction Skills and AgentCM GitHub READMEs and YouTube tutorials send construction people to `dleer.ai/construction`.
- **Middle:** that page shows the tools, the tutorials, the writing and the offer: training, project setup, custom skills and support, AgentCM commercial licenses.
- **Bottom:** an inquiry form that emails David, auto-replies with his booking link and records where the lead came from.

The site has two readers now: the project engineer who found the tools, and the operations leader who signs the check. It must still work as David's resume.

### Ground rules for every PR

`docs/PORTFOLIO_V2_SPEC.md` section 2 still holds. In short:

1. **Phones are flawless.** Check a 390 px viewport at every PR: no overflow, readable without zoom, every control reachable with a thumb.
2. **Performance budgets hold.** Lighthouse mobile 95+ performance, 100 accessibility, 100 SEO on the production build. Each PR shows the audit script's before and after numbers.
3. **Flags stay honest.** New flags follow `NEXT_PUBLIC_FEATURE_*`, read through `useFeatureFlags()` or a helper like `lib/lab/flag.ts`, and are folded at build time.
4. **Colors come from CSS variables.** No new hex values in components.
5. **Small modules.** New files under about 300 lines.
6. **URLs keep working.** New URLs are additive.
7. **Accessibility in every PR.** Real `a` and `button` elements, keyboard reachable, visible focus, labels on every field.
8. **CI green at every commit:** `npm run build` with the new flag off and on, `npm run typecheck`, `npm run lint`, `npm test`. New pure logic gets unit tests.
9. **No deploys, no settings changes.** Railway, Cloudflare, R2 and DNS are David's. The hero, bio and SEO text live in Railway variables David sets himself (last section); never hard-code them.
10. **Copy is content, not code.** Site-specific words live in `content/`, validated by zod schemas with tests, so the repo stays usable as a template.

## PR A: the /construction page

Branch `feat/construction-page`. Every GitHub README, YouTube description and blog post points here, so it ships first.

**Route and flag**

- New server-rendered route `app/construction/page.tsx` behind a new flag `NEXT_PUBLIC_FEATURE_SERVICES`, off by default.
- Flag off: the route 404s, there are no entry points, and nothing is added to the home bundle. Follow the lab flag pattern in `lib/lab/flag.ts`.
- Flag on: a "work with me" entry in the polybar, the nav tree and the phone sections; the page in the sitemap at priority 0.9; a generated Open Graph card built with the existing `lib/og` helpers.

**Content file**

- The copy lives in `content/services/construction.mdx`. Validate its frontmatter with a zod schema in `lib/services-schema.ts`: hero, proof, offers, steps, tutorials, faq, licensing, inquiry.
- Register it in `content-collections.ts` and add a vitest test modeled on `tests/content/project-schema.test.ts`.
- Each offer has `id`, `name`, `outcome`, `details[]`, `format`, an optional `price` (render it only when set) and `cta`.

**Sections, in order**

| # | Section | Notes |
|---|---|---|
| 1 | Hero | h1, pitch, primary button to `#inquiry`, secondary to `#tutorials` |
| 2 | Proof strip | Three short items |
| 3 | The tools | Reuse `ProjectCard` for `agentcm` and `claude-code-construction`, with their live GitHub metrics as today |
| 4 | Ways to work together | Offer cards, then the one-line footer |
| 5 | How an engagement runs | Four numbered steps |
| 6 | Tutorials (`#tutorials`) | Lite YouTube embeds: a thumbnail button that loads the youtube-nocookie iframe only on click. Videos come from frontmatter (id, title, minutes). Hidden while the list is empty |
| 7 | Writing | Published posts tagged `construction`, newest first, as `PostCard`s. Hidden while there are none (PR D fills it) |
| 8 | FAQ | Native `details`/`summary` |
| 9 | Licensing (`#licensing`) | Short block |
| 10 | Inquiry (`#inquiry`) | In this PR, a link to the existing contact form; PR B replaces it |

The rice stays on the frame, but this page reads like a plain professional page inside it: readable body size, no terminal jargon in the copy, one column on phones, every button a real link.

**Copy.** Put it into the content file verbatim.

```text
HERO
title: AI for construction documents
pitch: I help project teams put AI agents to work on their drawings, specs and submittals, with open-source tools I built after years as a commercial construction project engineer.
primary: Tell me about your project | secondary: Watch the tutorials

PROOF
- Former commercial construction project engineer: $63M of scope and a team of 12+ engineers on a $548M hospital campus.
- Author of Construction Skills for Claude Code (MIT) and AgentCM (AGPL-3.0), both open source.
- Tested on real, publicly posted bid sets, with the evals published.

OFFERS (heading: Ways to work together)
training | Training | Your team, working with AI on real documents.
  details: A half-day, hands-on workshop for a project team, on your documents or a public bid set, with a follow-up Q&A | A small-group class for project engineers: two live 2-hour sessions
  format: Remote or on-site | price: Class from $300 a seat. Team workshops from $3,500. | cta: Ask about training
setup | Project setup | One live project, AI-ready in about two weeks.
  details: Folder audit and structure | Drawings and specs processed in AgentCM | Construction Skills configured to your templates | A runbook and two team sessions
  format: Fixed scope, fixed price | price: From $7,500 | cta: Start with one project
custom | Custom skills and support | Your procedures, built in.
  details: Skills built on your firm's standards: submittal review, subcontract templates, reports | New projects onboarded | Skills kept current as Claude changes | Monthly office hours for your team
  format: Scoped per skill, or a monthly retainer | price: Skills from $4,000. Support from $3,000 a month. | cta: Talk about your process
footer: Not ready for a project? A 90-minute 1:1 working session on your own project is $400, or book a free 20-minute fit call.

STEPS (heading: How an engagement runs)
1. Fit call. 20 minutes, free: your projects, your team, what's slowing you down.
2. Scope. A one-page proposal with a fixed price and a named outcome.
3. The work. On your computers and your Claude plan, over screen share or on a project copy you approve.
4. Handoff. A runbook and recorded sessions, so your team runs it without me.

TUTORIALS
intro: Step-by-step walkthroughs on real, publicly posted bid sets. Start here if you'd rather try it yourself.

WRITING
heading: Writing | intro: How the tools work, in plain words and in technical detail.

FAQ
Where do our documents go? | AgentCM runs on your own computer. Claude Code sends the text it works with to Anthropic under your firm's Claude plan and its data terms. I work on your machines and don't need copies of your documents. NDA on request.
Does this replace our project engineers? | No. Every output is a draft: a submittal log, a bid tab, an RFI. Your PE reviews it and decides what goes out. Nothing is sent on its own.
Do we have to give up Bluebeam or Procore? | No. You keep marking up in Bluebeam and controlling documents in Procore or ACC. The tools work on the files in your project folder, alongside the software you already use.
What do we need to start? | A Claude plan that includes Claude Code, Windows or Mac computers, and your project folder. I'll help you choose the plan.
If the tools are free, what am I paying for? | Time and judgment: training your people, setting it up on your projects, building your procedures in, and keeping it working. The software stays free.

LICENSING (heading: Commercial licensing)
AgentCM is free under the AGPL-3.0 for firms using it on their own projects. To build it into a product or hosted service without the AGPL's source-sharing terms, ask about a commercial license.

INQUIRY
heading: Tell me about your project | intro: A few details help me come prepared. I reply within one business day.
```

**Done when:** flag off, the site behaves exactly as before and `/construction` 404s; flag on, the page meets the budgets and the 390 px check, the schema test passes, and empty Tutorials and Writing sections stay hidden.

## PR B: the inquiry intake

Branch `feat/inquiry-intake`. The form on `/construction` emails David, auto-replies with his booking link, files the lead in Resend and records which README, video or post brought them.

**Shared spam protection and a fix**

- Move the spam layers in `app/api/contact/route.ts` (rate limit, honeypot, timing, validation) into `lib/forms/` so both routes share them.
- Escape every user field that goes into email HTML. Today only `message` is escaped; `name` and `email` go in raw. Apply the fix to `/api/contact` too.

**The route: ****app/api/inquiry/route.ts****, validated with zod**

| Field | Type | Options or rule |
|---|---|---|
| name | required | 2+ characters |
| email | required | valid address |
| company | required |  |
| role | select | Project Engineer, Project Manager, Superintendent, VDC or innovation, Operations or executive, Owner's rep, Other |
| companyType | select | General contractor, Specialty contractor, Owner or owner's rep, Architect or engineer, Construction tech, Other |
| interests | multi-select, at least 1 | Team training, Cohort class seat, 1:1 working session, Project setup, Custom skills, Ongoing support, AgentCM commercial license, Not sure yet |
| timeline | select | This month, In 1 to 3 months, Just exploring |
| message | required | 10 to 5,000 characters |
| updates | checkbox, unchecked by default | "Email me about new tutorials and releases" |
| hidden |  | honeypot, render time, `utm_source`, `utm_medium`, `utm_campaign`, landing path, referrer host |

**Source capture.** A small client hook saves `utm_*`, the landing path and the referrer's host in `sessionStorage` on the first page view of a visit; the form reads them. No cookies, no third-party scripts.

**On a valid inquiry, in this order**

1. **Email to David** (`NEXT_PUBLIC_CONTACT_EMAIL`) through Resend, `replyTo` the lead. Subject: `[Inquiry] <first interest> | <company> | <utm_source or direct>`. Body: every field in a table, source fields last.
2. **Auto-reply to the lead** from `RESEND_FROM_EMAIL`, `replyTo` David. Subject: "Thanks, David here". Body: thanks; a reply within one business day; the booking link (`NEXT_PUBLIC_BOOKING_URL`, left out when unset); links to the tutorials, the Writing section and both repos. Build both emails with `@react-email/render` (already a dependency), each with a plain-text version.
3. **Resend contact.** Upsert the lead (company, role, company type, interests, source) into segment `RESEND_SEGMENT_LEADS`, and into `RESEND_SEGMENT_UPDATES` only if they ticked the box. Check the installed `resend` SDK for its contacts and segments API (older versions call segments "audiences"). A failure here is logged and never fails the inquiry: the email to David is the record.

**Form behavior**

- Use the existing `FormField` component, with a label on every field and errors announced to screen readers.
- Disable submit while sending.
- On success, show "Thanks, I'll reply within one business day" and, when `NEXT_PUBLIC_BOOKING_URL` is set, a "Book a 20-minute call" button.
- The general contact form on the home page stays as it is.

**Tests:** the schema accepts and rejects the right input; source parsing; HTML escaping. Document `NEXT_PUBLIC_BOOKING_URL`, `RESEND_SEGMENT_LEADS` and `RESEND_SEGMENT_UPDATES` in `.env.example`.

**Done when:** a test inquiry from a phone produces both emails and the Resend contact, and a forced failure of the contact call still returns success to the visitor.

## PR C: home repositioning

Branch `feat/construction-home`. The home page leads with the construction work and fixes one stale claim.

1. **Call to action.** Under the bio on the home page, a "Work with me" link button to `/construction`, shown only when the services flag is on.
2. **Featured order.** AgentCM stays 1 and Construction Skills 2. Move the homelab from 4 to 3 and the LLM security toolkit from 3 to 4 (confirm with David first). The ConsumerFi-era projects are already unfeatured; keep their pages and URLs as they are.
3. **AgentCM's page is stale.** `release_date: "2026-10-16"` has passed, so the page shows AgentCM as released and says "Open source from October 16", but the repo isn't public yet.
  - Set `release_date` to the launch date David gives you; `status` stays `coming-soon` until then.
  - Replace the last line with: "Open source under the AGPL-3.0, with commercial licenses available."
  - Link row: "Training and setup" (`/construction`) now, and "GitHub" once David gives you the public repo URL.
4. **Construction Skills page.** Add "Training and setup" (`/construction`) to its link row.
5. **Keywords.** Read `seo.keywords` from `NEXT_PUBLIC_SEO_KEYWORDS` (comma-separated), falling back to the current list.
6. **Docs.**
  - In `docs/PORTFOLIO_V2_SPEC.md` section 1, record that visitors now include construction practitioners and buyers, and amend priority 5 ("the blog recedes"): construction posts are surfaced on `/construction` and the project pages, and older posts stay an archive. Date the change.
  - Add a short "Services (`/construction`)" section to `CLAUDE.md`: the flag, the content file, the inquiry route and the new environment variables.
7. **Don't hard-code** the hero, title, bio or SEO text. David sets those in Railway (last section).

**Done when:** with the flag on, the home page shows the button and the new featured order on desktop and at 390 px, and AgentCM's page no longer claims a release that hasn't happened.

## PR D: two blog posts

Branch `content/construction-posts`, after PR A has merged. David has written both posts and will drop them into this session. Your job is to publish them on the site as written and surface them where the funnel needs them.

**His words stay his**

- Don't rewrite, shorten, reorder or "improve" the prose.
- You may: add frontmatter; fix broken Markdown; turn a folder tree or command output into `<Terminal>`, a callout into `<Admonition>`, an image into `<Figure>`; make links work.
- Anything beyond a typo or formatting fix goes in a list for David to approve, not into the file.
- If a claim conflicts with the AgentCM project page or the Construction Skills page in this repo (license, skill count, release status, what AgentCM does), flag it to David. Don't change it yourself.

**Files and frontmatter**

- One folder per post: `content/blog/<slug>/index.mdx`, matching the existing posts.
- Frontmatter follows the blog schema in `content-collections.ts`:
  - `title`: his title.
  - `slug`: short kebab-case from the title; confirm with David.
  - `summary`: 160 characters or fewer, taken from his opening. Ask him if nothing fits.
  - `date`: the publish day.
  - `tags`: must include `construction`, which is what puts a post on `/construction`; add `agentcm` and `claude-code` where they apply.
  - `status`: per David's answer (last section).
  - `series`: one shared name if the two posts are versions of the same story.
- Images only from David: saved as `.webp` in `public/images/blog/<slug>/`, with alt text, width and height on `<Figure>`. Never invent or fetch images.

**If the two posts are a pair** (the same story, one for construction professionals, one for developers): put one line at the top of each pointing to the other, as an `<Admonition>`, e.g. "Not a developer? Read the plain-language version." Show David the wording.

**Call to action.** If a post has no closing call to action, propose one line pointing to `/construction` and wait for David's yes.

**Fix: drafts are public today.** `app/blog/[slug]/page.tsx` and `generateStaticParams` include every post whatever its `status`. A `draft` is left out of the lists, feeds and sitemap, but anyone with the URL can read it.

- Make drafts 404 in production and render only in `npm run dev`.
- Add a test for this.
- The posts can then merge as drafts and go live when David flips `status` to `published`.

**Where the posts surface**

| Place | Change |
|---|---|
| `/construction` Writing section | Automatic, from the `construction` tag (PR A) |
| AgentCM and Construction Skills project pages | A "Read: <post title>" entry in each link row, for the post that covers that project |
| `/blog` | Two groups: "Construction and AI" (posts tagged `construction`) first, then "Earlier writing" with the existing archive note under it, so the note stops labeling the new posts as an archive |
| Sitemap, RSS, JSON feed, Open Graph cards | Automatic once `published` |

Leave `NEXT_PUBLIC_FEATURE_BLOG` as it is; the home page's writing link stays.

**Done when**

- Both posts render on desktop and at 390 px. Code and tree blocks scroll inside their box instead of overflowing the page.
- Post pages hold the Lighthouse budgets.
- In a production build, a draft returns 404.
- Once published, each post appears in the sitemap, RSS, `/blog` and the `/construction` Writing section.

## Before you start, and when it's done

### Ask David first

| # | Question | Needed for |
|---|---|---|
| 1 | Your booking link (Cal.com or Calendly)? | PR B |
| 2 | The Resend segment IDs for leads and for updates? Create the segments in Resend yourself; this session doesn't change Resend settings | PR B |
| 3 | Show the prices on `/construction`, as written in PR A? | PR A |
| 4 | AgentCM's launch date, and its public repo URL once you have it? | PR C, PR D |
| 5 | Featured order: homelab 3, LLM security toolkit 4? | PR C |
| 6 | Publish the two posts on merge, or hold them as drafts until AgentCM is public? Hold them if they link to the AgentCM repo | PR D |
| 7 | Images for the posts, if any? | PR D |
| 8 | Keep the "reply within one business day" promise? | PR A, PR B |
| 9 | YouTube video IDs for the tutorials? Until there are some, the section stays hidden | PR A |

### All four PRs are done when

- **Flag off:** a build behaves exactly like today's site, and `/construction` returns 404.
- **Flag on:** every new or changed page meets the v2 budgets and passes the 390 px phone check.
- **Intake:** a test inquiry sent from a phone produces David's email, the auto-reply and the Resend contact.
- **Posts:** both are live or waiting as drafts that return 404 in production.
- **CI:** `npm run build` (flag off and on), `typecheck`, `lint` and `test` pass on every PR.

### David's Railway variables

David sets these after PR C merges. `NEXT_PUBLIC_*` values are baked in at build time, so redeploy after saving.

```text
NEXT_PUBLIC_TITLE=AI for construction documents
NEXT_PUBLIC_BIO_INTRO=I help construction teams put AI agents to work on their drawings, specs and submittals.
NEXT_PUBLIC_BIO_SUMMARY=Former commercial construction project engineer: $63M of scope and a team of 12+ engineers on a $548M hospital campus. Now I build open-source AI tools for construction documents, AgentCM and Construction Skills for Claude Code, and help project teams put them to work.
NEXT_PUBLIC_SEO_TITLE=David Leer | AI for construction documents
NEXT_PUBLIC_SEO_DESCRIPTION=Former construction project engineer building open-source AI tools for drawings, specs and submittals. Training, project setup and custom skills for construction teams.
NEXT_PUBLIC_SEO_KEYWORDS=AI for construction,construction document management,Claude Code,construction project engineer,submittals,RFIs,drawing sets,AgentCM
NEXT_PUBLIC_FEATURE_SERVICES=true
NEXT_PUBLIC_BOOKING_URL=<your booking link>
RESEND_SEGMENT_LEADS=<segment id>
RESEND_SEGMENT_UPDATES=<segment id>
```

### David's answers (2026-12-03)

| # | Answer |
|---|---|
| 3 | Hide the prices. The offers carry no `price`; the offers footer drops "is $400" and reads "Not ready for a project? Book a 90-minute 1:1 working session on your own project, or a free 20-minute fit call." |
| 4 | AgentCM launches 2026-12-04. The public repo URL comes later; the GitHub link is added then |
| 5 | Featured order: AgentCM 1, Construction Skills 2, this site (`dleer-portfolio`, a new project page) 3, homelab 4, LLM security toolkit 5 (2026-12-03) |
| 6 | Hold both posts as drafts until AgentCM is public |
| 7 | David provides the images; the posts keep their image notes until then |
| 8 | Keep "I reply within one business day" |
| 9 | No tutorial videos yet: the Tutorials section stays hidden, and the hero's second button points at the Writing section while it has posts (hidden when neither shows) |
| 1, 2 | The booking link and the Resend segment IDs are Railway variables David sets; the code reads them by name |
| Order | Project setup leads: the offer cards run setup, training, custom skills. The inquiry's interests are Project setup, Training, 1:1 working session, Custom skills, AgentCM commercial license, Not sure yet |
| Phone | No phone number on the site or in the form |
