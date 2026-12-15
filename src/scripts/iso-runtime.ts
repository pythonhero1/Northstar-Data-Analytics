/** Moves packets along .iso-flow paths while the scene is on screen. Exposes a pulse() API for scenario engines. */
import { motionOK } from './motion';
const NS = 'http://www.w3.org/2000/svg';
type Packet = { el: SVGCircleElement; t: number; path: SVGPathElement; len: number; dur: number; once?: () => void };
const scenes = new Map<SVGSVGElement, { visible: boolean; packets: Packet[] }>();
let raf = 0, last = 0;

function addPacket(path: SVGPathElement, t: number, opts: { r?: number; color?: string; once?: () => void; dur?: number } = {}) {
  const svg = path.ownerSVGElement!;
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('r', String(opts.r ?? 3.6));
  c.setAttribute('fill', opts.color ?? path.dataset.color ?? '#207de9');
  if (path.dataset.glow) c.setAttribute('filter', path.dataset.glow);
  c.classList.add('iso-packet');
  path.parentNode!.appendChild(c);
  const p: Packet = { el: c, t, path, len: path.getTotalLength(), dur: (opts.dur ?? Number(path.dataset.dur ?? 2.4)) * 1000, once: opts.once };
  scenes.get(svg)?.packets.push(p);
  place(p);
  return p;
}
function place(p: Packet) {
  const pt = p.path.getPointAtLength((p.t % 1) * p.len);
  p.el.setAttribute('cx', String(pt.x));
  p.el.setAttribute('cy', String(pt.y));
}
function tick(now: number) {
  raf = 0;
  const dt = last ? Math.min(64, now - last) : 16;
  last = now;
  let any = false;
  scenes.forEach((s) => {
    if (!s.visible) return;
    s.packets = s.packets.filter((p) => {
      p.t += dt / p.dur;
      if (p.once && p.t >= 1) { p.el.remove(); p.once(); return false; }
      place(p);
      return true;
    });
    any = true;
  });
  if (any && motionOK() && !document.hidden) raf = requestAnimationFrame(tick);
  else last = 0;
}
const go = () => { if (!raf && motionOK()) raf = requestAnimationFrame(tick); };

document.querySelectorAll<SVGSVGElement>('svg[data-iso-scene]').forEach((svg) => {
  const state = { visible: false, packets: [] as Packet[] };
  scenes.set(svg, state);
  svg.querySelectorAll<SVGPathElement>('.iso-flow[data-idle]').forEach((path) => {
    const n = Number(path.dataset.packets ?? 2);
    for (let i = 0; i < n; i++) addPacket(path, i / n);
  });
  new IntersectionObserver((es) => { state.visible = es[0].isIntersecting; if (state.visible) go(); }).observe(svg);
});
document.addEventListener('visibilitychange', go);
document.addEventListener('ns:motion', () => {
  const hide = !motionOK();
  document.querySelectorAll<SVGElement>('.iso-packet').forEach((c) => c.style.setProperty('display', hide ? 'none' : ''));
  go();
});
if (!motionOK()) document.documentElement.classList.add('iso-still');

/** Send one packet along a named flow, resolving when it arrives (immediately when motion is off). */
export function pulse(svg: SVGSVGElement, flowId: string, opts: { color?: string; dur?: number } = {}) {
  return new Promise<void>((res) => {
    const path = svg.querySelector<SVGPathElement>(`[data-flow-id="${flowId}"] .iso-flow`);
    if (!path || !motionOK()) return res();
    addPacket(path, 0, { r: 6, color: opts.color ?? '#5ab0ff', once: res, dur: opts.dur ?? 0.9 });
    path.closest('.iso-flow-g')?.classList.add('is-hot');
    setTimeout(() => path.closest('.iso-flow-g')?.classList.remove('is-hot'), (opts.dur ?? 0.9) * 1000 + 400);
    go();
  });
}
