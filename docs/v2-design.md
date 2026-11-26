# Pref Digi Hub v2: "Clear Signal" design spec

Branch `redesign-v2`. v1 stays live on `main`. Same content and section order as v1
(`src/lib/content.ts`, `src/lib/hero-data.ts`). The new look is light, editorial and professional, built around the logo blues.

References (captures in `../.playwright-mcp/ref-v2/`):
- Markage360: blue hero, outlined section numerals, numbered services.
- Exo Ape: huge light display type.
- Unanim: clean white grid, floating pill menu, giant wordmark.
- Alister: rounded inset gradient hero.
- Digital Makers: statements and rounded case cards.
- Locomotive: editorial work list.

## Palette (Tailwind tokens in `src/app/globals.css`)
| token | hex | use |
|---|---|---|
| `mist` | #F5F6F8 | page background |
| `white` | #FFFFFF | cards, panels |
| `ink` | #0B1220 | text, dark buttons |
| `slate` | #4A5568 | secondary text (7:1 on mist) |
| `line` | #E3E7ED | hairlines, borders |
| `navy` | #06163F | dark showcase sections, hero frame |
| `navy-2` | #0B2557 | raised surfaces on navy |
| `brand` | #1F5FA6 | logo blue: primary buttons, links, highlights |
| `teal` | #3B9CBB | logo teal: secondary accent, gradients |
| `ice` | #A7E3F2 | accent text on navy |
| `mint` | #1FA97A | positive numbers only |

Gradient: `linear-gradient(135deg, #3B9CBB, #1F5FA6)`. Use it rarely (logo, one CTA or underline).

## Type
- **Display:** General Sans (`font-display`), 500 for headings, 600 for small headings. Tracking `-0.04em` at display sizes, `-0.02em` at h3. Line height 0.98 to 1.05.
- **Body:** Geist (`font-sans`), 400/500. Body 17 to 18px, line height 1.6. Small text is 15px. 13px is the minimum and only for captions.
- **Scale:** display `clamp(2.75rem, min(7vw, 11svh), 8rem)`, h2 `clamp(2.25rem, min(4.6vw, 8svh), 5rem)`, h3 `clamp(1.375rem, 2vw, 2rem)`.
- **Section numerals:** outlined General Sans 500, `-webkit-text-stroke: 1px` slate/40. Labelled 01 to 08 since the sections are a sequence on the page.

## Layout
- Container `.container-x` (max 1720px, svh-aware padding).
- Generous whitespace: `py-[clamp(5rem,14svh,10rem)]`.
- Left-aligned editorial layout. Big type is balanced against small body copy on a 12-column grid.
- Radii: frames 32px, cards 20px, inputs and buttons fully rounded.
- Shadows are soft and navy-tinted: `0 30px 60px -30px rgba(6,22,63,.25)`.
- Dark navy sections (hero frame, AI search, final CTA) sit as rounded inset frames on the mist page, not edge-to-edge bands.

## Motion (Motion + Lenis + WebGL)
- **Easing:** reveals use `cubic-bezier(0.16,1,0.3,1)`; curtains and menus use `cubic-bezier(0.76,0,0.24,1)`. Both are exported from `src/lib/motion.ts`.
- **Durations:** 0.6s small, 0.9s blocks, 1.2s headlines. Stagger 0.06 (words), 0.08 (lines).
- **Text kit** (`src/components/ui/text/`):
  - `LineReveal`: masked lines rise on view.
  - `WordReveal`: scroll-scrubbed word opacity, for statements.
  - `RollLink`: hover roll on links.
  - `Odometer`: number roll.
  - The accessible full string is always present for screen readers.
- **WebGL:** `LiquidField` is a slow liquid gradient in navy/blue/teal/ice inside the hero frame (and reused in the CTA). It pauses off screen, renders at reduced resolution and draws one static frame for reduced-motion users.
- **Scroll:** pinned media scale-in, numerals that count up as sections enter, and gentle parallax (at most 10%).

## Hard rules (client and quality feedback)
- Never cut key visuals at the fold. Screen-sized and pinned sections must fit `100svh` at 1840x960, 1440x800, 1366x768, 1366x657 and 390x844.
- No CSS or SVG `filter` on animated elements, or on parents of animated elements. Bake effects into assets or use gradients.
- Hover and focus states keep labels legible. Use `hover:` / `focus-visible:` on the element itself, never `group-hover` on the `.group` element.
- No em or en dashes in visible copy.
- Text is at least 13px with WCAG AA contrast.
- No "AI vibe": no floating AI badges, starbursts or neon glows.
- No location targeting in the hero.
- Real logo only (`BrandLogo`, `public/brand`).
- Case-study metrics with `value: null` stay hidden.
- Every looping animation runs only while in view. Respect `useReducedMotion`.
- Below-fold sections are loaded with `next/dynamic` + `Suspense` in `src/app/page.tsx`.
