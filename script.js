// --- Reveal-all fallback: forces every scroll-animated element into its
// final visible state. Used both when prefers-reduced-motion is on and as
// a safety net if the GSAP/ScrollTrigger setup below throws for any reason,
// so a runtime error or a disabled/failed animation library never leaves
// the hero heading or gallery photos permanently hidden. ---
function revealAll() {
  document.querySelectorAll('.reveal-line__inner').forEach((el) => {
    el.style.transform = 'translateY(0%)';
  });
  document.querySelectorAll('.reveal-img img').forEach((img) => {
    img.style.clipPath = 'inset(0 0 0% 0)';
  });
  document.querySelectorAll('.word-mask').forEach((el) => {
    el.style.backgroundPositionX = '0%';
  });
}

try {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  gsap.registerPlugin(ScrollTrigger);

  // --- Smooth scroll (Lenis), synced to GSAP's ticker ---
  // Lenis is a scroll mechanism, not a decorative motion effect, so it
  // keeps running under prefers-reduced-motion; only the GSAP reveal/scrub
  // animations below are skipped for that preference.
  const lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  if (prefersReducedMotion) {
    revealAll();
  } else {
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
  }
} catch (err) {
  // If anything above throws (e.g. a vendor script failed to load),
  // never leave the page permanently hidden.
  console.error('Animation setup failed, revealing content statically:', err);
  revealAll();
}
