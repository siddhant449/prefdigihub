# About "What drives us": filling the empty right half

## Intent
The held navy Mission / Vision / Goal chapter shows a short statement per screen and leaves the right half empty (most visible on Goal). The user wants a well designed, animated fill. Placeholder numbers are allowed for now (user, 2026-12-07), flagged so real ones can drop in.

## Approaches
1. **A visual per statement (picked).** Each statement gets its own animated figure in a shared frame on the right; adds meaning, not decoration.
2. Type only: a huge cropped serif numeral per stage. Elegant but says nothing.
3. Shorten: all three statements side by side, no hold. Removes emptiness instead of designing it.

## Design
- Grid: index cols 1-2, statement cols 3-7 (smaller display size), visual cols 8-12 in a fixed-size frame, crossfading per stage. Each visual is driven by its own stage progress (scroll inside the stage), so it draws as you scroll.
- Mission ("every size"): five nested rounded squares anchored bottom-left (Startup, Local, Growing, Mid-market, Enterprise), outlines drawing in from smallest to largest, labels at each corner.
- Vision ("globally recognized"): a hairline wireframe globe that turns slowly, with the five regions already on the site (USA, UK, Europe, Middle East, Asia-Pacific) as glowing markers that light when facing front, plus a region legend.
- Goal ("minimum 3x ROI"): a two-bar chart, 1x invested vs return, with a ruled 3x "our minimum" line; the return bar grows past it to the client average (placeholder).
- Phones and tablets: visuals sit under each stacked statement, play once in view. Reduced motion: final state.
- Not node networks or floating chips (rejected styles); hairlines, ice/brand palette, no filters.

## Placeholders
- About purpose: client average ROAS in `src/lib/about.ts` (`placeholder: true`).
- Case studies: null metrics in `src/lib/content.ts` get flagged placeholder values (ABC ROAS; Tesse ad spend, impressions, CTR, ROAS).
