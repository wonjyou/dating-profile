# Won J. You Dating Profile Site — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page, long-scroll static "date-me" site for Won J. You, reusing the Won-main design language (Avantt type, warm-sand/coral-red palette, GSAP/Lenis scroll motion) without its Next.js/Zustand infrastructure.

**Architecture:** Plain static HTML/CSS/JS, no framework, no build step for deployment. Vendored GSAP + ScrollTrigger + Lenis (installed once via npm, their dist files copied into `assets/vendor/` and committed — the deployed site is a pure file copy with zero runtime build). One `index.html` with eight `<section>`s, one `styles.css`, one `script.js` for the shared motion system.

**Tech Stack:** HTML5, CSS3 (custom properties, CSS Grid), vanilla JS, GSAP 3 + ScrollTrigger, Lenis (smooth scroll). Self-hosted Avantt webfont. No server, no framework, no analytics.

**Spec:** `docs/superpowers/specs/2026-08-24-dating-profile-site-design.md`

## Global Constraints

- Site is a **static file tree only** — `index.html`, `styles.css`, `script.js`, `assets/` — deployable by copying files to any static host. No server, no API, no build step at deploy time.
- No framework (no React/Next.js), no Zustand, no custom cursor, no page-transition router, no analytics, no cookie banner, no contact form/backend — contact is a plain `mailto:` link and Discord handle as text.
- Color tokens (exact hex, from the spec): `--almost-black:#0a0a0a`, `--warm-sand:#FEE9CE`, `--peach-cream:#FFF3E2`, `--coral-red:#EF5143`, `--sunset-orange:#FFB261`, `--dark-grey:#4E4E4E`.
- Font: Avantt (Medium 500 / Bold 700 / ExtraBold 800), self-hosted via `@font-face` from woff2 files copied from `Won-main/src/app/fonts/`. No external font CDN.
- Layout: 12 columns desktop / 8 tablet (≤1199px) / 4 mobile (≤767px), margin 20px desktop/tablet, 16px mobile, gap 20px desktop/tablet, 16px mobile — matching Won-main's `_layout.scss` values.
- Only the 11 curated photos from the spec's manifest are used, copied into `assets/img/` under the destination names defined in Task 2 — never reference the original `dating-profile/assets/photos` path from the site.
- Copy is sourced from `data/bio.txt` (path relative to the `dating-profile` project root, i.e. `../../data/bio.txt` from `development/`) — quoted/adapted per the spec's blended-voice direction, never invented facts.
- Every task's HTML must nest inside the section IDs fixed in Task 1: `#hero`, `#who-i-am`, `#values`, `#life-in-motion`, `#furry-crew`, `#fast-facts`, `#looking-for`, `#contact`. Do not rename these.
- Verification in this plan is grep/structure-based (`grep`, `node --check`) plus a final manual browser pass — there is no application logic to unit test, so no test framework is introduced.

---

## Task 1: Project scaffold, design tokens, and vendored motion libraries

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `script.js`
- Create: `.gitignore`
- Create: `assets/fonts/Avantt-Medium.woff2`, `assets/fonts/Avantt-Bold.woff2`, `assets/fonts/Avantt-ExtraBold.woff2`
- Create: `assets/vendor/gsap.min.js`, `assets/vendor/ScrollTrigger.min.js`, `assets/vendor/lenis.min.js`
- Create: `package.json` (npm used only to fetch vendor libs; not required at deploy time)

**Interfaces:**
- Produces: CSS custom properties `--almost-black`, `--warm-sand`, `--peach-cream`, `--coral-red`, `--sunset-orange`, `--dark-grey`, `--font-avantt`, `--layout-margin`, `--layout-gap`, `--layout-columns` on `:root`.
- Produces: `.grid` (CSS Grid container using the layout tokens), `.section` (shared vertical padding), `.reveal-line` / `.reveal-line__inner` (heading reveal hook, wired in Task 11), `.reveal-img` (image reveal hook, wired in Task 11), `.word-mask` (gradient-fill text hook, wired in Task 11) — later tasks use these class names as-is.
- Produces: `index.html` skeleton with empty `<section id="hero">` ... `<section id="contact">` (8 sections, in that order), fonts and `styles.css` linked in `<head>`, `assets/vendor/*.js` and `script.js` loaded at the end of `<body>` with `defer`.

- [ ] **Step 1: Create the project directories and `.gitignore`**

```bash
mkdir -p assets/fonts assets/img assets/vendor
cat > .gitignore <<'EOF'
node_modules/
.DS_Store
EOF
```

- [ ] **Step 2: Copy the Avantt font files**

