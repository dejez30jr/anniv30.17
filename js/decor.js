/* decor.js — animasi aksesori stiker (.deco) di tiap section */
window.OLS = window.OLS || {};

OLS.decor = function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray('.deco').forEach((el, i) => {
    const r = +el.dataset.r || 0, sp = +el.dataset.speed || 0;
    gsap.set(el, { rotation: r });
    // muncul seperti stiker ditempel
    gsap.from(el, { scale: .3, opacity: 0, rotation: r - 28, duration: 1.1, ease: 'back.out(1.8)',
      scrollTrigger: { trigger: el, start: 'top 94%', toggleActions: 'play none none reverse' } });
    // melayang pelan (yPercent agar tidak bentrok dengan parallax)
    gsap.to(el, { yPercent: i % 2 ? 6 : -6, duration: 3 + (i % 4) * .6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    // parallax dengan kecepatan berbeda
    if (sp) gsap.fromTo(el, { y: -sp * 2 }, { y: sp * 2, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // hati-hati kecil yang naik pelan di penutup (hanya jalan saat section terlihat)
  const close = document.querySelector('.close');
  if (!close) return;
  const tl = gsap.timeline({ paused: true });
  for (let i = 0; i < 7; i++) {
    const h = document.createElement('img');
    h.src = 'assets/stickers/hearts.png'; h.alt = ''; h.setAttribute('aria-hidden', 'true'); h.className = 'rise';
    h.style.left = (8 + i * 13 + Math.random() * 6) + '%'; h.style.width = (26 + Math.random() * 26) + 'px';
    close.appendChild(h);
    tl.fromTo(h, { y: 0, rotation: -15 + Math.random() * 30 }, { y: -innerHeight * .9, duration: 6 + Math.random() * 3, ease: 'none', repeat: -1, keyframes: { opacity: [0, .9, .9, 0] } }, i * .9);
  }
  ScrollTrigger.create({ trigger: close, start: 'top 60%', end: 'bottom top', onToggle: s => (s.isActive ? tl.play() : tl.pause()) });
};
