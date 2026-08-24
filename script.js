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
