/* main.js — konfigurasi, Lenis + ScrollTrigger, musik, start */
window.OLS = window.OLS || {};

/* ====== EDIT DI SINI ====== */
const CONFIG = {
  me: '[ Deris ]',
  partner: '[ Elsya ]',
  date: '13 November',      // contoh: "28 Maret 2026"
  music: { src: 'assets/audio/music.mp3', volume: 0.3, startOnOpen: true }  // startOnOpen: musik mulai saat tombol "Open Our Story" ditekan
};
/* ========================== */

(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  document.querySelectorAll('[data-cfg]').forEach(el => (el.textContent = CONFIG[el.dataset.cfg]));
  document.title = 'Our Little Story';

  /* Lenis disinkronkan dengan ScrollTrigger lewat ticker GSAP (satu sumber waktu) */
  gsap.registerPlugin(ScrollTrigger);
  if (!calm) {
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    OLS.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.scrollTo(0, 0);

  document.querySelectorAll('a[href^="#"]').forEach(a =>
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      OLS.lenis ? OLS.lenis.scrollTo(t, { duration: 2 }) : t.scrollIntoView();
    }));

  OLS.animations();
  OLS.gallery();
  OLS.decor();
  OLS.touch();
  window.addEventListener('load', () => ScrollTrigger.refresh());

  /* Musik — tidak autoplay, mulai hanya setelah tombol ditekan */
  const btn = document.getElementById('music'), audio = document.getElementById('bgm');
  audio.src = CONFIG.music.src; audio.volume = CONFIG.music.volume;
  const set = on => { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Jeda musik' : 'Putar musik'); };
  OLS.startMusic = () => { if (CONFIG.music.startOnOpen && audio.paused) audio.play().then(() => set(true)).catch(() => {}); };
  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => set(true)).catch(() => {
        btn.classList.add('off'); btn.title = 'Tambahkan file assets/audio/music.mp3';
      });
    } else { audio.pause(); set(false); }
  });
  OLS.loader();
})();
