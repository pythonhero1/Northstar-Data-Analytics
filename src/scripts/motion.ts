/** Site-wide motion. Server HTML is always complete; this only enhances it. */
const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
export const motionOK = () => !reduce.matches && root.dataset.motion !== 'off';
const all = <T extends Element>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const onMotionChange = (fn: () => void) => { document.addEventListener('ns:motion', fn); reduce.addEventListener('change', fn); };

/* ---------- Pause control ---------- */
const toggle = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
if (toggle) {
  const label = toggle.querySelector<HTMLElement>('[data-motion-label]')!;
  const paint = () => {
    const off = root.dataset.motion === 'off';
    label.textContent = off ? 'Play animations' : 'Pause animations';
    toggle.classList.toggle('is-off', off);
    toggle.hidden = reduce.matches; // the system setting already stops motion
  };
  toggle.addEventListener('click', () => {
    const off = root.dataset.motion !== 'off';
    if (off) root.dataset.motion = 'off'; else delete root.dataset.motion;
    try { localStorage.setItem('ns-motion', off ? 'off' : 'on'); } catch { /* private mode */ }
    paint();
    document.dispatchEvent(new Event('ns:motion'));
  });
  reduce.addEventListener('change', paint);
  paint();
}
for (const ev of ['pageswap', 'pagereveal']) {
  window.addEventListener(ev, (e) => { if (!motionOK()) (e as unknown as { viewTransition?: { skipTransition(): void } }).viewTransition?.skipTransition(); });
}

/* ---------- Scroll progress, header, back to top ---------- */
const header = document.querySelector<HTMLElement>('[data-site-header]');
const top = document.querySelector<HTMLButtonElement>('[data-to-top]');
let ticking = false;
const onScroll = () => {
  ticking = false;
  const max = root.scrollHeight - innerHeight;
  root.style.setProperty('--scroll', String(max > 0 ? Math.min(1, scrollY / max) : 0));
  header?.classList.toggle('is-scrolled', scrollY > 24);
  top?.classList.toggle('is-on', scrollY > innerHeight * 0.8);
  if (top) top.tabIndex = scrollY > innerHeight * 0.8 ? 0 : -1;
  // Timelines fill as they pass the middle of the screen.
  all<HTMLElement>('[data-timeline]').forEach((t) => {
    const r = t.getBoundingClientRect();
    const now = motionOK() ? Math.max(0, Math.min(1, (innerHeight * 0.72 - r.top) / Math.max(r.height, 160))) : 1;
    const p = Math.max(now, Number(t.dataset.p ?? 0)); // stays filled once passed
    t.dataset.p = String(p);
    t.style.setProperty('--p', p.toFixed(3));
    const steps = all<HTMLElement>('[data-timeline-step]', t);
    steps.forEach((s, i) => s.classList.toggle('is-done', p >= (i + 0.35) / steps.length));
  });
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onMotionChange(onScroll);
onScroll();
top?.addEventListener('click', () => {
  scrollTo({ top: 0, behavior: motionOK() ? 'smooth' : 'auto' });
  document.getElementById('main')?.focus({ preventScroll: true });
});

/* ---------- Scroll reveals (only for content that starts below the screen) ---------- */
const REVEAL = 'h2, .lede, .eyebrow, .card, .aud-card, .ind-link, .prob, .svc-row, .scn, .wf-frame, .faq, .check-list > li, .stat, .tl-step, .illus-frame, .band';
if (motionOK() && 'IntersectionObserver' in window) {
  const set = new Set(all<HTMLElement>('main section').flatMap((s) => all<HTMLElement>(REVEAL, s)));
  const targets = [...set].filter((el) => {
    if (el.closest('.sr-only, dialog, [hidden], [data-no-reveal], .carousel, .sx-panel, [data-detail]')) return false;
    for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return false;
    return el.getBoundingClientRect().top > innerHeight * 0.92;
  });
  const show = (el: HTMLElement) => { el.style.removeProperty('opacity'); delete el.dataset.rv; };
  targets.forEach((el) => { el.style.opacity = '0'; el.dataset.rv = ''; });
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      const el = e.target as HTMLElement;
      io.unobserve(el);
      if (el.dataset.rv === undefined) return;
      show(el);
      if (!motionOK()) return;
      const sibs = el.parentElement ? all(':scope > *', el.parentElement) : [];
      const n = sibs.indexOf(el);
      const from = el.matches('h2, .eyebrow, .lede') ? 'translateX(-32px)'
        : el.matches('.illus-frame, .wf-frame, .band') ? 'translateY(40px) scale(.95)'
        : el.matches('.check-list > li, .faq, .svc-row') ? 'translateX(28px)'
        : n % 2 ? 'translateY(46px) rotate(1.2deg)' : 'translateY(46px) rotate(-1.2deg)';
      el.animate([{ opacity: 0, transform: from, filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 720, delay: Math.min(i, 7) * 75, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.05 });
  targets.forEach((el) => io.observe(el));
  const showAll = () => targets.forEach(show);
  addEventListener('beforeprint', showAll);
  onMotionChange(() => { if (!motionOK()) showAll(); });
}

/* ---------- Count-up numbers ---------- */
if (motionOK()) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target as HTMLElement;
    const end = Number(el.dataset.count);
    const t0 = performance.now();
    const step = (t: number) => {
      const p = motionOK() ? Math.min(1, (t - t0) / 1300) : 1;
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  all('[data-count]').forEach((el) => io.observe(el));
}

/* ---------- Pointer effects: spotlight, tilt, magnetic buttons, ripple ---------- */
if (fine.matches) {
  document.addEventListener('pointermove', (e) => {
    const t = e.target as Element;
    const el = t.closest?.<HTMLElement>('.card, .aud-card, .band, .ind-link, .prob, .svc-row, [data-tilt]');
    if (!el || !motionOK()) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    if (el.matches('.card-link, .aud-card, [data-tilt]')) {
      const k = el.matches('[data-tilt]') ? 5 : 7;
      el.style.setProperty('--ry', `${((x / r.width - 0.5) * k).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - y / r.height) * k).toFixed(2)}deg`);
    }
  }, { passive: true });
  all<HTMLElement>('.card-link, .aud-card, [data-tilt]').forEach((el) => el.addEventListener('pointerleave', () => {
    el.style.removeProperty('--rx'); el.style.removeProperty('--ry');
  }));
  all<HTMLElement>('main .btn-primary, header .btn-primary').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      if (!motionOK()) return;
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.1).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.18).toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => b.style.removeProperty('translate'));
  });
}
document.addEventListener('pointerdown', (e) => {
  const b = (e.target as Element).closest?.<HTMLElement>('.btn, .band-opt');
  if (!b || !motionOK()) return;
  const r = b.getBoundingClientRect();
  const s = document.createElement('span');
  s.className = 'ripple';
  s.setAttribute('aria-hidden', 'true');
  s.style.left = `${e.clientX - r.left}px`;
  s.style.top = `${e.clientY - r.top}px`;
  b.append(s);
  setTimeout(() => s.remove(), 650);
});

