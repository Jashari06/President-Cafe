/* Café President · effects, ported from the WebFurra project to plain JS:
   Lenis smooth scroll · GSAP intro + ScrollTrigger reveals, parallax and image wipes ·
   SplitText (letters rise) · BlurText (words sharpen) · ShinyText (kicker shine) ·
   Magnet (buttons follow the cursor) · SpotlightCard (light follows the cursor) ·
   ClickSpark (gold sparks on every click) · Particles (drifting gold dust in the hero).
   Nothing runs under prefers-reduced-motion or when GSAP did not load: the page then stays fully static and visible. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g = window.gsap, ST = window.ScrollTrigger;
  const FX = {
    text() {}, route() {}, cards() {},
    top() { scrollTo(0, 0); },
    scrollTo(el) { el.scrollIntoView(); }
  };
  window.FX = FX;
  if (RM || !g || !ST) return;

  g.registerPlugin(ST);
  const root = document.documentElement;
  root.classList.add('fx');
  const q = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE = 'power3.out';
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Lenis smooth scroll, synced with the GSAP ticker ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, touchMultiplier: 1.4 });
    lenis.on('scroll', ST.update);
    g.ticker.add(t => lenis.raf(t * 1000));
    g.ticker.lagSmoothing(0);
    const dlg = document.getElementById('dlg'), nav = document.getElementById('nav');
    const sync = () => (dlg.open || nav.classList.contains('open')) ? lenis.stop() : lenis.start();
    new MutationObserver(sync).observe(dlg, { attributes: true, attributeFilter: ['open'] });
    new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
  }
  FX.top = () => { lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0); };
  FX.scrollTo = el => { lenis ? lenis.scrollTo(el, { offset: -90, duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' }); };

  /* ---------- SplitText / BlurText ---------- */
  function split(el, mode) {
    const label = el.textContent.trim();
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { f.append(' '); return; }
          const ws = document.createElement('span');
          ws.className = 'sw';
          if (mode === 'chars') [...w].forEach(ch => { const s = document.createElement('span'); s.className = 'sc'; s.textContent = ch; ws.append(s); });
          else ws.textContent = w;
          f.append(ws);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !c.classList.contains('sw')) walk(c);
    });
    walk(el);
    el.setAttribute('aria-label', label);
    q('.sw', el).forEach(s => s.setAttribute('aria-hidden', 'true'));
  }
  const TITLES = '.hero h1, #v-home .sh h2, .story h2, .split h2, .box h2';
  const BLURS = '.hero .lead';
  function prepText() {
    q(TITLES).forEach(el => {
      split(el, 'chars');
      g.set(q('.sc', el), el.dataset.played ? { clearProps: 'all' } : { yPercent: 115 });
    });
    q(BLURS).forEach(el => {
      split(el, 'words');
      g.set(q('.sw', el), el.dataset.played ? { clearProps: 'all' } : { opacity: 0, filter: 'blur(10px)', y: 12 });
    });
  }
  const playTitle = (el, delay = 0) => {
    if (el.dataset.played) return;
    el.dataset.played = 1;
    g.to(q('.sc', el), { yPercent: 0, duration: 1, stagger: 0.022, ease: 'expo.out', delay, clearProps: 'transform' });
  };
  const playBlur = (el, delay = 0) => {
    if (el.dataset.played) return;
    el.dataset.played = 1;
    g.to(q('.sw', el), { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.9, stagger: 0.035, ease: EASE, delay, clearProps: 'all' });
  };
  FX.text = prepText;

  /* ---------- intro (when the page opens on the home view) ---------- */
  prepText();
  const home = document.getElementById('v-home');
  const onHome = () => home.classList.contains('on');
  const intro = () => {
    const tl = g.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero picture img', { scale: 1.16, filter: 'brightness(.7) saturate(.8)' }, { scale: 1, filter: 'brightness(1) saturate(1)', duration: 2.4, ease: 'power2.out', clearProps: 'filter' }, 0)
      .fromTo(q('.brand, nav.main > a, .tools > *'), { y: -26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.05, clearProps: 'all' }, 0.1)
      .fromTo('.hero .kick', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, clearProps: 'all' }, 0.3)
      .add(() => playTitle(document.querySelector('.hero h1')), 0.4)
      .add(() => playBlur(document.querySelector('.hero .lead')), 0.85)
      .fromTo('.hero .acts', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, clearProps: 'all' }, 1.05)
      .fromTo('.hero .stats > div', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: EASE, clearProps: 'all' }, 1.2)
      .fromTo('.hero .script', { opacity: 0, y: 20, rotate: -14 }, { opacity: 1, y: 0, rotate: -7, duration: 1.4, ease: 'back.out(1.6)' }, 1.4);
  };
  // the CSS entrance is replaced by the GSAP one
  root.classList.add('fx-intro');
  if (onHome()) intro();
  else { q(TITLES + ',' + BLURS).forEach(el => { if (el.closest('.hero')) { el.dataset.played = 1; } }); prepText(); }

  /* ---------- scroll: hero parallax ---------- */
  const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  g.to('.hero picture', { yPercent: 16, ease: 'none', scrollTrigger: heroST });
  // on a phone the text sits under the photo, so it stays fully readable while scrolling
  g.matchMedia().add('(min-width: 861px)', () => {
    g.to('.hero .wrap', { y: -70, opacity: 0.2, ease: 'none', scrollTrigger: { ...heroST, start: '25% top' } });
  });
  g.to('.hero .script', { y: -40, ease: 'none', scrollTrigger: heroST });

  /* ---------- scroll: titles rise when they come into view ---------- */
  q(TITLES).forEach(el => {
    if (el.closest('.hero')) return;
    ST.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => playTitle(el) });
  });

  /* ---------- scroll: reveals ---------- */
  const REVEAL = '#v-home .sh p, #v-home .sh .btn, #v-home .sh .kick, .story .tx .kick, .story .tx p, .story .tx .btn, .promise > div, .steps .step, .split .kick, .split .lead, .hours, .split .acts, .duo .box, footer .ft > div';
  const reveals = q(REVEAL);
  g.set(reveals, { opacity: 0, y: 40 });
  ST.batch(reveals, {
    start: 'top 92%', once: true,
    onEnter: b => g.to(b, { opacity: 1, y: 0, duration: 1.1, stagger: 0.1, ease: EASE, overwrite: true, clearProps: 'transform' })
  });

  /* favourites: cards rise one after another */
  const bestIn = () => {
    const cards = q('#best .card');
    g.fromTo(cards, { y: 60, opacity: 0, clipPath: 'inset(18% 0% 0% 0% round 14px)' }, { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.2, stagger: 0.1, ease: 'expo.out', clearProps: 'all' });
  };
  ST.create({ trigger: '#best', start: 'top 85%', once: true, onEnter: bestIn });

  /* story: photo wipe + slow parallax, the side words slide in */
  const ph = document.querySelector('.story .ph');
  if (ph) {
    g.timeline({ scrollTrigger: { trigger: ph, start: 'top 82%', once: true } })
      .fromTo(ph, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' })
      .fromTo(ph.querySelector('img'), { scale: 1.35 }, { scale: 1.12, duration: 1.8, ease: 'expo.out' }, '<0.2');
    g.fromTo(ph.querySelector('img'), { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });
    g.from('.story .side b', { x: 40, opacity: 0, stagger: 0.09, duration: 0.9, ease: EASE, scrollTrigger: { trigger: '.story .side', start: 'top 85%', once: true } });
    g.from('.story .side hr', { scaleX: 0, transformOrigin: 'left', duration: 0.9, ease: EASE, scrollTrigger: { trigger: '.story .side', start: 'top 80%', once: true } });
  }

  /* how it works: the numbers drop in */
  g.from('.steps .step b', { yPercent: 60, opacity: 0, rotate: -8, stagger: 0.12, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.steps', start: 'top 85%', once: true } });

  /* visit: the photo wipes in from the right */
  const frame = document.querySelector('#v-home .split .frame');
  if (frame) {
    g.timeline({ scrollTrigger: { trigger: frame, start: 'top 85%', once: true } })
      .fromTo(frame, { clipPath: 'inset(0% 0% 0% 100% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.4, ease: 'expo.inOut' })
      .fromTo(frame.querySelector('img'), { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, '<0.2');
  }

  /* keyboard: a section reached with Tab before it revealed shows at once */
  document.addEventListener('focusin', e => {
    const hidden = e.target.closest?.(REVEAL + ', #best .card');
    if (hidden && getComputedStyle(hidden).opacity !== '1') g.set(hidden, { opacity: 1, y: 0, clearProps: 'clipPath' });
  });

  /* ---------- menu cards ---------- */
  FX.cards = sel => {
    const cards = q(sel);
    if (cards.length) g.fromTo(cards, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.035, ease: EASE, clearProps: 'all' });
  };

  /* ---------- views ---------- */
  FX.route = v => {
    requestAnimationFrame(() => ST.refresh());
    if (v === 'home') {
      const t = document.querySelector('.hero h1');
      if (!t.dataset.played) { playTitle(t); playBlur(document.querySelector('.hero .lead')); }
    }
  };
  addEventListener('load', () => ST.refresh());
  document.fonts?.ready.then(() => ST.refresh());

  /* ---------- Magnet ---------- */
  if (fine) {
    q('[data-magnet]').forEach(el => {
      const pad = 60, k = 4;
      const xTo = g.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), yTo = g.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const inside = Math.abs(e.clientX - cx) < r.width / 2 + pad && Math.abs(e.clientY - cy) < r.height / 2 + pad;
        xTo(inside ? (e.clientX - cx) / k : 0); yTo(inside ? (e.clientY - cy) / k : 0);
      }, { passive: true });
    });

    /* ---------- SpotlightCard ---------- */
    document.addEventListener('pointermove', e => {
      const el = e.target.closest?.('.card, .box, .promise > div, .panel');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- ClickSpark ---------- */
  const sc = document.createElement('canvas');
  sc.className = 'sparks'; sc.setAttribute('aria-hidden', 'true');
  document.body.append(sc);
  const sx = sc.getContext('2d');
  const COLORS = ['#c89b5a', '#8b5a34', '#e9c98f'];
  let bursts = [], sparkRun = false, dpr = 1;
  const sizeSparks = () => { dpr = Math.min(devicePixelRatio || 1, 2); sc.width = innerWidth * dpr; sc.height = innerHeight * dpr; };
  sizeSparks(); addEventListener('resize', sizeSparks);
  const sparkLoop = now => {
    sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sx.clearRect(0, 0, innerWidth, innerHeight);
    bursts = bursts.filter(b => now - b.t < 480);
    bursts.forEach(b => {
      const p = (now - b.t) / 480, e = 1 - Math.pow(1 - p, 3);
      for (let i = 0; i < 9; i++) {
        const a = (Math.PI * 2 * i) / 9 + b.r, d = e * 24, len = 11 * (1 - e);
        sx.strokeStyle = COLORS[i % 3]; sx.globalAlpha = 1 - p; sx.lineWidth = 2; sx.lineCap = 'round';
        sx.beginPath();
        sx.moveTo(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d);
        sx.lineTo(b.x + Math.cos(a) * (d + len), b.y + Math.sin(a) * (d + len));
        sx.stroke();
      }
    });
    sx.globalAlpha = 1;
    if (bursts.length) requestAnimationFrame(sparkLoop); else { sparkRun = false; sx.clearRect(0, 0, innerWidth, innerHeight); }
  };
  addEventListener('pointerdown', e => {
    if (bursts.length > 24) bursts.shift();
    bursts.push({ x: e.clientX, y: e.clientY, t: performance.now(), r: Math.random() });
    if (!sparkRun) { sparkRun = true; requestAnimationFrame(sparkLoop); }
  }, { passive: true });

  /* ---------- Particles: gold dust drifting up through the hero ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    const pc = document.createElement('canvas');
    pc.className = 'dust'; pc.setAttribute('aria-hidden', 'true');
    hero.append(pc);
    const px = pc.getContext('2d');
    const N = innerWidth < 700 ? 34 : 80;
    let W = 0, H = 0, pr = 1, mx = -999, my = -999, live = true, raf = 0;
    const size = () => { pr = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; pc.width = W * pr; pc.height = H * pr; };
    size(); addEventListener('resize', size);
    const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.2, s: 0.00025 + Math.random() * 0.0007, w: Math.random() * Math.PI * 2, a: 0.25 + Math.random() * 0.55, c: Math.random() < 0.5 ? '200,155,90' : '243,220,174' }));
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    hero.addEventListener('pointerleave', () => { mx = my = -999; });
    const loop = t => {
      px.setTransform(pr, 0, 0, pr, 0, 0);
      px.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.s; p.w += 0.01;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        let x = p.x * W + Math.sin(p.w) * 14, y = p.y * H;
        const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
        if (d < 110) { const f = (110 - d) / 110 * 26; x += dx / d * f; y += dy / d * f; }
        px.beginPath();
        px.fillStyle = `rgba(${p.c},${p.a * (0.6 + 0.4 * Math.sin(t / 900 + p.w))})`;
        px.arc(x, y, p.r, 0, Math.PI * 2);
        px.fill();
      }
      raf = live ? requestAnimationFrame(loop) : 0;
    };
    const run = on => { live = on; if (on && !raf) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([en]) => run(en.isIntersecting && !document.hidden)).observe(hero);
    document.addEventListener('visibilitychange', () => run(!document.hidden && onHome()));
    run(true);
  }
})();
