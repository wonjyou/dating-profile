// --- Reveal-all fallback: forces every scroll-animated element into its
// final visible state. Used both when prefers-reduced-motion is on and as
// a safety net if the GSAP/ScrollTrigger setup below throws for any reason,
// so a runtime error or a disabled/failed animation library never leaves
// the hero heading or gallery photos permanently hidden. ---
function revealAll() {
  document.querySelectorAll('.reveal-line__inner').forEach((el) => {
    el.style.transform = 'translateY(0%)';
    if (el.parentElement) el.parentElement.style.overflow = 'visible';
  });
  document.querySelectorAll('.reveal-img img').forEach((img) => {
    img.style.clipPath = 'inset(0 0 0% 0)';
  });
  document.querySelectorAll('#hobbies img[data-zoom]').forEach((img) => {
    img.style.opacity = '1';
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
    // The parent .reveal-line keeps overflow:hidden only to mask the
    // slide-up during the animation; left on permanently it clips any
    // descender (g, y, p...) that sits below the line box. Switch it to
    // visible once the reveal finishes.
    gsap.utils.toArray('.reveal-line__inner').forEach((el) => {
      gsap.to(el, {
        y: '0%',
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
        },
        onComplete: () => {
          if (el.parentElement) el.parentElement.style.overflow = 'visible';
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

    // --- Hobbies grid: fade in as a batch, in randomized order, once the
    // grid scrolls into view (a single trigger on the section, not one per
    // image — the images are scattered across a tall 9-row grid, so a
    // shared trigger is what lets them read as one randomized reveal
    // instead of animating independently based on each one's own scroll
    // position). ---
    const hobbyImgs = gsap.utils.toArray('#hobbies img[data-zoom]');
    if (hobbyImgs.length) {
      gsap.set(hobbyImgs, { opacity: 0 });
      gsap.to(hobbyImgs, {
        opacity: 1,
        duration: 0.6,
        ease: 'power1.out',
        stagger: { each: 0.05, from: 'random' },
        scrollTrigger: {
          trigger: '#hobbies',
          start: 'top 75%',
        },
      });
    }
  }
} catch (err) {
  // If anything above throws (e.g. a vendor script failed to load),
  // never leave the page permanently hidden.
  console.error('Animation setup failed, revealing content statically:', err);
  revealAll();
}

// --- Hero ticker frame: a continuous marquee running around the perimeter
// of the hero photo frame, adapted from TickerFrame (C:\Web\VibeCoding\
// TickerFrame\index.html) — same top→right→bottom→left path-walking
// technique, but scoped to one element's bounding box via ResizeObserver
// instead of the whole viewport. Wrapped in its own try/catch and gated on
// canvas support so a failure here never affects the rest of the page —
// the frame's coral-red CSS background (styles.css .hero__frame) is the
// static fallback if this can't run. ---
try {
  const frameEl = document.querySelector('.hero__frame');
  const canvas = document.querySelector('.hero__ticker');

  if (frameEl && canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const FRAME = 16;
    const HALF = FRAME / 2;
    const TICKER = '#EF5143'; // var(--coral-red)
    const INK = '#0a0a0a'; // var(--almost-black)
    const FONT_SIZE = 11;
    const LETTER_SPACING = 1.2;
    const PX_PER_SEC = 46;
    const MESSAGE =
      'WON J. YOU · A DATING PROFILE · DESIGNER · EDUCATOR · ENTREPRENEUR · ATLANTA, GA · FULL FRAME, NO CROP · ';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let offset = 0;
    let lastTime = 0;
    let unitWidth = 0;
    let glyphs = [];
    let raf = 0;

    function font() {
      return `700 ${FONT_SIZE}px "Avantt", system-ui, sans-serif`;
    }

    function measureMessage() {
      ctx.font = font();
      glyphs = [];
      let x = 0;
      for (const char of MESSAGE) {
        const w = ctx.measureText(char).width + LETTER_SPACING;
        glyphs.push({ char, width: w });
        x += w;
      }
      unitWidth = x;
    }

    function resize() {
      const rect = frameEl.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      if (width < 1 || height < 1) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureMessage();
      render();
    }

    function perimeter() {
      return 2 * (width + height - 2 * FRAME);
    }

    function pointOnPath(s) {
      const top = width - FRAME;
      const right = height - FRAME;
      const bottom = width - FRAME;
      const left = height - FRAME;
      const p = top + right + bottom + left;
      s = ((s % p) + p) % p;

      if (s < top) {
        return { x: HALF + s, y: HALF, angle: 0 };
      }
      s -= top;
      if (s < right) {
        return { x: width - HALF, y: HALF + s, angle: Math.PI / 2 };
      }
      s -= right;
      if (s < bottom) {
        return { x: width - HALF - s, y: height - HALF, angle: Math.PI };
      }
      s -= bottom;
      return { x: HALF, y: height - HALF - s, angle: -Math.PI / 2 };
    }

    function paintFrame() {
      ctx.fillStyle = TICKER;
      ctx.fillRect(0, 0, width, FRAME);
      ctx.fillRect(width - FRAME, 0, FRAME, height);
      ctx.fillRect(0, height - FRAME, width, FRAME);
      ctx.fillRect(0, 0, FRAME, height);
    }

    function clipToFrame() {
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.rect(FRAME, FRAME, width - FRAME * 2, height - FRAME * 2);
      ctx.clip('evenodd');
    }

    function paintText() {
      if (!unitWidth) return;

      const loop = perimeter();
      const startS = (offset % unitWidth) - unitWidth;
      const copies = Math.ceil((loop - startS) / unitWidth) + 1;

      ctx.save();
      clipToFrame();
      ctx.fillStyle = INK;
      ctx.font = font();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      let s = startS;
      for (let copy = 0; copy < copies; copy++) {
        for (let i = 0; i < glyphs.length; i++) {
          const { char, width: gw } = glyphs[i];
          const center = s + gw / 2;

          if (center > loop + gw) {
            ctx.restore();
            return;
          }
          if (center >= -gw) {
            const pt = pointOnPath(center);
            ctx.save();
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.angle);
            ctx.fillText(char, -gw / 2 + LETTER_SPACING / 2, 0);
            ctx.restore();
          }

          s += gw;
        }
      }
      ctx.restore();
    }

    function render() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      paintFrame();
      paintText();
    }

    function draw(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!reduceMotion.matches) {
        offset += PX_PER_SEC * dt;
      }

      render();
      raf = requestAnimationFrame(draw);
    }

    function start() {
      cancelAnimationFrame(raf);
      lastTime = 0;
      resize();
      raf = requestAnimationFrame(draw);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(frameEl);

    start();
    document.fonts.ready.then(start);
  }
} catch (err) {
  // The hero frame keeps its static coral-red CSS background either way —
  // losing the ticker animation never hides the photo itself.
  console.error('Hero ticker frame failed to start:', err);
}

// --- Hobbies grid lightbox: click any [data-zoom] image to see it larger.
// Plain click/Escape handling — a vanilla-JS stand-in for the Claude Design
// canvas's reactive lightboxSrc state, since this site has no such runtime. ---
try {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');

  if (lightbox && lightboxImg) {
    let closeTimer = null;

    function openLightbox(src, alt) {
      clearTimeout(closeTimer);
      lightbox.classList.remove('is-closing');
      lightboxImg.src = src;
      lightboxImg.alt = alt || 'Enlarged photo';
      lightbox.hidden = false;
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.classList.add('is-closing');
      closeTimer = setTimeout(() => {
        lightbox.hidden = true;
        lightbox.classList.remove('is-closing');
      }, 200);
    }

    document.querySelectorAll('img[data-zoom]').forEach((img) => {
      img.addEventListener('click', () => openLightbox(img.getAttribute('src'), img.getAttribute('alt')));
    });

    lightbox.addEventListener('click', closeLightbox);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }
} catch (err) {
  console.error('Hobbies lightbox failed to initialize:', err);
}

// --- Mobile hamburger menu: toggles the full-screen #mobile-nav drawer. ---
try {
  const toggle = document.getElementById('menu-toggle');
  const closeBtn = document.getElementById('menu-close');
  const drawer = document.getElementById('mobile-nav');

  if (toggle && closeBtn && drawer) {
    let closeTimer = null;

    function openMenu() {
      window.clearTimeout(closeTimer);
      drawer.hidden = false;
      // Force layout before adding the class so the opacity/transform
      // transition actually runs instead of starting from its end state.
      requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('is-open')));
      toggle.setAttribute('aria-expanded', 'true');
    }
    function closeMenu() {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => { drawer.hidden = true; }, 280);
    }

    toggle.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    drawer.querySelectorAll('.mobile-nav__link').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }
} catch (err) {
  console.error('Mobile menu failed to initialize:', err);
}

