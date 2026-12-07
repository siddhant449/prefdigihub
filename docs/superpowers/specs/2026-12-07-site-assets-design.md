# Site assets and liveliness pass (v2 inner pages)

## Intent
The owner feels the v2 site "lacks assets and liveliness". The code-built visuals carry the top of each page, then most pages become text lists. There is no real brand material (no team, office, or work screenshots), so we use stock placeholders, logged so they can be swapped later. The direction chosen: **stock photos for people and context, code-built live objects for marketing concepts**. The owner asked for restraint: "dont go very aggressive with assets, add them when it looks good and needed".

## Goals
- Every page has at least one human or real-world moment and no long text-only stretch.
- Concepts (measures, funnels, enquiries) are shown with live code scenes, not photos.
- One consistent photo treatment, so stock reads as one set.

## Non-goals
- No home page changes (it's finished).
- No new copy beyond small captions and card labels.

## Anti-goals (failure even if it works)
- Wall-to-wall stock, or the clichés: handshake, laptop with code, lightbulb, posed office smiles.
- Faces attached to real client testimonials.
- Scroll-scrubbed media that hurts reading.
- Blurry or low-res images.
- Invented metrics.

## Constraints
These are the existing site rules:
- No em or en dashes; text at least 13px; AA contrast day and night (`html.night`).
- No CSS filter chains on animated layers. Fold rule at 1440x800 and 1920x960.
- Calm and simple on phones; reduced motion shows static final states.
- Pexels free licence only (no Unsplash API).
- Every file is logged in `public/media/CREDITS.md`.
- Images about 1600px long side, WebP, typically under 200KB. Videos 720p, muted, 8 to 12s loops under 2MB, with a poster.

## Approaches considered
- **A. Stock everywhere.** Fastest, but risks the generic look the owner rejected (the laptop photo).
- **B. Stock for people, code for concepts.** **Chosen.** It builds on what already works (SEO search hero, Email inbox, Email reporting scenes).
- **C. Generated 3D object set.** Distinctive, but there's a high risk of an AI look, which the owner dislikes.

## Treatment (my calls, from the reference study)
References: Rise at Seven, DEPT, BASIC, Collins, Tonik, Mercury, Ramp.
- **Grade.** Bake it into the files at export: about 15% desaturation, a slightly cool tone and gentle contrast. The site-wide grain already sits on top. No runtime filters.
- **Shape.** The same radii as the cards (18 to 24px).
- **Entry.** A clip-path reveal with a scale settle from 1.06 to 1 when it enters view, then still. Hover zoom no more than 1.03.
- **Crops.** Tight details (hands, objects, screens lit at night) over wide shots.
- **"Photo for context, code for proof".** Where it helps, a small live UI card sits on the photo and loops (a search result, an answer card, "New order", "New enquiry").
- **Budget.** 2 to 4 media per service page, up to 6 on About, 7 on Services. No more than one stock image per section.

## Placements
1. **Services overview** (`/services`). Each of the 7 chapters gets a photo plus a live card. Suggested subjects and cards:
   - SEO: a street or wayfinding sign, with a search result card.
   - AI: a phone held at night, with an answer card.
   - Social: a product being filmed overhead, with a post card.
   - Performance: parcels on a doorstep, with "New order".
   - Email: a phone beside morning coffee, with an email notification.
   - Web: paper wireframes, with a browser frame.
   - Leads: a phone lit up on a counter, with "New enquiry".
2. **About.**
   - Replace `about-studio.webp` (the empty desk) with an uneven 3 to 4 photo candid collage with mono captions. These are placeholder team moments: a notebook table overhead, a whiteboard session, hands on a laptop with charts.
   - Add a small rounded photo chip in the hero headline next to the serif words.
3. **SEO.**
   - Turn "Reporting that shows more than rankings" (Rankings, Clicks, Leads, Growth) into four cards with live scenes, in the same language as `email/focus.tsx`. Each scene is distinct: rank movement, click, lead form, growth line with no numbers.
   - Add one inset 4:5 photo beside "SEO built around your business, not a fixed checklist".
4. **AI Search.** In the intro "Search is no longer just blue links", one photo of a person asking their phone, with a looping answer card over it.
5. **Performance.**
   - One muted video band below the hero (dusk traffic, or parcels being packed or delivered).
   - "More than campaign management" gets a photo with a looping "New order" card.
6. **Social.** Turn "Likes are not the finish line" (Reach, Engagement, Traffic, Leads) into live scene cards, distinct from the Email ones.
7. **Web.** "A website should do more than look good" gets one photo (paper wireframes or a sticky-note wall).
8. **Lead Generation.** The sparse "A system that gets sharper every week" step area gets a photo of a phone lighting up on a counter, with a "New enquiry" card.
9. **Case study rows** (shared `proof.tsx`). A small industry thumbnail per case: a port or containers for ABC Cargo, a tile or sanitaryware warehouse for Tesse.
10. **Email.** No additions.

## Left to the builder
- Exact photo picks within the subjects, the crop, and the card copy (short, no metrics).
- Whether the Performance band is video or a still: video only if a clip is clean and loops well.
- Whether a placement is dropped because it doesn't look good. Restraint wins; report what was dropped.