```bash
cp "C:/Web/Professional/WonJYou/Education Site/Development/Won-main/src/app/fonts/Avantt-Medium.woff2" assets/fonts/
cp "C:/Web/Professional/WonJYou/Education Site/Development/Won-main/src/app/fonts/Avantt-Bold.woff2" assets/fonts/
cp "C:/Web/Professional/WonJYou/Education Site/Development/Won-main/src/app/fonts/Avantt-ExtraBold.woff2" assets/fonts/
ls assets/fonts/
```

Expected: three `.woff2` files listed.

- [ ] **Step 3: Install and vendor GSAP + ScrollTrigger + Lenis**

```bash
npm init -y
npm install gsap lenis
cp node_modules/gsap/dist/gsap.min.js assets/vendor/gsap.min.js
cp node_modules/gsap/dist/ScrollTrigger.min.js assets/vendor/ScrollTrigger.min.js
cp node_modules/lenis/dist/lenis.min.js assets/vendor/lenis.min.js
ls assets/vendor/
```

Expected: `gsap.min.js`, `ScrollTrigger.min.js`, `lenis.min.js` all present and non-empty (`wc -c assets/vendor/*.js` each > 1000 bytes).

- [ ] **Step 4: Write `styles.css` — reset, tokens, grid, base type**

```css
/* ---- Reset ---- */
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
img { max-width: 100%; display: block; }
a { color: inherit; text-decoration: none; }
ul { list-style: none; margin: 0; padding: 0; }

/* ---- Design tokens ---- */
:root {
  --almost-black: #0a0a0a;
  --warm-sand: #FEE9CE;
  --peach-cream: #FFF3E2;
  --coral-red: #EF5143;
  --sunset-orange: #FFB261;
  --dark-grey: #4E4E4E;

  --layout-margin: 20px;
  --layout-gap: 20px;
  --layout-columns: 12;
}

@media (max-width: 1199px) {
  :root { --layout-columns: 8; }
}
@media (max-width: 767px) {
  :root { --layout-margin: 16px; --layout-gap: 16px; --layout-columns: 4; }
}

/* ---- Fonts ---- */
@font-face {
  font-family: 'Avantt';
  src: url('assets/fonts/Avantt-Medium.woff2') format('woff2');
  font-weight: 500;
  font-display: swap;
}
@font-face {
  font-family: 'Avantt';
  src: url('assets/fonts/Avantt-Bold.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: 'Avantt';
  src: url('assets/fonts/Avantt-ExtraBold.woff2') format('woff2');
  font-weight: 800;
  font-display: swap;
}

:root {
  --font-avantt: 'Avantt', system-ui, -apple-system, 'Segoe UI', sans-serif;
}

body {
  background-color: var(--almost-black);
  color: var(--warm-sand);
  font-family: var(--font-avantt);
  font-weight: 500;
  -webkit-font-smoothing: antialiased;
  min-height: 100vh;
}

h1, h2, h3 {
  font-weight: 800;
  margin: 0;
  line-height: 1.05;
}

p {
  margin: 0;
  line-height: 1.5;
  color: var(--peach-cream);
}

/* ---- Layout ---- */
.grid {
  display: grid;
  grid-template-columns: repeat(var(--layout-columns), minmax(0, 1fr));
  column-gap: var(--layout-gap);
  width: 100%;
  max-width: 1600px;
  margin-inline: auto;
  padding-inline: var(--layout-margin);
}

.section {
  padding-block: clamp(48px, 8vw, 120px);
}

/* ---- Motion hooks (animated in Task 11) ---- */
.reveal-line { overflow: hidden; }
.reveal-line__inner { display: inline-block; transform: translateY(110%); }

.reveal-img { overflow: hidden; }
.reveal-img img { clip-path: inset(0 0 100% 0); transform: scale(1.08); }

.word-mask {
  background-image: linear-gradient(to right, var(--coral-red) 50%, rgba(239, 81, 67, 0.25) 50%);
  background-size: 200% 100%;
  background-position-x: 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}
```

- [ ] **Step 5: Write `index.html` skeleton**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Won J. You</title>
  <meta name="description" content="Won J. You — Korean-American designer, entrepreneur, and educator based in Atlanta.">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <section id="hero" class="section"></section>
  <section id="who-i-am" class="section"></section>
  <section id="values" class="section"></section>
  <section id="life-in-motion" class="section"></section>
  <section id="furry-crew" class="section"></section>
  <section id="fast-facts" class="section"></section>
  <section id="looking-for" class="section"></section>
  <section id="contact" class="section"></section>

  <script src="assets/vendor/gsap.min.js"></script>
  <script src="assets/vendor/ScrollTrigger.min.js"></script>
  <script src="assets/vendor/lenis.min.js"></script>
  <script src="script.js" defer></script>
