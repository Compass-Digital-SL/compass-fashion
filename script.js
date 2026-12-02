/* KAOLIN — interactions */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = hasGsap && !reduce;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const navH = () => $('#nav').offsetHeight;
  function scrollToTarget(el) {
    if (!el) return;
    const offset = el.id === 'top' ? 0 : -navH() + 1;
    if (lenis) {
      lenis.scrollTo(el, {
        offset,
        duration: 1.4,
        onComplete: () => lenis.scrollTo(el, { offset, immediate: true })
      });
    } else {
      const y = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  /* ---------- Menu ---------- */
  const menu = $('#menu');
  const toggle = $('#navToggle');
  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    body.classList.toggle('menu-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) $('a', menu).focus();
  }
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Anchors ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (a.dataset.pieces) {
      const f = $('#f-pieces');
      if (f) f.value = a.dataset.pieces;
    }
    if (!menu.hidden) setMenu(false);
    scrollToTarget(target);
    history.replaceState(null, '', id);
  });

  /* ---------- Wardrobe accordion ---------- */
  const cols = $$('.col');
  function openCol(col) {
    cols.forEach((c) => {
      const on = c === col;
      c.classList.toggle('is-open', on);
      const b = $('.col__v', c);
      if (b) b.setAttribute('aria-expanded', String(on));
    });
  }
  cols.forEach((col) => {
    const btn = $('.col__v', col);
    btn.addEventListener('click', () => openCol(col));
    col.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover) and (min-width: 861px)').matches) openCol(col);
    });
  });

  /* ---------- Lookbook ---------- */
  const looks = [
    { img: 'clay-long-coat', s: 700, l: 1400, w: 1400, h: 2100, title: 'Long wrap coat', pieces: 'Double-faced wool coat in Clay, worn long and open.', alt: 'A model in a long camel wrap coat' },
    { img: 'clay-overcoat', s: 700, l: 1400, w: 1400, h: 2100, title: 'Brushed overcoat', pieces: 'Overcoat in brushed camel over a fine brown roll-neck.', alt: 'A model in a brushed camel overcoat' },
    { img: 'hero-clay-look', s: 800, l: 1600, w: 1600, h: 2400, title: 'Shirt & wide trouser', pieces: 'Oversized shirt and wide trouser, both in Sand.', alt: 'A model in an oversized sand shirt and wide trousers' },
    { img: 'clay-pair', s: 1200, l: 2400, w: 2400, h: 1600, title: 'Sand shirting, two ways', pieces: 'Tucked, and worn loose over wide wool trousers.', alt: 'Two models in sand and cream outfits' },
    { img: 'shadow-sleeve', s: 1200, l: 2400, w: 2400, h: 1800, title: 'Kimono-sleeve coat', pieces: 'Wide-sleeved coat in Kiln black melton.', alt: 'A figure in a black coat with wide sleeves, arms raised' },
    { img: 'shadow-jacket', s: 700, l: 1400, w: 1400, h: 2100, title: 'Soft-shoulder blazer', pieces: 'Blazer in wool crepe, Kiln, with matching trouser.', alt: 'A model in a black soft-shoulder blazer' },
    { img: 'shadow-portrait', s: 600, l: 1200, w: 1200, h: 1800, title: 'Belted wool coat', pieces: 'Dark wool coat, belted at the waist.', alt: 'Black and white portrait of a model in a dark coat' },
    { img: 'shadow-gesture', s: 700, l: 1400, w: 1400, h: 1860, title: 'Long coat, raised', pieces: 'Long black coat in brushed wool.', alt: 'A model in a long black coat holding a hanger overhead' },
    { img: 'interlude-dunes', s: 1200, l: 2400, w: 2400, h: 1800, title: 'Column dress', pieces: 'Floor-length column dress in washed black silk.', alt: 'A model in a long black dress walking on sand dunes' },
    { img: 'ash-knit-motion', s: 700, l: 1400, w: 1400, h: 1960, title: 'Cable roll-neck', pieces: 'Heavy cable roll-neck in undyed wool, Slip.', alt: 'A model pulling on a chunky cream cable knit' },
    { img: 'wardrobe-tailoring', s: 600, l: 1200, w: 1200, h: 1600, title: 'Tailored in Kiln', pieces: 'Single-breasted blazer and wide trouser in wool twill.', alt: 'A model in a black blazer and trousers' },
    { img: 'wardrobe-footwear', s: 600, l: 1200, w: 1200, h: 1800, title: 'Penny loafer', pieces: 'Calf leather loafer in Kiln, on a stacked heel.', alt: 'A dark leather loafer stepping onto pale stone' }
  ];
  const src = (lk, size) => `assets/img/${lk.img}-${size}.webp`;
  const pad = (n) => String(n).padStart(2, '0');

  const sheet = $('#sheet');
  looks.forEach((lk, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" aria-label="Open look ${pad(i + 1)}: ${lk.title}">
      <span class="thumb"><img src="${src(lk, lk.s)}" width="${lk.w}" height="${lk.h}" loading="lazy" alt="${lk.alt}"></span>
      <span class="meta"><span class="label">Look ${pad(i + 1)}</span><span>${lk.title}</span></span>
    </button>`;
    $('button', li).addEventListener('click', () => openViewer(i));
    sheet.appendChild(li);
  });

  const viewer = $('#viewer');
  const vImg = $('#viewerImg');
  let current = 0;
  let lastFocus = null;
  function showLook(i) {
    current = (i + looks.length) % looks.length;
    const lk = looks[current];
    vImg.src = src(lk, lk.s);
    vImg.srcset = `${src(lk, lk.s)} ${lk.s}w, ${src(lk, lk.l)} ${lk.l}w`;
    vImg.sizes = '(max-width: 860px) 100vw, 70vw';
    vImg.width = lk.w; vImg.height = lk.h;
    vImg.alt = lk.alt;
    $('#viewerNum').textContent = `Look ${pad(current + 1)} / ${looks.length}`;
    $('#viewerTitle').textContent = lk.title;
    $('#viewerPieces').textContent = lk.pieces;
    const next = looks[(current + 1) % looks.length];
    const pre = new Image(); pre.src = src(next, next.s);
  }
  function openViewer(i) {
    lastFocus = document.activeElement;
    showLook(i);
    viewer.showModal();
    if (lenis) lenis.stop();
  }
  viewer.addEventListener('close', () => {
    if (lenis) lenis.start();
    if (lastFocus) lastFocus.focus();
  });
  $('#viewerClose').addEventListener('click', () => viewer.close());
  $('#viewerPrev').addEventListener('click', () => showLook(current - 1));
  $('#viewerNext').addEventListener('click', () => showLook(current + 1));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); showLook(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); showLook(current - 1); }
  });
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  let tx = null, ty = null;
  viewer.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  viewer.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) showLook(current + (dx < 0 ? 1 : -1));
    tx = ty = null;
  });

  /* ---------- Fitting form (concept: nothing is sent) ---------- */
  const form = $('#fittingForm');
  const status = $('#formStatus');
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  function setErr(input, errEl, bad) {
    input.setAttribute('aria-invalid', String(bad));
    if (bad) input.setAttribute('aria-describedby', errEl.id); else input.removeAttribute('aria-describedby');
    errEl.hidden = !bad;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#f-name'), email = $('#f-email');
    const badName = !name.value.trim();
    const badEmail = !emailOk(email.value.trim());
    setErr(name, $('#e-name'), badName);
    setErr(email, $('#e-email'), badEmail);
    if (badName || badEmail) {
      status.hidden = true;
      (badName ? name : email).focus();
      return;
    }
    const first = name.value.trim().split(/\s+/)[0];
    status.innerHTML = '';
    const p1 = document.createElement('p');
    p1.textContent = `Thank you, ${first}. KAOLIN is a concept brand, so this request wasn't sent anywhere and no details were stored.`;
    const p2 = document.createElement('p');
    p2.innerHTML = 'Website designed and developed by <a href="https://compassdigital.space" target="_blank" rel="noopener">Compass Digital</a>.';
    status.append(p1, p2);
    status.hidden = false;
    form.reset();
    status.focus();
  });
  ['#f-name', '#f-email'].forEach((sel) => {
    $(sel).addEventListener('input', (e) => {
      if (e.target.getAttribute('aria-invalid') === 'true') {
        const ok = sel === '#f-name' ? !!e.target.value.trim() : emailOk(e.target.value.trim());
        if (ok) setErr(e.target, $(sel === '#f-name' ? '#e-name' : '#e-email'), false);
      }
    });
  });

  /* ---------- Atelier: active note (works with or without GSAP) ---------- */
  const notes = $$('.note');
  const stackImgs = $$('.atelier__stack img');
  const atelierNum = $('#atelierNum');
  function setNote(i) {
    notes.forEach((n, k) => n.classList.toggle('is-active', k === i));
    stackImgs.forEach((img, k) => img.classList.toggle('is-active', k === i));
    if (atelierNum) atelierNum.textContent = pad(i + 1);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) setNote(+en.target.dataset.index); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    notes.forEach((n) => io.observe(n));
  }
  setNote(0);

  if (!motion) return;

  /* ================= Motion ================= */
  root.classList.add('has-motion');

  /* Manifesto: split into words */
  const mText = $('.manifesto__text');
  function splitWords(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span');
          s.className = 'w'; s.textContent = part;
          frag.appendChild(s);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) splitWords(child);
    });
  }
  splitWords(mText);

  /* Hero intro */
  const heroImg = $('.hero__frame img');
  const letters = $$('.hero__word span');
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .fromTo('.hero__frame', { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' })
    .fromTo(heroImg, { scale: 1.25 }, { scale: 1, duration: 2.2 }, 0)
    .fromTo(letters, { yPercent: 105 }, { yPercent: 0, duration: 1.4, stagger: 0.06 }, 0.5)
    .fromTo('.hero__meta > *, .hero__frame figcaption', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 1.0)
    .fromTo('.nav', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.1);

  const mm = gsap.matchMedia();

  mm.add('(min-width: 861px)', () => {
    /* Hero wordmark hands over to the nav logo */
    gsap.set('.nav__logo', { autoAlpha: 0 });
    const heroTl = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true }
    });
    heroTl
      .to('.hero__word', { yPercent: -60, scale: 0.6, autoAlpha: 0, transformOrigin: '50% 100%', ease: 'none' }, 0)
      .to('.nav__logo', { autoAlpha: 1, ease: 'none', duration: 0.3 }, 0.55)
      .to('.hero__frame img', { yPercent: 8, ease: 'none' }, 0);

    /* Parallax */
    $$('[data-speed]').forEach((el) => {
      const s = parseFloat(el.dataset.speed);
      gsap.fromTo(el, { yPercent: s }, {
        yPercent: -s, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* Shadow opener: frame grows to full bleed */
    const stl = gsap.timeline({
      scrollTrigger: { trigger: '.shadow-open', start: 'top top', end: '+=130%', pin: '.shadow-open__stage', scrub: true, anticipatePin: 1 }
    });
    stl
      .fromTo('.shadow-open__frame', { clipPath: 'inset(16% 30% 16% 30%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut' }, 0)
      .fromTo('.shadow-open__frame img', { scale: 1.3 }, { scale: 1, ease: 'power2.inOut' }, 0)
      .fromTo('.shadow-open__title', { scale: 0.7 }, { scale: 1, ease: 'power2.inOut' }, 0)
      .to({}, { duration: 0.25 });

    /* Wardrobe: columns rise in sequence */
    gsap.from('.col', {
      yPercent: 12, autoAlpha: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.wardrobe__cols', start: 'top 80%' }
    });
  });

  mm.add('(max-width: 860px)', () => {
    gsap.from('.shadow-open__frame', {
      clipPath: 'inset(0% 0% 100% 0%)', duration: 1.4, ease: 'expo.inOut',
      scrollTrigger: { trigger: '.shadow-open', start: 'top 70%' }
    });
  });

  /* Manifesto words darken with scroll */
  gsap.fromTo('.manifesto__text .w', { opacity: 0.14 }, {
    opacity: 1, stagger: 0.05, ease: 'none',
    scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  /* Image reveals */
  $$('[data-reveal]').forEach((fig) => {
    const img = $('img', fig);
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 88%' } });
    tl.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
      .fromTo(img, { scale: 1.2 }, { scale: 1, duration: 2, ease: 'expo.out' }, 0.1);
    const cap = $('figcaption', fig);
    if (cap) gsap.set(cap, { clipPath: 'none' });
  });

  /* Headings */
  $$('.chapter__title, .chapter__num, .h2, .fitting__title, .interlude__line, .pull, .ash__quote').forEach((el) => {
    gsap.from(el, {
      y: 60, autoAlpha: 0, duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  /* Interlude drift */
  gsap.fromTo('.interlude__img', { yPercent: -6 }, {
    yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: '.interlude', start: 'top bottom', end: 'bottom top', scrub: true }
  });

  /* Lookbook sheet */
  gsap.from('.sheet li', {
    y: 40, autoAlpha: 0, duration: 1, stagger: 0.05, ease: 'expo.out',
    scrollTrigger: { trigger: '.sheet', start: 'top 85%' }
  });

  /* Footer wordmark */
  gsap.from('.footer__word', {
    yPercent: 40, autoAlpha: 0, duration: 1.6, ease: 'expo.out',
    scrollTrigger: { trigger: '.footer', start: 'top 85%' }
  });

  /* Theme crossfade per section (created last so pinned spacing is accounted for) */
  $$('main > section[data-theme], .footer').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) body.dataset.theme = sec.dataset.theme; }
    });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
