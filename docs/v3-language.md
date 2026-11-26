# v3 design language (decoded from references, Nov 2026)

Builds on `docs/v2-design.md` (palette, General Sans + Geist, hard rules). The
user's verdict on v2: "basic", "almost the same as the earlier website". v3 must
stand out like the reference studios while staying professional.

Decoded with Playwright (GSAP ScrollTrigger registry, computed styles, frame
sequences in `.playwright-mcp/ref-v3/`): Polpharma Biologics, Bulletproof,
Signal-A, Aren, AskAiRank (+ Neutomni, By Association Only for type).

## 1. Type: grotesk + editorial serif + mono
- Headlines stay General Sans 500 (`font-display`), tight tracking.
- **Key words switch to Instrument Serif italic** via `.em-serif` (not bold, not
  colour alone). One or two words per headline, never whole lines. E.g.
  `Get found. Get <em-serif>chosen.</em-serif>`; `Everything you need to build
  <em-serif>digital growth</em-serif>`. (Polpharma, Bulletproof "Mixta italic",
  Neutomni "as much as we do", BAO "design-conscious".)
- **Micro-labels in Geist Mono** via `.mono-label` (13px, uppercase, 0.04em):
  section labels `(02) Services`, data captions, table headers, step counters.
  Replace the outlined `.numeral` usage with mono labels `(0X) Name` at the top
  of each section; large outlined numerals only where they are the visual.
- Big statements can be **justified full width** (Signal-A): `text-justify` on
  `text-align: justify; text-align-last: justify` per line, mixing sans and
  serif italic words.

## 2. Structure: hairline grids and ledgers
- 1px `border-line` rules organise content (Signal-A, Polpharma pipeline).
  Section heads: mono label left, short mono note right, a full-width rule that
  draws in with clip-path (`inset(0 100% 0 0)` → `inset(0)`, 1s, power3.out ≈
  `cubic-bezier(0.215,0.61,0.355,1)`) when it enters (top 85%).
- Data reads as a **ledger/table**: columns with mono headers, rows that reveal
  (opacity + y 12px, 1.2s power3.out) on enter.

## 3. Signature moves (pick per section, don't stack them all)
- **Media window between words** (Bulletproof intro "BULLET [media] PROOF"): a
  small rounded window sits between two words and cycles media; it then grows.
- **Giant hover-reveal list** (Bulletproof clients): huge names (clamp to ~7vw)
  in slate at low emphasis; hovered row goes ink and a media card follows the
  pointer (lerp 0.12, slight rotate from velocity). Touch: tap toggles.
- **Shape morph masks** (Polpharma): media inside a circle that morphs to a
  rounded square (border-radius 50% → 12%) and scales as you scroll; also used
  as section transitions (a circle that grows to fill the viewport).
- **Sticky list + central object** (Polpharma key pillars): left sticky list
  with an active marker and progress, right a framed object (rounded diamond /
  circle frame) that turns/swaps per item; scroll-scrubbed.
- **Opacity-then-colour char reveal** (Aren): letters appear at 0.2 opacity
  in slate, then settle to ink with key words ending in brand/teal.

## 4. Motion values (decoded)
- Heading line rise: yPercent 100 → 0, **0.9s (0.8–1.4) expo.out**
  (`cubic-bezier(0.16,1,0.3,1)`), stagger 0.1s per line, trigger "top 80%".
- Paragraphs: same, 0.8s, start 0.1s after the heading.
- Dividers: clip-path draw 1s power3.out at "top 85%".
- Hover/UI: 0.8s `cubic-bezier(0.19,1,0.22,1)` for transforms (Bulletproof);
  colour/opacity 0.3s ease.
- Scroll-scrubbed parallax on hero background: yPercent 0 → 20 across the hero.
- Hero exit: opacity fade from "bottom 80%" scrubbed.

## 5. Palette use (ours)
Mist #F5F6F8 / White / Ink #0B1220 / Slate #4A5568 / Line #E3E7ED; Navy #06163F,
Navy-2 #0B2557, Brand #1F5FA6, Teal #3B9CBB, Ice #A7E3F2, Mint #1FA97A.
Polpharma shows how one deep colour (their teal-green) carries a whole site:
ours is **navy** for the dark chapters and **ice/teal** for light accents.
Serif italic words take brand (on light) or ice (on navy).