/* ---------- Star network behind heroes ---------- */
all<HTMLCanvasElement>('canvas[data-stars]').forEach((cv) => {
  const ctx = cv.getContext('2d');
  const host = cv.parentElement?.parentElement;
  if (!ctx || !host) return;
  let w = 0, h = 0, raf = 0, seen = false;
  let mouse: { x: number; y: number } | null = null;
  let pts: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * d; cv.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(64, (w * h) / 13000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: 1 + Math.random() * 1.8 }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    pts.forEach((p, i) => {
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) { ctx.strokeStyle = `rgba(32,125,233,${0.2 * (1 - d / 120)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      if (mouse) {
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < 190) { ctx.strokeStyle = `rgba(23,91,181,${0.5 * (1 - d / 190)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      ctx.fillStyle = 'rgba(32,125,233,.42)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    });
  };
  const loop = () => {
    raf = 0;
    if (!seen || document.hidden || !motionOK()) return;
    pts.forEach((p) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    });
    draw();
    raf = requestAnimationFrame(loop);
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(loop); };
  size(); draw();
  new ResizeObserver(() => { size(); draw(); }).observe(cv);
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) go(); }).observe(cv);
  document.addEventListener('visibilitychange', go);
  onMotionChange(go);
  host.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; }, { passive: true });
  host.addEventListener('pointerleave', () => { mouse = null; });
});

/* ---------- Live illustrations: steps light up in turn; hover or tap to pick one ---------- */
all<HTMLElement>('.illus-frame, [data-orbit]').forEach((box) => {
  const items = all<HTMLElement>('.step-pill, .redir, .flow-node, .lane, .src-pill, .block-chip, .mb-part, [data-orbit-item]', box);
  if (items.length < 2) return;
  let i = -1, seen = false, held = false;
  const mark = (n: number) => { i = n; items.forEach((el, k) => el.classList.toggle('is-live', k === n)); };
  items.forEach((el, k) => {
    el.addEventListener('pointerenter', () => { held = true; mark(k); });
    el.addEventListener('pointerleave', () => { held = false; });
  });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; }, { threshold: 0.2 }).observe(box);
  setInterval(() => { if (seen && !held && !document.hidden && motionOK()) mark((i + 1) % items.length); }, 1500);
  onMotionChange(() => { if (!motionOK()) mark(-1); });
});

/* ---------- Rotating phrase ---------- */
all<HTMLElement>('[data-rotator]').forEach((el) => {
  const words = JSON.parse(el.dataset.rotator!) as string[];
  let i = 0;
  setInterval(() => {
    if (!motionOK() || document.hidden) return;
    i = (i + 1) % words.length;
    el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-70%)' }], { duration: 220, easing: 'ease-in' }).onfinish = () => {
      el.textContent = words[i];
      el.animate([{ opacity: 0, transform: 'translateY(70%)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
  }, 2600);
});

/* ---------- Carousels ---------- */
all<HTMLElement>('[data-carousel]').forEach((c) => {
  const track = c.querySelector<HTMLElement>('.carousel')!;
  const prev = c.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = c.querySelector<HTMLButtonElement>('[data-next-slide]')!;
  const bar = c.querySelector<HTMLElement>('[data-carousel-bar]');
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft > max - 4;
    bar?.style.setProperty('--p', String(max > 0 ? track.scrollLeft / max : 1));
  };
  const move = (d: number) => track.scrollBy({ left: d * ((track.firstElementChild as HTMLElement).offsetWidth + 16), behavior: motionOK() ? 'smooth' : 'auto' });
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  c.classList.add('is-ready');
  sync();
});

/* ---------- Article contents highlight ---------- */
const toc = all<HTMLAnchorElement>('[data-toc] a');
if (toc.length) {
  const heads = toc.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter((h): h is HTMLElement => !!h);
  const spy = () => {
    let cur = heads[0];
    heads.forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * 0.35) cur = h; });
    toc.forEach((a) => { if (a.hash === `#${cur?.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', spy, { passive: true });
  spy();
}