</body>
</html>
```

- [ ] **Step 6: Create empty `script.js` and verify structure**

```bash
echo "// motion system wired in Task 11" > script.js
node --check script.js
grep -c '<section' index.html
grep -c 'coral-red' styles.css
```

Expected: `node --check` prints nothing (valid syntax), section count is `8`, coral-red grep count is `≥1`. (The pattern is `coral-red` without the leading `--` — a pattern starting with `--` gets parsed by `grep` as an option flag, not a search term.)

- [ ] **Step 7: Commit**

```bash
git add index.html styles.css script.js .gitignore package.json package-lock.json assets/fonts assets/vendor
git commit -m "Scaffold static site with design tokens and vendored motion libs"
```

---

## Task 2: Curated photo asset pipeline

**Files:**
- Create: `assets/img/hero-portrait.jpg`
- Create: `assets/img/headshot-clean.jpg`
- Create: `assets/img/street-portrait.jpg`
- Create: `assets/img/motorcycle-bw.jpg`
- Create: `assets/img/motorcycle-jacket.jpg`
- Create: `assets/img/travel-rome.jpg`
- Create: `assets/img/3dprint-transformers.jpg`
- Create: `assets/img/3dprint-vader.jpg`
- Create: `assets/img/pets-cats-sumie.jpg`
- Create: `assets/img/pets-dog-sumie.jpg`
- Create: `assets/img/pets-warmth.jpg`

**Interfaces:**
- Produces: the 11 filenames above under `assets/img/`, referenced by exact path from Tasks 3, 6, 7 (`assets/img/<name>.jpg`). No other task adds or renames files here.

- [ ] **Step 1: Copy and rename the curated photos**

```bash
SRC="C:/Web/Personal Projects/dating-profile/assets/photos"
cp "$SRC/me/Won_Jan2024-125.jpg" assets/img/hero-portrait.jpg
cp "$SRC/me/won-small.jpg" assets/img/headshot-clean.jpg
cp "$SRC/me/A32I9778.jpg" assets/img/street-portrait.jpg
cp "$SRC/hobbies/motorcycle.jpg" assets/img/motorcycle-bw.jpg
cp "$SRC/hobbies/Won_Jan2024-77.jpg" assets/img/motorcycle-jacket.jpg
cp "$SRC/me/rome-pose.jpg" assets/img/travel-rome.jpg
cp "$SRC/3d prints/IMG_0518.JPG" assets/img/3dprint-transformers.jpg
cp "$SRC/3d prints/darthvader.jpg" assets/img/3dprint-vader.jpg
cp "$SRC/pets/cats-sumie.jpg" assets/img/pets-cats-sumie.jpg
cp "$SRC/pets/goldie-sumie.jpg" assets/img/pets-dog-sumie.jpg
cp "$SRC/pets/Won_Jan2024-16.jpg" assets/img/pets-warmth.jpg
```

- [ ] **Step 2: Verify all 11 files are present**

```bash
ls assets/img/ | wc -l
ls assets/img/
```

Expected: `11`, and the listing matches exactly the 11 filenames above.

- [ ] **Step 3: Commit**

```bash
git add assets/img
git commit -m "Add curated photo set"
```

---

## Task 3: Hero section

**Files:**
- Modify: `index.html` (`<section id="hero">`)
- Modify: `styles.css` (append `#hero` rules)

**Interfaces:**
- Consumes: `.grid`, `.section`, `.reveal-line`/`.reveal-line__inner` from Task 1; `assets/img/hero-portrait.jpg` from Task 2.
- Produces: no new shared classes; `#hero` styling is section-scoped.

- [ ] **Step 1: Replace the `#hero` section markup in `index.html`**

```html
<section id="hero" class="section hero">
  <div class="hero__bg">
    <img src="assets/img/hero-portrait.jpg" alt="Won J. You, portrait">
  </div>
  <div class="grid hero__content">
    <h1 class="reveal-line hero__name">
      <span class="reveal-line__inner">Won J. You</span>
    </h1>
    <p class="hero__hook">
      Korean-American designer, entrepreneur, and educator. Twenty years of
      making things on the internet — now making a little more room for
      real life.
    </p>
    <a class="hero__scroll" href="#who-i-am" aria-label="Scroll to Who I Am">Scroll ↓</a>
  </div>
</section>
```

- [ ] **Step 2: Add `#hero` styles to `styles.css`**

```css
.hero {
  position: relative;
  min-height: 100svh;
  display: flex;
  align-items: flex-end;
  padding-block: clamp(32px, 6vw, 80px);
  overflow: hidden;
}

.hero__bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero__bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  filter: brightness(0.55);
}

.hero__content {
  position: relative;
  z-index: 1;
  grid-column: 1 / -1;
}

.hero__name {
  font-size: clamp(3rem, 10vw, 8rem);
  color: var(--warm-sand);
}

.hero__hook {
  max-width: 42ch;
  margin-top: 1.5rem;
  font-size: clamp(1rem, 1.4vw, 1.25rem);
  color: var(--peach-cream);
}

.hero__scroll {
  display: inline-block;
  margin-top: 2.5rem;
  font-weight: 700;
  color: var(--coral-red);
  border-bottom: 1px solid var(--coral-red);
}
```

