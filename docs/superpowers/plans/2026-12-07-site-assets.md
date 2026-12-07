# Site Assets and Liveliness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add restrained, graded stock photos (with small live UI cards where useful) and code-built "measure" scenes to the v2 inner pages, so no page has a long text-only stretch.

**Architecture:** One shared `Photo` component, plus a grading script, so every image gets the same look and the same reveal. Each page task owns only its own files and media. Measure scenes follow the pattern already shipped in `src/components/service/email/focus.tsx` (a `loop()` keyframe helper, play while in view, final frame under reduced motion).

**Tech Stack:** Next 16.4.6 (read `node_modules/next/dist/docs` for `next/image`), React 19, motion/react, Tailwind v4, Python with PIL for grading. There is no unit-test framework in this repo: each task is verified with `tsc`, `eslint` and Playwright screenshots.

**Spec:** `docs/superpowers/specs/2026-12-07-site-assets-design.md`

## Global Constraints
- **Copy:**
  - No em or en dashes.
  - No invented metrics or numbers in cards.
  - No real brand names except the existing case study clients.
  - Text at least 13px, with AA contrast in day and night (`html.night` and the `night:` variant).
- **Motion:**
  - No CSS filter chains on animated layers. The grade is baked into the files.
  - Motion is never scroll-scrubbed. It plays on enter, then loops by timer while in view.
  - Phones (`useCalmMotion`) get static or simple versions.
  - `useSafeReducedMotion` gets the final state.
- **Layout:** fold rule at 1440x800 and 1920x960, and no horizontal overflow at 390.
- **Media:**
  - Pexels only. Photos are WebP at about 1600px on the long side, ideally under 200KB.
  - Video is 720p H.264 MP4, muted, 8 to 12s, under 2MB, with a WebP poster.
  - Every file gets a row in `public/media/CREDITS.md`: file, subject, Pexels URL, author.
- **Subjects:** no handshake, no laptop showing code, no lightbulb, no posed office smiles. No faces near real client testimonials.
- **Budget:**
  - 2 to 4 media per service page, at most 6 on About and 7 on Services.
  - At most one stock image per section.
  - Drop a placement if it doesn't look good, and report it.

## Review Focus
- **Night mode.** Graded photos and the live cards over them must keep contrast on night surfaces (`#070b16`, `#0e1629`). Every task takes a night screenshot.
- **Image weight and LCP.** No photo above the fold may slow the first paint. Use `next/image` with `sizes`, `loading="lazy"` below the fold, and no `priority` except a hero.
- **Narrow desktops (1024 to 1279).** Photo and card overlays must not overlap text. Every task takes a 1100x800 screenshot.
- **Reduced motion and phones.** Cards show their finished state and photos show without the clip animation.
- **Missing or failed media.** The poster or the surface colour shows, with no layout shift. Every photo has fixed aspect boxes.

---

### Task 1: Shared Photo component and grading script

**Files:**
- Create: `src/components/ui/photo.tsx`
- Create: `scripts/grade-photo.py`

**Interfaces:**
- Produces:
  - `Photo({ src, alt, ratio, className, sizes, priority?, children? }: { src: string; alt: string; ratio: string /* e.g. "4/5" */; className?: string; sizes: string; priority?: boolean; children?: ReactNode })`.
    - A rounded box (`rounded-[20px]`, `overflow-hidden`, `bg-mist`) with a fixed `aspect-ratio`.
    - It wraps `next/image` with `fill` and `object-cover`.
    - When first in view it plays the clip-path reveal `inset(12% 0 0 0)` to `inset(0)` with a scale from 1.06 to 1 (0.9s, expo `[0.16,1,0.3,1]`), then stays still. There's no reveal under calm or reduced motion.
    - `children` render as an absolutely positioned overlay layer, used for live cards.
  - `LiveCard({ children, className })`: a small surface card (`bg-surface/95`, `border-line`, `rounded-[14px]`, shadow, 13 to 14px text) that loops in on a timer: in 0.5s, hold 3s, out 0.4s, gap 1s, while in view. Shown statically under reduced motion.
  - `python3 scripts/grade-photo.py <in> <out.webp> [--long 1600]`:
    - Resize so the long side is 1600.
    - Saturation x0.85, a slight cool shift (B +4, R -3), contrast x1.05.
    - WebP at quality 80.

- [ ] **Step 1:** Write `grade-photo.py`. Run it on one existing file (`public/media/email-reading.webp` copied to scratch) and check the output is WebP, 1600 on the long side, and visibly cooler.
- [ ] **Step 2:** Write `photo.tsx` with `Photo` and `LiveCard`, then run `pnpm exec tsc --noEmit` and `pnpm exec eslint src/components/ui/photo.tsx`. Expected: clean.
- [ ] **Step 3:** Commit: `git add scripts/grade-photo.py src/components/ui/photo.tsx && git commit -m "Shared Photo, LiveCard and photo grading script"`.

### Task 2: Services overview chapter visuals

**Files:**
- Modify: `src/components/service/overview.tsx` (`ServicesChapters`)
- Add: `public/media/svc-{seo,ai,social,perf,email,web,leads}.webp`

**Interfaces:** Consumes `Photo` and `LiveCard` from Task 1.

