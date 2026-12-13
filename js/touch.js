/* touch.js — efek interaktif pointer & sentuh: air (hero + penutup), magnet (tombol), stiker mengikuti gestur, jejak hati (penutup) */
window.OLS = window.OLS || {};

OLS.touch = function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* 1. EFEK AIR — riak di atas foto saat digeser / disentuh */
  function water(sec, anchor) {
    if (!sec || !anchor) return;
    const cv = document.createElement('canvas');
    cv.className = 'ripple'; cv.setAttribute('aria-hidden', 'true');
    anchor.insertAdjacentElement('afterend', cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, rings = [], run = false, last = 0, lx = -99, ly = -99;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = sec.clientWidth; H = sec.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    size(); new ResizeObserver(size).observe(sec);

    const draw = (t, dt) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      rings = rings.filter(g => {
        g.r += dt * (g.big ? .2 : .14); const p = g.r / g.max; if (p >= 1) return false;
        const a = (1 - p) * (1 - p);
        const grd = ctx.createRadialGradient(g.x, g.y, g.r * .6, g.x, g.y, g.r);
        grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(1, `rgba(255,255,255,${.1 * a})`);
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 6.2832); ctx.fill();
        [[1, .55], [.74, .32], [.5, .18]].forEach(([k, o]) => {
          ctx.strokeStyle = `rgba(255,255,255,${o * a})`; ctx.lineWidth = 1.6 * (1 - p) + .4;
          ctx.beginPath(); ctx.arc(g.x, g.y, g.r * k, 0, 6.2832); ctx.stroke();
        });
        return true;
      });
      if (!rings.length) { ctx.clearRect(0, 0, W, H); gsap.ticker.remove(draw); run = false; }
    };
    const add = (x, y, big) => {
      rings.push({ x, y, r: 0, max: big ? 300 : 170, big });
      if (rings.length > 14) rings.shift();
      if (!run) { run = true; gsap.ticker.add(draw); }
    };
    const pos = e => { const r = sec.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    sec.addEventListener('pointermove', e => {
      const now = performance.now(); if (now - last < 70) return;
      const [x, y] = pos(e); if (Math.hypot(x - lx, y - ly) < 16) return;
      last = now; lx = x; ly = y; add(x, y, false);
    }, { passive: true });
    sec.addEventListener('pointerdown', e => { const [x, y] = pos(e); add(x, y, true); setTimeout(() => add(x, y, false), 140); }, { passive: true });
  }
  water(document.querySelector('.hero'), document.querySelector('.hero__shade'));
  water(document.querySelector('.close'), document.querySelector('.close__shade'));

  /* 2 + 3. MAGNET (tombol) & STIKER MENGIKUTI GESTUR — memakai properti CSS `translate`, tidak bentrok dengan animasi GSAP */
  let px = 0, py = 0, active = false;
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; active = true; }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') active = false; }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => (active = false));

  const make = (el, rad, k, max) => ({ el, rad, k, max, cx: 0, cy: 0, vis: true });
  const mags = [...document.querySelectorAll('.btn, .music, #toTop')].map(el => make(el, 150, .35, 16));
  const decos = [...document.querySelectorAll('.deco')].map(el => Object.assign(make(el, 300, .2, 26), { vis: false }));
  const io = new IntersectionObserver(es => es.forEach(e => (decos.find(d => d.el === e.target).vis = e.isIntersecting)), { rootMargin: '200px' });
  decos.forEach(d => io.observe(d.el));

  gsap.ticker.add(() => {
    for (const o of mags.concat(decos)) {
      if (!o.vis && !o.cx && !o.cy) continue;
      let tx = 0, ty = 0;
      if (active && o.vis) {
        const r = o.el.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2 - o.cx), dy = py - (r.top + r.height / 2 - o.cy), d = Math.hypot(dx, dy);
        if (d < o.rad) {
          const f = 1 - d / o.rad; tx = dx * f * o.k * 2; ty = dy * f * o.k * 2;
          const m = Math.hypot(tx, ty); if (m > o.max) { tx *= o.max / m; ty *= o.max / m; }
        }
      }
      o.cx += (tx - o.cx) * .12; o.cy += (ty - o.cy) * .12;
      if (Math.abs(o.cx) < .02 && Math.abs(o.cy) < .02 && !tx && !ty) { o.cx = o.cy = 0; o.el.style.translate = ''; }
      else o.el.style.translate = `${o.cx.toFixed(2)}px ${o.cy.toFixed(2)}px`;
    }
  });

  /* 4. JEJAK HATI — mengikuti gerakan jari/mouse di section penutup */
  const close = document.querySelector('.close');
  if (close) {
    let n = 0, lx = -99, ly = -99;
    close.addEventListener('pointermove', e => {
      const r = close.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (n > 20 || Math.hypot(x - lx, y - ly) < 54) return; lx = x; ly = y; n++;
      const h = new Image(); h.src = 'assets/stickers/hearts.png'; h.alt = ''; h.className = 'trail';
      h.style.width = gsap.utils.random(20, 34) + 'px'; close.appendChild(h);
      gsap.fromTo(h, { x: x - 14, y: y - 14, scale: .2, opacity: .95, rotation: gsap.utils.random(-25, 25) },
        { x: x - 14 + gsap.utils.random(-30, 30), y: y - gsap.utils.random(90, 150), scale: 1, opacity: 0, rotation: '+=' + gsap.utils.random(-35, 35), duration: 1.7, ease: 'power2.out',
          onComplete: () => { h.remove(); n--; } });
    }, { passive: true });
  }
};