- [ ] **Step 3: Verify**

```bash
grep -q 'hero-portrait.jpg' index.html && echo OK_IMG
grep -q 'reveal-line__inner">Won J. You' index.html && echo OK_HEADING
grep -q '.hero__name' styles.css && echo OK_CSS
```

Expected: all three `OK_*` lines printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build hero section"
```

---

## Task 4: Who I Am section

**Files:**
- Modify: `index.html` (`<section id="who-i-am">`)
- Modify: `styles.css` (append `#who-i-am` rules)

**Interfaces:**
- Consumes: `.grid`, `.section`, `.reveal-line`/`.reveal-line__inner`, `.word-mask` from Task 1; `assets/img/headshot-clean.jpg` from Task 2.

- [ ] **Step 1: Replace the `#who-i-am` section markup**

```html
<section id="who-i-am" class="section who-i-am">
  <div class="grid">
    <h2 class="reveal-line who-i-am__heading">
      <span class="reveal-line__inner">Who I Am</span>
    </h2>

    <div class="who-i-am__body">
      <img class="who-i-am__portrait" src="assets/img/headshot-clean.jpg" alt="Won, headshot">

      <div class="who-i-am__text">
        <p>
          I'm a Korean-American designer, entrepreneur, and educator who has
          spent the better part of 20 years making things on the internet.
          These days, I'm trying to spend a little less time staring at
          screens and a little more time <span class="word-mask">actually living</span>.
        </p>
        <p>
          I'm endlessly curious and have a few hobbies. I enjoy riding my
          motorcycle, hiking scenic nature trails, baking sourdough, 3D
          printing, traveling, watching movies, playing chess, and
          appreciating art and taking photos. I love good food, wandering
          around unfamiliar cities, hole-in-the-wall restaurants, museums,
          and trips that have just enough planning to keep them from
          becoming disasters.
        </p>
        <p>
          I've lived in a few different cities — Seoul, Chicago, New York,
          LA, and now Atlanta — and traveled enough to know there's still a
          ridiculous amount of the world I haven't seen. Personality-wise,
          I'm curious, independent, creative, affectionate, occasionally
          sarcastic, and probably more sentimental than I initially let on.
        </p>
      </div>
    </div>

    <ul class="who-i-am__stats">
      <li>48</li>
      <li>5'5&Prime; (165cm)</li>
      <li>Atlanta, GA</li>
      <li>Korean-American</li>
      <li>INTJ</li>
      <li>Scorpio</li>
      <li>Divorced, no kids</li>
      <li>He/him &middot; Straight</li>
    </ul>
  </div>
</section>
```

- [ ] **Step 2: Add `#who-i-am` styles**

```css
.who-i-am__heading {
  grid-column: 1 / -1;
  font-size: clamp(2rem, 5vw, 4rem);
  margin-bottom: 2.5rem;
}

.who-i-am__body {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: minmax(200px, 320px) 1fr;
  gap: var(--layout-gap);
  align-items: start;
}

.who-i-am__portrait {
  border-radius: 4px;
  object-fit: cover;
  aspect-ratio: 3 / 4;
}

.who-i-am__text {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  font-size: clamp(1rem, 1.3vw, 1.15rem);
}

.who-i-am__stats {
  grid-column: 1 / -1;
  margin-top: 3rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  font-weight: 700;
  color: var(--sunset-orange);
}

.who-i-am__stats li::after {
  content: '';
}

@media (max-width: 767px) {
  .who-i-am__body {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Verify**

```bash
grep -q 'headshot-clean.jpg' index.html && echo OK_IMG
grep -q 'who-i-am__stats' index.html && echo OK_STATS
grep -q '.who-i-am__body' styles.css && echo OK_CSS
```

Expected: all three `OK_*` lines printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build Who I Am section"
```

---

## Task 5: Values section

**Files:**
- Modify: `index.html` (`<section id="values">`)
- Modify: `styles.css` (append `#values` rules)

**Interfaces:**
- Consumes: `.grid`, `.section`, `.reveal-line`/`.reveal-line__inner` from Task 1.

- [ ] **Step 1: Replace the `#values` section markup**

```html
<section id="values" class="section values">
  <div class="grid">
    <h2 class="reveal-line values__heading">
      <span class="reveal-line__inner">What I Value</span>
    </h2>
    <ul class="values__chips">
      <li>Nonmaterialistic</li>
      <li>Trustworthy</li>
      <li>Intelligent</li>
      <li>Kind</li>
      <li>Healthy</li>
      <li>Positive</li>
      <li>Loving</li>
      <li>Thoughtful</li>
      <li>Patient</li>
      <li>Resilient</li>
      <li>Pretty, but not obsessed with looks or trends</li>
    </ul>
  </div>
</section>
```

