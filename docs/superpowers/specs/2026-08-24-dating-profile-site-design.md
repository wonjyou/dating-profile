# Won J. You — Dating Profile Site — Design Spec

Date: 2026-08-24
Status: Approved for implementation planning

## Purpose

A single-page, long-scroll personal site that serves as a "date-me doc" —
the long-form self-ad format documented in
`../../../../research/Viral Self-Promo Dating Profiles.md` (Ben Kuhn,
Date Matt, swyx, etc.). It will be shared on Reddit and sent directly to
matches. It is not a swipe-app replacement; it's the deep-context page a
short bio links out to (or a URL pasted directly).

Because it's headed to Reddit and to matches directly (not gated), the
copy and photos are written assuming a public, unauthenticated audience.

## Source material

- Bio content: `../../../../data/bio.txt` (Stats, Values, Fun Facts,
  Accomplishments, Hobbies, Favorite Movies, About me, What's my type,
  Reddit Post)
- Photos: `../../../../assets/photos/{me,pets,hobbies,3d prints}/`
- Design language: `C:\Web\Professional\WonJYou\Education Site\Development\Won-main`
  (Next.js portfolio site — SCSS tokens, Avantt font, GSAP/Lenis motion)
- Contact: email `cultofgeek@gmail.com`, Discord `@wrathka`

## Content structure

One scrolling page, eight sections:

1. **Hero** — full-bleed portrait, "Won J. You" in huge Avantt display
   type, one-line hook, scroll-down cue.
2. **Who I Am** — About-me paragraph (blended voice: earnest core from
   the "About me" text, light wit worked in) + a compact stat strip (48,
   5'5", Atlanta, Korean-American, INTJ, Scorpio, divorced/no kids,
   pronouns/orientation as in bio.txt).
3. **Values** — the Values list as a tight marquee or chip grid
   (nonmaterialistic, trustworthy, kind, curious, resilient, etc.).
4. **Life in Motion** — image-led hobbies gallery (motorcycle, travel,
   3D printing) with short captions pulling from Fun Facts /
   Accomplishments (flying-trapeze flip, 14 countries traveled, TKD
   black belt, Mensa, professorships at GSU and SCAD, the patent).
5. **The Furry Crew** — pets section. Leads with the two Sumie
   ink-painting portraits as a distinctive personal-art accent, backed
   by the genuine smiling photo with the dog as the warmth anchor.
   Copy: 2 cats, 1 dog, 1 leopard gecko.
6. **Fast Facts** — a punchier ticker/marquee pulling one-liners from
   the Reddit Post section verbatim-ish ("fit short king," "walking
   contradiction," the Hello Kitty Gundam build, Wikipedia holes,
   sans-serif fonts + melancholy playlists). This is where the humor
   concentrates so the rest of the page can stay earnest.
7. **What I'm Looking For** — the "What's my type" text, direct, no
   dilution. Not a bullet checklist — keep it in paragraph form as
   written.
8. **Get In Touch** — email + Discord handle, styled like Won-main's
   contact section (`CallMeSection` / `LetConnectSection` pattern:
   large type, simple two-line contact block).

No navigation chrome, no multi-page routing — it's one page, top to
bottom, exactly the "pick the medium you can finish in an evening"
model the research favors.

## Photo manifest

Curated set, copied into `assets/img/` at build time (not referenced
from the original `dating-profile/assets` path, so the site is
self-contained):