- [ ] **Step 1:** Source 7 photos, one per subject (spec section "Placements" 1). Grade each with `grade-photo.py` and add the credits rows.
- [ ] **Step 2:** In each chapter, place a `Photo` (ratio 4/3 or 4/5, chosen per layout) with a `LiveCard`:
  - SEO: a search result row with "yourbusiness.com".
  - AI: an answer naming "Your Business".
  - Social: a post with "@yourbusiness".
  - Performance: "New order".
  - Email: an email notification from "Your Business".
  - Web: a mini browser bar with "yourbusiness.com".
  - Lead Generation: "New enquiry".
- [ ] **Step 3:** Verify with Playwright: `/services` at 1440x800 day and night, 1100x800, 1920x960 and 390x844, with no overflow. Then run tsc and eslint.
- [ ] **Step 4:** Commit.

### Task 3: About collage and hero chip

**Files:**
- Modify: `src/components/about/story.tsx`, `src/components/about/hero.tsx`
- Replace: `public/media/about-studio.webp` with `about-team-{1..4}.webp` and `about-chip.webp`

- [ ] **Step 1:** Source 4 candid team-moment photos and 1 chip photo, then grade them. Remove `about-studio.webp` and its credits row.
- [ ] **Step 2:** In `story.tsx`, build an uneven 3 to 4 photo collage (different sizes, each with a 13px mono caption such as "Planning", "Workshop", "Reporting").
- [ ] **Step 3:** In the hero, add an inline rounded photo chip about 1em tall beside the serif words "your growth".
- [ ] **Step 4:** Verify with Playwright (`/about`, the same 5 viewports), then tsc and eslint. Commit.

### Task 4: Measure scenes for SEO and Social

**Files:**
- Modify: the SEO "Reporting that shows more than rankings" component (find it with `grep -rn "more than" src/lib/service-pages/seo.ts`; its `focus` renders in `src/components/service/seo/focus.tsx`)
- Modify: `src/components/service/social/focus.tsx` ("Likes are not the finish line")
- Add: `public/media/seo-inset.webp`, plus the inset in `src/components/service/seo/why.tsx`

**Interfaces:** Copy the `loop()` and `Tag` pattern from `email/focus.tsx` (don't import across pages).

- [ ] **Step 1:** SEO gets 4 scene cards, keeping its current copy:
  - Rankings: a result row climbing from position 3 to 1.
  - Clicks: a pointer on a result.
  - Leads: a form filling, then "Enquiry sent".
  - Growth: a rising line with no axis numbers.
- [ ] **Step 2:** Social gets 4 scene cards, keeping its current item copy:
  - Reach: a feed with a post entering view.
  - Engagement: heart, comment and share icons ticking (no counts).
  - Traffic: "Link in bio" tap leading to a site.
  - Leads: a DM turning into "Enquiry".
- [ ] **Step 3:** SEO inset: one graded 4:5 photo beside the "SEO built around your business" heading.
- [ ] **Step 4:** Verify with Playwright (`/services/seo` and `/services/social-media-marketing`, 3 frames 1.5s apart at 1440, plus night, 1100 and 390), then tsc and eslint. Commit.

### Task 5: Photo plus live card on AI, Performance, Web and Lead Generation

**Files:**
- Modify: `src/components/service/ai/intro.tsx`, `src/components/service/performance/intro.tsx` or `hero.tsx` (video band), the Performance component with "More than campaign management", `src/components/service/webdev/intro.tsx` ("A website should do more than look good"), and `src/components/service/leads/process.tsx` ("A system that gets sharper")
- Add: `ai-ask.webp`, `perf-band.mp4` and `perf-band-poster.webp` (or a still), `perf-order.webp`, `web-wireframe.webp`, `leads-phone.webp`

- [ ] **Step 1:** Source and grade the media, and add the credits rows. The video goes through ffmpeg: `-an -vf scale=-2:720 -c:v libx264 -crf 28 -movflags +faststart`, trimmed to 8 to 12s.
- [ ] **Step 2:** Place each one:
  - AI: `Photo` with a `LiveCard` answer.
  - Performance: a full-width band (muted, autoplay, loop, playsInline, poster, paused off screen and under reduced motion), plus `Photo` with a "New order" card.
  - Web: `Photo` with no card.
  - Lead Generation: `Photo` with a "New enquiry" card.
- [ ] **Step 3:** Verify with Playwright: each page at 1440 day and night, 1100 and 390. Then tsc and eslint. Commit.

### Task 6: Case study thumbnails

**Files:**
- Modify: `src/components/service/proof.tsx`
- Add: `case-abc.webp` (port or containers), `case-tesse.webp` (tile or sanitaryware warehouse)

- [ ] **Step 1:** Source and grade the two photos, add credits, and map case key to image in `proof.tsx` (local constant).
- [ ] **Step 2:** Add a small 4:3 thumbnail at the start of each case row; on phones it sits above the row.
- [ ] **Step 3:** Verify with Playwright: the SEO and Performance pages at 1440 and 390, day and night. Then tsc and eslint. Commit.

### Task 7: Ship

- [ ] Stop dev, then run `pnpm build`. Expected: 16/16 static pages generated.
- [ ] Grep the new copy for `[—–]`. Expected: none.
- [ ] Run `git push`, then deploy v2 through `.deploy/prefdigihub-v2` (`git archive redesign-v2`, then `vercel deploy --prod --scope siddhant-8401`).
- [ ] Verify the 10 routes return 200 and v1 returns 200.