- [ ] **Step 2: Add `#values` styles**

```css
.values__heading {
  grid-column: 1 / -1;
  font-size: clamp(2rem, 5vw, 4rem);
  margin-bottom: 2rem;
}

.values__chips {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.values__chips li {
  border: 1px solid var(--warm-sand);
  border-radius: 999px;
  padding: 0.6rem 1.25rem;
  font-weight: 700;
  font-size: clamp(0.9rem, 1.1vw, 1.05rem);
  color: var(--warm-sand);
}
```

- [ ] **Step 3: Verify**

```bash
grep -c '<li>' index.html
grep -q '.values__chips' styles.css && echo OK_CSS
```

Expected: `<li>` count includes the 8 from Who I Am plus 11 here (≥19 total at this point in the plan); `OK_CSS` printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build Values section"
```

---

## Task 6: Life in Motion section

**Files:**
- Modify: `index.html` (`<section id="life-in-motion">`)
- Modify: `styles.css` (append `#life-in-motion` rules)

**Interfaces:**
- Consumes: `.grid`, `.section`, `.reveal-line`/`.reveal-line__inner`, `.reveal-img` from Task 1; `assets/img/{motorcycle-bw,motorcycle-jacket,travel-rome,3dprint-transformers,3dprint-vader}.jpg` and `assets/img/street-portrait.jpg` from Task 2.

- [ ] **Step 1: Replace the `#life-in-motion` section markup**

```html
<section id="life-in-motion" class="section life">
  <div class="grid">
    <h2 class="reveal-line life__heading">
      <span class="reveal-line__inner">Life in Motion</span>
    </h2>
    <p class="life__kicker">
      Flying trapeze (with an actual flip), a Tae Kwon Do black belt, two
      professorships, one patent, and a Mensa card I never use.
    </p>

    <figure class="reveal-img life__item life__item--wide">
      <img src="assets/img/street-portrait.jpg" alt="Won on a city street">
    </figure>

    <figure class="reveal-img life__item">
      <img src="assets/img/motorcycle-bw.jpg" alt="Won on his motorcycle">
      <figcaption>Two wheels, wherever there's a road worth taking.</figcaption>
    </figure>

    <figure class="reveal-img life__item">
      <img src="assets/img/motorcycle-jacket.jpg" alt="Won in a leather jacket, holding a helmet">
      <figcaption>Rides are mostly for the quiet.</figcaption>
    </figure>

    <figure class="reveal-img life__item">
      <img src="assets/img/travel-rome.jpg" alt="Won at the Colosseum in Rome">
      <figcaption>14 countries in, and still not done.</figcaption>
    </figure>

    <figure class="reveal-img life__item">
      <img src="assets/img/3dprint-transformers.jpg" alt="3D-printed Transformers figures">
      <figcaption>The newest obsession: 3D printing.</figcaption>
    </figure>

    <figure class="reveal-img life__item">
      <img src="assets/img/3dprint-vader.jpg" alt="3D-printed Star Wars figures">
      <figcaption>It escalates quickly.</figcaption>
    </figure>
  </div>
</section>
```

- [ ] **Step 2: Add `#life-in-motion` styles**

```css
.life__heading {
  grid-column: 1 / -1;
  font-size: clamp(2rem, 5vw, 4rem);
}

.life__kicker {
  grid-column: 1 / -1;
  max-width: 60ch;
  margin-top: 1rem;
  margin-bottom: 2.5rem;
  color: var(--peach-cream);
}

.life__item {
  grid-column: span 4;
  margin: 0 0 var(--layout-gap);
}

.life__item--wide {
  grid-column: span 6;
}

.life__item img {
  width: 100%;
  height: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: 4px;
}

.life__item--wide img {
  aspect-ratio: 3 / 2;
}

.life__item figcaption {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: var(--sunset-orange);
  font-weight: 700;
}

@media (max-width: 1199px) {
  .life__item { grid-column: span 4; }
  .life__item--wide { grid-column: span 8; }
}

@media (max-width: 767px) {
  .life__item, .life__item--wide { grid-column: 1 / -1; }
}
```

- [ ] **Step 3: Verify**

```bash
grep -c 'life__item' index.html
grep -q '3dprint-vader.jpg' index.html && echo OK_IMG
```

Expected: `life__item` count `≥6`; `OK_IMG` printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build Life in Motion section"
```

---

## Task 7: The Furry Crew section

**Files:**
- Modify: `index.html` (`<section id="furry-crew">`)
- Modify: `styles.css` (append `#furry-crew` rules)

