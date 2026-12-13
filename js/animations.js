/* animations.js — semua animasi GSAP + ScrollTrigger */
window.OLS = window.OLS || {};

(function () {
  const $ = (s, c = document) => [...c.querySelectorAll(s)];

  // Pecah teks jadi kata / karakter (tanpa plugin berbayar)
  function split(el, mode) {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    const words = text.split(/\s+/);
    words.forEach((word, i) => {
      const w = document.createElement('span');
      w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      const parts = mode === 'chars' ? [...word] : [word];
      parts.forEach(p => {
        const s = document.createElement('span');
        s.className = mode === 'chars' ? 'c' : 'wi';
        s.textContent = p; w.appendChild(s);
      });
      el.appendChild(w);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return el.querySelectorAll(mode === 'chars' ? '.c' : '.wi');
  }

  OLS.animations = function () {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    // Tema latar (gelap <-> terang): baca section yang berada di garis 55% layar
    const secs = $('[data-theme]'); let light = null;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => {
      const y = innerHeight * .55;
      const cur = secs.find(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
      if (cur && (cur.dataset.theme === 'light') !== light) {
        light = cur.dataset.theme === 'light'; document.body.classList.toggle('light', light);
      }
    } });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = [];
      const st = (trigger, extra = {}) => ({ trigger, start: 'top 80%', toggleActions: 'play none none reverse', ...extra });

      /* HERO — satu momen pembuka */
      const h = split(document.querySelector('.hero__title'), 'chars');
      const tl = gsap.timeline({ paused: true, delay: .2, defaults: { ease: 'power3.out' } });
      OLS.heroIntro = tl;  // diputar oleh loader.js setelah "Open Our Story"
      tl.from('.hero__bg img', { scale: 1.18, duration: 2.4, ease: 'power2.out' }, 0)
        .from('.hero__kicker', { y: 20, opacity: 0, duration: 1 }, .5)
        .from(h, { yPercent: 110, rotate: 4, filter: 'blur(14px)', opacity: 0, stagger: .045, duration: 1.3 }, .6)
        .from('.hero__sub', { y: 24, opacity: 0, filter: 'blur(8px)', duration: 1.1 }, 1.5)
        .from('.hero__foot > *, .scroll-ind', { y: 16, opacity: 0, stagger: .15, duration: .9 }, 1.9);
      ctx.push(tl);

      /* PARALLAX — setiap gambar .px bergerak dengan kecepatan berbeda */
      $('.px').forEach((img, i) => {
        const amt = [7, 5, 9, 6][i % 4] * (img.closest('.hero,.close') ? 1.4 : 1);
        gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: 'none',
          scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.to('.hero__inner', { yPercent: -18, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });

      /* TEKS — split words (mask reveal), blur-to-focus */
      $('[data-split="words"]').forEach(el => {
        const t = split(el, 'words');
        gsap.from(t, { yPercent: 110, duration: 1.2, stagger: .09, ease: 'power4.out', scrollTrigger: st(el) });
      });
      $('.close__love').forEach(el => {
        const t = split(el, 'chars');
        gsap.from(t, { opacity: 0, y: 20, filter: 'blur(10px)', stagger: .06, duration: 1, ease: 'power2.out', scrollTrigger: st(el, { start: 'top 90%' }) });
      });
      $('[data-blur]').forEach(el =>
        gsap.from(el, { opacity: 0, y: 30, filter: 'blur(12px)', duration: 1.5, ease: 'power3.out', scrollTrigger: st(el, { start: 'top 85%' }) }));

      /* IMAGE REVEAL — clip-path + scale */
      $('.begin__fig .mask, .m .mask').forEach(m => {
        gsap.fromTo(m, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power4.inOut', scrollTrigger: st(m, { start: 'top 88%' }) });
      });
      gsap.from('.begin__fig .scribble', { opacity: 0, rotate: -14, y: 20, duration: 1, delay: .4, scrollTrigger: st('.begin__fig', { start: 'top 55%' }) });
      gsap.from('.m figcaption', { opacity: 0, y: 12, duration: 1, scrollTrigger: { trigger: '.mem__grid', start: 'top 60%' }, stagger: .2 });
      gsap.utils.toArray('.m').forEach((m, i) =>
        gsap.to(m, { yPercent: [-6, 8, -10, 6, -4, 9][i], ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: 1 } }));

      /* TIMELINE — garis tumbuh + item muncul bergiliran */
      gsap.to('.tl__line i', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.tl', start: 'top 60%', end: 'bottom 70%', scrub: true } });
      $('.tl__item').forEach(it => {
        const left = it.matches(':nth-of-type(even)');
        const img = it.querySelector('.tl__img'), txt = it.querySelectorAll('.tl__txt > *');
        const t = gsap.timeline({ scrollTrigger: st(it, { start: 'top 75%' }), defaults: { ease: 'power3.out' } });
        t.from(img, { clipPath: 'inset(0 0 100% 0)', duration: 1.3, ease: 'power4.inOut' })
         .from(img.firstElementChild, { scale: 1.3, duration: 1.6 }, 0)
         .from(txt, { x: left ? -40 : 40, opacity: 0, stagger: .14, duration: 1 }, .3);
      });

      /* STICKY STACK — kartu sebelumnya mengecil & meredup saat kartu berikut naik */
      const cards = $('.card');
      cards.forEach((c, i) => {
        const r = [-2.2, 1.8, -1.2, 2.4, -.8][i % 5];
        gsap.set(c, { rotation: r });
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(c, { scale: .9, opacity: .78, y: -18, rotation: r * 1.6, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 10%', scrub: true } });
      });

      /* LETTER — kertas terbuka, lalu paragraf muncul satu per satu */
      const paper = document.querySelector('.paper');
      const lt = gsap.timeline({ scrollTrigger: { trigger: paper, start: 'top 75%', toggleActions: 'play none none reverse' }, defaults: { ease: 'power3.out' } });
      lt.fromTo(paper, { clipPath: 'inset(0 0 100% 0)', rotateX: -14, transformPerspective: 1200 }, { clipPath: 'inset(0 0 0% 0)', rotateX: 0, duration: 1.8, ease: 'power4.inOut' })
        .from('.seal', { scale: 0, rotate: -90, duration: .8, ease: 'back.out(2)' }, .2)
        .from('.paper__body p', { opacity: 0, y: 24, filter: 'blur(6px)', stagger: .35, duration: 1.1 }, 1.1);

      /* CLOSING */
      gsap.from('.close__p, .close .hero__date', { opacity: 0, y: 20, stagger: .3, duration: 1.2, scrollTrigger: st('.close__p', { start: 'top 90%' }) });
      gsap.from('.close footer', { opacity: 0, scrollTrigger: st('.close footer', { start: 'top 100%' }) });

      return () => ctx.forEach(c => c.kill());
    });
  };
})();
