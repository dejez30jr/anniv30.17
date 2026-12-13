/* loader.js — opening interaktif: seret stiker, ketuk untuk mengumpulkan hati, lalu buka cerita */
window.OLS = window.OLS || {};

OLS.loader = function () {
  const el = document.getElementById('loader');
  if (!el) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  const bucket = $('bucket'), pct = $('pct'), bar = $('bar'), hint = $('hint'), open = $('open');
  const root = document.documentElement;
  root.classList.add('loading');
  OLS.lenis && OLS.lenis.stop();

  /* Stiker yang bisa diseret (x,y dalam %, w = lebar relatif) */
  const stickers = [
    ['camera', 7, 12, 1.0, -8], ['bouquet', 78, 9, 1.05, 8], ['birds', 66, 68, 1.2, -4], ['jar', 9, 64, .9, 6],
    ['flowers', 38, 4, .85, -6], ['bow', 88, 44, .8, 14], ['rose', 24, 80, .55, -16], ['envelope', 4, 40, .9, -12], ['heartbox', 80, 78, .9, 10]
  ];
  const nodes = stickers.map(([n, x, y, s, r]) => {
    const d = document.createElement('div'); d.className = 'ls';
    d.style.cssText = `left:${x}%;top:${y}%;width:calc(var(--ls) * ${s})`;
    const im = new Image(); im.src = `assets/stickers/${n}.png`; im.alt = ''; im.draggable = false; d.appendChild(im);
    el.appendChild(d); gsap.set(d, { rotation: r });
    if (!calm) gsap.to(im, { y: 8, rotation: 3, duration: 2.4 + Math.random() * 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    drag(d); return d;
  });

  function drag(d) {
    let sx, sy, on = false;
    d.addEventListener('pointerdown', e => { on = true; sx = e.clientX; sy = e.clientY; d.setPointerCapture(e.pointerId); d.classList.add('grab'); gsap.killTweensOf(d, 'x,y'); gsap.to(d, { scale: 1.12, duration: .3 }); e.stopPropagation(); });
    d.addEventListener('pointermove', e => { if (on) gsap.set(d, { x: e.clientX - sx, y: e.clientY - sy }); });
    const up = () => { if (!on) return; on = false; d.classList.remove('grab');
      gsap.to(d, { x: 0, y: 0, scale: 1, duration: calm ? 0 : 1.3, ease: 'elastic.out(1,.5)' }); };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
  }

  /* Ketuk: hati terbang masuk ke ember */
  let count = 0;
  function heart(x, y) {
    if (el.querySelectorAll('.lh').length > 30) return;
    const h = new Image(); h.src = 'assets/stickers/hearts.png'; h.className = 'lh'; h.alt = ''; el.appendChild(h);
    const b = bucket.getBoundingClientRect(), tx = b.left + b.width / 2 - 18, ty = b.top + b.height * .25;
    gsap.set(h, { x: x - 18, y: y - 18, scale: .2, rotation: gsap.utils.random(-30, 30) });
    gsap.timeline({ onComplete: () => { h.remove(); count++;
        gsap.fromTo(bucket, { scale: 1.1 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }); } })
      .to(h, { scale: 1, y: y - 70, duration: .35, ease: 'power2.out' })
      .to(h, { x: tx, y: ty, scale: .35, duration: .6, ease: 'power2.in' });
  }
  if (!calm) el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; heart(e.clientX, e.clientY); });

  /* Progres nyata: aset yang tampil di awal (foto hero, stiker, font, window load) + durasi minimum */
  const jobs = [];
  const img = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src; });
  const hero = document.querySelector('.hero__bg img');
  if (hero) jobs.push(img(hero.getAttribute('src')));
  stickers.forEach(s => jobs.push(img(`assets/stickers/${s[0]}.png`)));
  jobs.push(document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]) : Promise.resolve());
  jobs.push(new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r))));
  let done = 0; jobs.forEach(p => p.then(() => done++));
  setTimeout(() => (done = jobs.length), 8000);   // jaga-jaga jika ada aset yang macet

  const t0 = performance.now(), MIN = calm ? 600 : 3400; let shown = 0, ready = false;
  const tick = () => {
    const target = Math.min(done / jobs.length, (performance.now() - t0) / MIN, 1);
    shown += (target - shown) * .08;
    if (target >= 1 && shown > .995) shown = 1;
    pct.textContent = Math.round(shown * 100); bar.style.transform = `scaleX(${shown})`;
    if (shown >= 1 && !ready) { ready = true; gsap.ticker.remove(tick); onReady(); }
  };
  gsap.ticker.add(tick);

  function onReady() {
    hint.textContent = count ? `${count} hearts collected. Ready when you are.` : 'Everything is ready.';
    open.hidden = false;
    gsap.fromTo(open, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: calm ? 0 : .8, ease: 'power3.out' });
    open.focus({ preventScroll: true });
  }

  open.addEventListener('click', () => {
    open.disabled = true;
    OLS.startMusic && OLS.startMusic();
    const done = () => {
      el.remove(); root.classList.remove('loading');
      OLS.lenis && OLS.lenis.start(); ScrollTrigger.refresh();
    };
    if (calm) { gsap.to(el, { opacity: 0, duration: .3, onComplete: done }); return; }
    const r = open.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top;
    for (let i = 0; i < 14; i++) {       // ledakan hati
      const h = new Image(); h.src = 'assets/stickers/hearts.png'; h.className = 'lh'; h.alt = ''; el.appendChild(h);
      const a = Math.random() * Math.PI * 2, d = gsap.utils.random(120, 360);
      gsap.fromTo(h, { x: cx - 18, y: cy, scale: .3, opacity: 1 }, { x: cx - 18 + Math.cos(a) * d, y: cy + Math.sin(a) * d, scale: gsap.utils.random(.7, 1.3), rotation: gsap.utils.random(-90, 90), opacity: 0, duration: 1.2, ease: 'power3.out' });
    }
    const tl = gsap.timeline({ onComplete: done });
    tl.to('.loader__center', { y: -30, opacity: 0, duration: .6, ease: 'power2.in' }, 0)
      .to(nodes, { x: i => (stickers[i][1] < 50 ? -1 : 1) * innerWidth * .5, y: i => (stickers[i][2] < 50 ? -1 : 1) * innerHeight * .4, rotation: i => stickers[i][4] * 6, opacity: 0, duration: 1, ease: 'power3.in', stagger: .04, overwrite: true }, 0)
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.3, ease: 'power4.inOut' }, .5)
      .add(() => OLS.heroIntro && OLS.heroIntro.play(), 1.0);
  });
};