**Interfaces:**
- Consumes: `.grid`, `.section`, `.reveal-line`/`.reveal-line__inner`, `.reveal-img` from Task 1; `assets/img/{pets-cats-sumie,pets-dog-sumie,pets-warmth}.jpg` from Task 2.

- [ ] **Step 1: Replace the `#furry-crew` section markup**

```html
<section id="furry-crew" class="section furry">
  <div class="grid">
    <h2 class="reveal-line furry__heading">
      <span class="reveal-line__inner">The Furry Crew</span>
    </h2>
    <p class="furry__body">
      Two cats, one dog, one leopard gecko. I wouldn't call myself an
      animal person — I just seem to keep ending up surrounded by fur (and
      one very unbothered gecko).
    </p>

    <figure class="reveal-img furry__item">
      <img src="assets/img/pets-warmth.jpg" alt="Won smiling, crouched with his dog">
    </figure>
    <figure class="reveal-img furry__item">
      <img src="assets/img/pets-cats-sumie.jpg" alt="Ink-wash painting of the two cats">
      <figcaption>The cats, painted.</figcaption>
    </figure>
    <figure class="reveal-img furry__item">
      <img src="assets/img/pets-dog-sumie.jpg" alt="Ink-wash painting of the dog">
      <figcaption>The dog, painted.</figcaption>
    </figure>
  </div>
</section>
```

- [ ] **Step 2: Add `#furry-crew` styles**

```css
.furry__heading {
  grid-column: 1 / -1;
  font-size: clamp(2rem, 5vw, 4rem);
}

.furry__body {
  grid-column: 1 / -1;
  max-width: 60ch;
  margin: 1rem 0 2.5rem;
  color: var(--peach-cream);
}

.furry__item {
  grid-column: span 4;
  margin: 0 0 var(--layout-gap);
}

.furry__item img {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: 4px;
  background: var(--peach-cream);
}

.furry__item figcaption {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: var(--sunset-orange);
  font-weight: 700;
}

@media (max-width: 767px) {
  .furry__item { grid-column: 1 / -1; }
}
```

- [ ] **Step 3: Verify**

```bash
grep -c 'furry__item' index.html
grep -q 'pets-warmth.jpg' index.html && echo OK_IMG
```

Expected: `furry__item` count `≥3`; `OK_IMG` printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build The Furry Crew section"
```

---

## Task 8: Fast Facts marquee section

**Files:**
- Modify: `index.html` (`<section id="fast-facts">`)
- Modify: `styles.css` (append `#fast-facts` rules)