// --- Signature Lottie: plays the hand-drawn signature stroke once, the
// first time it scrolls into view. The static signature-coral.svg stays
// in the DOM as the immediate fallback (shown if lottie-web fails to load,
// or by default until the animation is ready) and is only hidden once the
// animation is confirmed running. ---
try {
  const container = document.getElementById('signature-lottie');
  const fallback = document.getElementById('signature-fallback');

  if (container && fallback && window.lottie) {
    const anim = window.lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      path: 'assets/lottie/signature.json',
    });

    anim.addEventListener('DOMLoaded', () => {
      fallback.style.display = 'none';

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        anim.goToAndStop(anim.totalFrames - 1, true);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              anim.play();
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      observer.observe(container);
    });

    anim.addEventListener('data_failed', () => {
      // fallback img stays visible — nothing to do
    });
  }
} catch (err) {
  console.error('Signature lottie failed to initialize:', err);
}

// --- Red flag Lottie: loops continuously once it first scrolls into
// view. Uses inline animationData (window.RED_FLAG_LOTTIE_DATA, loaded
// via assets/lottie/red-flag.data.js) rather than lottie's path-based
// XHR loader, so it doesn't depend on a network fetch succeeding. ---
try {
  const container = document.getElementById('redflag-lottie');

  if (container && window.lottie && window.RED_FLAG_LOTTIE_DATA) {
    const anim = window.lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: false,
      animationData: window.RED_FLAG_LOTTIE_DATA,
    });

    anim.addEventListener('DOMLoaded', () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        anim.goToAndStop(anim.totalFrames - 1, true);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              anim.play();
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      observer.observe(container);
    });
  }
} catch (err) {
  console.error('Red flag lottie failed to initialize:', err);
}