| Use | Source file | Notes |
| --- | --- | --- |
| Hero | `me/Won_Jan2024-125.jpg` | B&W studio portrait, both tattoo sleeves visible |
| Who I Am accent | `me/won-small.jpg` | Clean headshot, blazer/turtleneck |
| Section break | `me/A32I9778.jpg` | Street portrait, editorial, full body |
| Life in Motion — motorcycle | `hobbies/motorcycle.jpg` | B&W, on the Indian |
| Life in Motion — motorcycle 2 | `hobbies/Won_Jan2024-77.jpg` | Leather jacket + helmet, moody color |
| Life in Motion — travel | `me/rome-pose.jpg` | Colosseum, ties to "14 countries" |
| Life in Motion — 3D printing | `3d prints/IMG_0518.JPG` | Transformers display |
| Life in Motion — 3D printing 2 | `3d prints/darthvader.jpg` | Designer-style Vader/Stormtrooper figures |
| Furry Crew — illustration | `pets/cats-sumie.jpg` | Ink-wash portrait of the two cats |
| Furry Crew — illustration | `pets/goldie-sumie.jpg` | Ink-wash portrait of the dog |
| Furry Crew — warmth anchor | `pets/Won_Jan2024-16.jpg` | Genuine smile, crouched with the dog |

11 photos total. Everything else in the four source folders is left
unused for this pass — this is a deliberate curation, not the full
library. Swaps are cheap to make after the first draft is visible.

## Visual system (ported from Won-main, not copied wholesale)

Reuse the *tokens and motion vocabulary*, not the Next.js/Zustand/Lenis-router
infrastructure — this is a static one-pager, not a multi-route app.

**Color** (from `Won-main/src/styles/_colors.scss`), as plain CSS custom
properties on `:root`:

```
--almost-black:   #0a0a0a   (page background)
--warm-sand:      #FEE9CE   (primary text)
--peach-cream:    #FFF3E2   (secondary text / highlights)
--coral-red:      #EF5143   (primary accent — links, underlines, CTA)
--sunset-orange:  #FFB261   (secondary accent)
--dark-grey:      #4E4E4E   (muted text)
```

**Type**: Avantt (Medium 500 / Bold 700 / ExtraBold 800), loaded via
`@font-face` from the woff2 files already licensed for Won J. You's own
use, copied from `Won-main/src/app/fonts/`. Huge fluid headline sizes
using `clamp()`/`vw` in place of Won-main's SCSS `desktop-vw()` mixin.

**Layout**: same responsive column logic — 12 columns desktop / 8
tablet / 4 mobile, consistent margin and gutter — reimplemented as
plain CSS grid with custom properties instead of the SCSS `_layout.scss`
map.

**Motion** (via GSAP + ScrollTrigger, Lenis for scroll feel):

- Line-reveal on headings: text masked and translated up into view on
  scroll (Won-main's `.lineParent`/`.lineChild` pattern).
- Word-mask gradient fill on a few key phrases (Won-main's
  `.word-mask` gradient-clip-text effect).
- Scroll-triggered image reveals (clip-path or scale-in) for the
  Life in Motion / Furry Crew photos.
- A simple horizontal marquee for the Fast Facts section.

Explicitly **not** ported: custom cursor, page-transition router,
Zustand stores, video-mask sections, cookie-consent banner, analytics —
none of that serves a single static page with no other routes.

## Tech architecture

Plain static site, no framework, no build step:

```
development/
  index.html
  styles.css
  script.js
  assets/
    img/        (the 11 curated photos, optimized)
    fonts/      (Avantt woff2 files)
```

- GSAP + Lenis loaded as small dependencies (via npm + a bundler-free
  `<script type="module">` import, or vendored — decide at
  implementation time).
- No server, no routing, no analytics, no forms — contact is a plain
  `mailto:` link and the Discord handle as text.
- Deployable as a straight file copy to any static host (Netlify, S3,
  GitHub Pages).

## Out of scope

- Multi-page structure, navigation menu, legal pages.
- Backend/contact form, analytics/consent banner.
- Using the AI-generated (Gemini) portrait or the full photo library —
  only the curated 11.
- Matching Won-main's exact component architecture (Next.js
  modules/signals/stores) — token/motion parity only.

## Open assumptions (flag if wrong)

- Public-safe content: full name, age, city-level location, and the
  Reddit-post-derived one-liners are fine to publish as-is, since the
  bio doc itself already contains a version written for public Reddit
  posting.
- Contact is `cultofgeek@gmail.com` + Discord `@wrathka` (superseding
  the earlier "studio email" option from the brainstorming Q&A).