**Interfaces:**
- Consumes: `.grid`, `.section` from Task 1.
- Produces: `.marquee`/`.marquee__track` classes, self-contained pure-CSS animation (no dependency on Task 11's JS).

- [ ] **Step 1: Replace the `#fast-facts` section markup**

Note the track content is duplicated once so the CSS loop is seamless.

```html
<section id="fast-facts" class="section fast-facts">
  <div class="marquee">
    <div class="marquee__track">
      <span>Fit short king.</span>
      <span>Walking contradiction.</span>
      <span>Tattoo sleeves, but not really a tattoo person.</span>
      <span>INTJ who apparently doesn't read as an introvert.</span>
      <span>Favorite recent build: a Hello Kitty Gundam.</span>
      <span>Falls down Wikipedia holes regularly.</span>
      <span>Tech optimist. Retrofuturist.</span>
      <span>Sans-serif fonts, melancholy playlists, and my motorcycle.</span>
    </div>
    <div class="marquee__track" aria-hidden="true">
      <span>Fit short king.</span>
      <span>Walking contradiction.</span>
      <span>Tattoo sleeves, but not really a tattoo person.</span>
      <span>INTJ who apparently doesn't read as an introvert.</span>
      <span>Favorite recent build: a Hello Kitty Gundam.</span>
      <span>Falls down Wikipedia holes regularly.</span>
      <span>Tech optimist. Retrofuturist.</span>
      <span>Sans-serif fonts, melancholy playlists, and my motorcycle.</span>
    </div>
  </div>
</section>
```

- [ ] **Step 2: Add `#fast-facts` / `.marquee` styles**

```css
.fast-facts {
  overflow: hidden;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.marquee {
  display: flex;
  width: 100%;
}

.marquee__track {
  display: flex;
  flex-shrink: 0;
  gap: 3rem;
  padding-right: 3rem;
  animation: marquee 32s linear infinite;
  white-space: nowrap;
}

.marquee__track span {
  font-size: clamp(1.25rem, 3vw, 2.5rem);
  font-weight: 800;
  color: var(--warm-sand);
}

.marquee__track span:nth-child(odd) {
  color: var(--coral-red);
}

@keyframes marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-100%); }
}

@media (prefers-reduced-motion: reduce) {
  .marquee__track { animation: none; }
}
```

- [ ] **Step 3: Verify**

```bash
grep -c 'marquee__track' index.html
grep -q '@keyframes marquee' styles.css && echo OK_CSS
```

Expected: `marquee__track` count `2`; `OK_CSS` printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build Fast Facts marquee section"
```

---

## Task 9: What I'm Looking For section

**Files:**
- Modify: `index.html` (`<section id="looking-for">`)
- Modify: `styles.css` (append `#looking-for` rules)

**Interfaces:**
- Consumes: `.grid`, `.section`, `.reveal-line`/`.reveal-line__inner`, `.word-mask` from Task 1.

- [ ] **Step 1: Replace the `#looking-for` section markup**

```html
<section id="looking-for" class="section looking-for">
  <div class="grid">
    <h2 class="reveal-line looking-for__heading">
      <span class="reveal-line__inner">What I'm Looking For</span>
    </h2>
    <div class="looking-for__body">
      <p>
        I'm looking for someone kind, emotionally mature, curious about the
        world, and capable of both being silly and having a genuinely good
        conversation. Someone who has her own interests and life but wants
        to build something together if the chemistry is right.
      </p>
      <p>
        I'm not looking for perfection, but <span class="word-mask">physical attraction is
        important</span> to me. I'm a short man but I've dated women taller than
        me, so height isn't an issue. I'm relatively fit, so I'd prefer my
        partner also be in good shape. I'm looking for that rare
        combination of attraction, friendship, kindness, and ease — the
        person you can travel halfway around the world with and still enjoy
        sitting next to at the airport when your flight gets delayed six
        hours.
      </p>
      <p>
        I'm divorced with no kids, so I'm not looking to get married again
        unless we plan to have children together — otherwise I think a
        couple can be committed without the formality of a marriage
        certificate. At my age, I'm still open to having kids, but it's not
        a must-have anymore.
      </p>
    </div>
  </div>
</section>
```

- [ ] **Step 2: Add `#looking-for` styles**

```css
.looking-for__heading {
  grid-column: 1 / -1;
  font-size: clamp(2rem, 5vw, 4rem);
  margin-bottom: 2rem;
}

.looking-for__body {
  grid-column: 1 / -1;
  max-width: 68ch;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  font-size: clamp(1rem, 1.3vw, 1.15rem);
}
```

- [ ] **Step 3: Verify**

```bash
grep -q 'looking-for__body' index.html && echo OK_BODY
grep -q '.looking-for__body' styles.css && echo OK_CSS
```

Expected: both `OK_*` lines printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build What I'm Looking For section"
```

---

## Task 10: Get In Touch section

**Files:**
- Modify: `index.html` (`<section id="contact">`)
- Modify: `styles.css` (append `#contact` rules)

**Interfaces:**
- Consumes: `.grid`, `.section`, `.reveal-line`/`.reveal-line__inner` from Task 1.

- [ ] **Step 1: Replace the `#contact` section markup**

```html
<section id="contact" class="section contact">
  <div class="grid">
    <h2 class="reveal-line contact__heading">
      <span class="reveal-line__inner">Get In Touch</span>
    </h2>
    <p class="contact__body">
      If any of this sounds like your kind of person, say hello.
    </p>
    <ul class="contact__links">
      <li>
        <a href="mailto:cultofgeek@gmail.com">cultofgeek@gmail.com</a>
      </li>
      <li>
        <span class="contact__discord">Discord: @wrathka</span>
      </li>
    </ul>
  </div>
</section>
```

- [ ] **Step 2: Add `#contact` styles**

```css
.contact {
  padding-bottom: clamp(80px, 12vw, 160px);
}

.contact__heading {
  grid-column: 1 / -1;
  font-size: clamp(2rem, 5vw, 4rem);
}

.contact__body {
  grid-column: 1 / -1;
  margin: 1rem 0 2rem;
  max-width: 50ch;
}

.contact__links {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  font-weight: 800;
}

.contact__links a {
  color: var(--coral-red);
  border-bottom: 2px solid transparent;
  transition: border-color 0.2s ease;
}

.contact__links a:hover {
  border-color: var(--coral-red);
}

.contact__discord {
  color: var(--warm-sand);
}
```

- [ ] **Step 3: Verify**

```bash
grep -q 'mailto:cultofgeek@gmail.com' index.html && echo OK_EMAIL
grep -q '@wrathka' index.html && echo OK_DISCORD
```

Expected: both `OK_*` lines printed.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Build Get In Touch section"
```

---

## Task 11: Wire the motion system (Lenis + GSAP ScrollTrigger)

**Files:**
- Modify: `script.js`

**Interfaces:**
- Consumes: `.reveal-line__inner`, `.reveal-img img`, `.word-mask` classes from Task 1 (already present in the DOM from Tasks 3–10); `Lenis`, `gsap`, `ScrollTrigger` globals from the vendored scripts loaded in Task 1's `index.html`.
- Produces: nothing consumed by later tasks — this is the terminal wiring task for motion.

- [ ] **Step 1: Write `script.js`**

```js
gsap.registerPlugin(ScrollTrigger);

// --- Smooth scroll (Lenis), synced to GSAP's ticker ---
const lenis = new Lenis({
  duration: 1.1,
  smoothWheel: true,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// --- Heading line-reveal ---
gsap.utils.toArray('.reveal-line__inner').forEach((el) => {
  gsap.to(el, {
    y: '0%',
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: el,
      start: 'top 85%',
    },
  });
});

// --- Image reveal on scroll ---
gsap.utils.toArray('.reveal-img img').forEach((img) => {
  gsap.fromTo(
    img,
    { clipPath: 'inset(0 0 100% 0)', scale: 1.08 },
    {
      clipPath: 'inset(0 0 0% 0)',
      scale: 1,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: img,
        start: 'top 85%',
      },
    }
  );
});

// --- Word-mask gradient fill, scrubbed with scroll ---
gsap.utils.toArray('.word-mask').forEach((el) => {
  gsap.to(el, {
    backgroundPositionX: '0%',
    ease: 'none',
    scrollTrigger: {
      trigger: el,
      start: 'top 80%',
      end: 'top 40%',
      scrub: true,
    },
  });
});
```

- [ ] **Step 2: Verify syntax and hook presence**

```bash
node --check script.js
grep -q "registerPlugin(ScrollTrigger)" script.js && echo OK_PLUGIN
grep -q "new Lenis(" script.js && echo OK_LENIS
grep -c "reveal-line__inner" index.html
```

Expected: `node --check` prints nothing; `OK_PLUGIN` and `OK_LENIS` printed; `reveal-line__inner` count `≥6` (one per section heading from Tasks 3–10, excluding Fast Facts which has no heading).

- [ ] **Step 3: Manual browser check**

```bash
python -m http.server 8080
```

Open `http://localhost:8080/` in a browser and confirm:
- Section headings ("Who I Am", "Values" heading "What I Value", etc.) slide up into view as you scroll to them, not before.
- Photos in Life in Motion / The Furry Crew clip in from the bottom as they enter the viewport, without a layout jump.
- The "actually living" phrase in Who I Am and the "physical attraction is important" phrase in What I'm Looking For fill with coral-red color as you scroll past them.
- Scrolling feels smooth (Lenis), not the browser's native jump-scroll.
- Stop the server with Ctrl+C when done.

- [ ] **Step 4: Commit**

```bash
git add script.js
git commit -m "Wire GSAP/Lenis motion system for reveals and word-mask"
```

---

## Task 12: Responsive polish and final QA pass

**Files:**
- Modify: `index.html` (add Open Graph/social meta tags)
- Modify: `styles.css` (cross-section responsive fixes found during QA)

**Interfaces:**
- Consumes: all sections and assets from Tasks 1–11. Terminal task — nothing downstream depends on it.

- [ ] **Step 1: Add social preview meta tags to `<head>`**

```html
<meta property="og:title" content="Won J. You">
<meta property="og:description" content="Korean-American designer, entrepreneur, and educator based in Atlanta.">
<meta property="og:image" content="assets/img/hero-portrait.jpg">
<meta property="og:type" content="profile">
```

- [ ] **Step 2: Serve locally and check all three breakpoints**

```bash
python -m http.server 8080
```

In a browser, open `http://localhost:8080/` and use dev-tools device toolbar to check:
- **Desktop (≥1200px):** 12-column grid — Life in Motion / Furry Crew images sit multiple-per-row, no horizontal scrollbar on `<body>`.
- **Tablet (768–1199px):** 8-column grid — sections re-wrap without overlapping text/images.
- **Mobile (≤767px):** 4-column grid — Who I Am portrait+text stacks vertically (per the `@media (max-width: 767px)` rule in Task 4), Life in Motion/Furry Crew images go one-per-row, hero heading doesn't overflow the viewport width.

Fix any overflow or overlap found by adding targeted rules to the relevant section's CSS block in `styles.css` (not a new global override) — record what broke and the fix in the commit message.

- [ ] **Step 3: Full-page structural verification**

```bash
grep -c '<section' index.html
grep -c 'reveal-img' index.html
grep -c 'src="assets/img/' index.html
node --check script.js
```

Expected: `<section` count `8`; `reveal-img` count `≥9` (6 Life in Motion + 3 Furry Crew); `src="assets/img/` reference count `11` (one per curated photo, each used exactly once as an `<img>` — deliberately excludes the `og:image` meta tag added in Step 1, which reuses `hero-portrait.jpg` via `content=`, not `src=`); `node --check` prints nothing.

- [ ] **Step 4: Commit**

```bash
git add index.html styles.css
git commit -m "Add social meta tags and responsive QA fixes"
```