// --- Intro audio player (About me): renders a click-to-seek waveform
// from the actual decoded audio peaks, falling back to a plain evenly-
// spaced bar pattern if decoding fails (e.g. fetch blocked). ---
try {
  const player = document.getElementById('intro-audio-player');
  const audio = document.getElementById('intro-audio');
  const toggle = document.getElementById('intro-audio-toggle');
  const playIcon = player && player.querySelector('.audio-player__icon--play');
  const pauseIcon = player && player.querySelector('.audio-player__icon--pause');
  const bars = document.getElementById('intro-audio-bars');
  const BAR_COUNT = 56;

  if (player && audio && toggle && playIcon && pauseIcon && bars) {
    function renderBars(peaks) {
      while (bars.firstChild) bars.removeChild(bars.firstChild);
      const frag = document.createDocumentFragment();
      peaks.forEach((p) => {
        const bar = document.createElement('div');
        bar.className = 'audio-player__bar';
        bar.style.height = `${Math.round(p * 100)}%`;
        frag.appendChild(bar);
      });
      bars.appendChild(frag);
    }

    function fallbackPeaks() {
      // Gentle sine-based pattern so it still reads as a waveform even
      // without decoded audio data.
      return Array.from({ length: BAR_COUNT }, (_, i) =>
        0.35 + 0.3 * Math.abs(Math.sin(i * 0.6)) + 0.2 * Math.abs(Math.sin(i * 0.17))
      );
    }

    renderBars(fallbackPeaks());

    (async () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const res = await fetch(audio.currentSrc || audio.src);
        const arrayBuffer = await res.arrayBuffer();
        const ctx = new AudioCtx();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        const raw = audioBuffer.getChannelData(0);
        const blockSize = Math.max(1, Math.floor(raw.length / BAR_COUNT));
        const peaks = [];
        for (let i = 0; i < BAR_COUNT; i++) {
          const start = i * blockSize;
          let sum = 0;
          for (let j = 0; j < blockSize && start + j < raw.length; j++) {
            sum += Math.abs(raw[start + j]);
          }
          peaks.push(sum / blockSize);
        }
        const max = Math.max(...peaks) || 1;
        renderBars(peaks.map((p) => Math.max(0.14, p / max)));
        ctx.close();
      } catch (err) {
        // Fallback bars already rendered — nothing further to do.
      }
    })();

    function setPlaying(isPlaying) {
      playIcon.hidden = isPlaying;
      pauseIcon.hidden = !isPlaying;
      toggle.setAttribute('aria-label', isPlaying ? 'Pause intro audio' : 'Play intro audio');
    }

    toggle.addEventListener('click', () => {
      if (audio.paused) audio.play();
      else audio.pause();
    });
    audio.addEventListener('play', () => setPlaying(true));
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('ended', () => setPlaying(false));

    audio.addEventListener('timeupdate', () => {
      if (!audio.duration) return;
      const ratio = audio.currentTime / audio.duration;
      const playedCount = Math.round(ratio * bars.children.length);
      Array.from(bars.children).forEach((bar, i) => {
        bar.classList.toggle('is-played', i < playedCount);
      });
      bars.setAttribute('aria-valuenow', Math.round(ratio * 100));
    });

    function seekFromEvent(clientX) {
      const rect = bars.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      if (audio.duration) audio.currentTime = ratio * audio.duration;
    }
    bars.addEventListener('click', (e) => seekFromEvent(e.clientX));
    bars.addEventListener('keydown', (e) => {
      if (!audio.duration) return;
      if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
      if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
    });
  }
} catch (err) {
  console.error('Intro audio player failed to initialize:', err);
}

// --- Discord handle: no public profile URL exists for a plain Discord
// username, so this copies the handle to the clipboard instead of linking
// out, with brief "Copied" feedback. ---
try {
  const copyBtn = document.querySelector('.social-icon--copy');

  if (copyBtn) {
    const label = copyBtn.querySelector('[data-copy-label]');
    const originalText = label.textContent;
    let resetTimer = null;

    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        console.error('Clipboard write failed:', err);
        return;
      }
      clearTimeout(resetTimer);
      copyBtn.classList.add('is-copied');
      label.textContent = 'Copied!';
      resetTimer = setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        label.textContent = originalText;
      }, 1600);
    });
  }
} catch (err) {
  console.error('Discord copy button failed to initialize:', err);
}
