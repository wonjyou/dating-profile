# Won J. You: a dating profile site

**Live site: [wonjyou.github.io/dating-profile](https://wonjyou.github.io/dating-profile/)**

[![The opening section of the dating profile site](docs/screenshot.png)](https://wonjyou.github.io/dating-profile/)

A single-page, long-scroll "date-me doc": the long-form profile a short dating-app bio links out to. It's written for a public audience, so it can be shared openly or sent straight to a match.

## What's on the page

The page scrolls through these sections in order: the hero, About, Stats, Personality, Hobbies, Receipts, Truths, Prompts, Red Flags, My Type, and a Connect section at the end.

## How it's built

- Plain `index.html`, `styles.css` and `script.js`, with no build step
- [GSAP](https://gsap.com/) with ScrollTrigger for scroll-driven motion, [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling, and [Lottie](https://airbnb.io/lottie/) for the signature and red-flag animations, all vendored in `assets/vendor/`
- The Avantt typeface, self-hosted in `assets/fonts/`

## Run it locally

Serve the folder with any static server, then open the URL it prints:

```sh
npx serve .
```

## Hosting

- **GitHub Pages:** https://wonjyou.github.io/dating-profile/, served from the `master` branch root
- **Main domain:** https://wonjyou.com/dating-profile/, on S3 and CloudFront. See [DEPLOY.md](DEPLOY.md) for that deploy.

The design spec and implementation plan are in [`docs/superpowers/`](docs/superpowers/).
