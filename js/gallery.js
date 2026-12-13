/* gallery.js — tilt 3D, floating, lightbox, marquee loop */
window.OLS = window.OLS || {};

(function () {
  const $ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  OLS.gallery = function () {
    // object-position per foto (atur lewat atribut data-pos="x% y%")
    $('[data-pos]').forEach(i => (i.style.objectPosition = i.dataset.pos));

    /* 3D tilt — hanya untuk perangkat dengan mouse */
    if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
      $('.tilt').forEach(el => {
        const move = e => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          gsap.to(el, { rotateY: x * 9, rotateX: -y * 9, transformPerspective: 900, duration: .6, ease: 'power2.out', overwrite: 'auto' });
        };
        const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 1.2, ease: 'elastic.out(1,.55)', overwrite: 'auto' });
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
      });
    }

    /* floating halus pada coretan tangan */
    if (!calm) $('.float').forEach((el, i) =>
      gsap.to(el, { y: -8, duration: 3 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' }));

    /* Lightbox */
    const lb = document.getElementById('lb'), big = lb.querySelector('img'), x = lb.querySelector('.lb__x');
    let opener = null;
    const open = img => {
      opener = img; big.src = img.currentSrc || img.src; big.alt = img.alt;
      lb.hidden = false; OLS.lenis && OLS.lenis.stop();
      gsap.to(lb, { opacity: 1, duration: calm ? 0 : .5 });
      if (!calm) gsap.fromTo(big, { scale: .92 }, { scale: 1, duration: .8, ease: 'power3.out' });
      x.focus();
    };
    const close = () => {
      gsap.to(lb, { opacity: 0, duration: calm ? 0 : .35, onComplete: () => { lb.hidden = true; OLS.lenis && OLS.lenis.start(); opener && opener.closest('.m').focus?.(); } });
    };
    $('[data-lightbox]').forEach(img => {
      img.tabIndex = 0;
      img.addEventListener('click', () => open(img));
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
    });
    lb.addEventListener('click', e => { if (e.target !== big) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });

    /* Marquee: loop tanpa putus; kecepatan ikut kecepatan scroll; baris bergeser mengikuti posisi scroll */
    if (calm) return;
    const loops = $('.row').map((row, i) => {
      const track = row.querySelector('.track'), dir = +row.dataset.dir;
      const kids = [...track.children];
      kids.forEach(k => { const c = k.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.removeAttribute('loading'); track.appendChild(c); });
      const tw = dir > 0
        ? gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: [46, 60, 40][i], ease: 'none', repeat: -1 })
        : gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: [46, 60, 40][i], ease: 'none', repeat: -1 });
      gsap.fromTo(row, { x: dir * -6 + 'vw' }, { x: dir * 6 + 'vw', ease: 'none',
        scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } });
      return tw;
    });
    let ts = 1;
    gsap.ticker.add(() => {
      const v = OLS.lenis ? Math.abs(OLS.lenis.velocity) : 0;
      ts += ((1 + Math.min(v * .35, 5)) - ts) * .08;
      loops.forEach(t => t.timeScale(ts));
    });
  };
})();
