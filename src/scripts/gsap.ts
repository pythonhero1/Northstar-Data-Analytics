/**
 * Lazy GSAP + ScrollTrigger. Effects run only when motion is allowed (OS setting and
 * the site's pause toggle). Turning motion off reverts every tween and pin; turning it
 * back on re-applies them. Content is complete without any of this.
 */
import { motionOK } from './motion';
type G = typeof import('gsap').gsap;
type ST = typeof import('gsap/ScrollTrigger').ScrollTrigger;
type Setup = (gsap: G, ScrollTrigger: ST) => void | (() => void);
let lib: Promise<{ gsap: G; ScrollTrigger: ST }> | null = null;
const load = () => (lib ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, s]) => {
  g.gsap.registerPlugin(s.ScrollTrigger);
  return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
}));

export function scrollFx(setup: Setup) {
  let ctx: gsap.Context | null = null;
  const start = async () => {
    if (ctx || !motionOK()) return;
    const { gsap, ScrollTrigger } = await load();
    if (!motionOK()) return;
    ctx = gsap.context(() => setup(gsap, ScrollTrigger));
    ScrollTrigger.refresh();
  };
  const stop = () => { ctx?.revert(); ctx = null; };
  document.addEventListener('ns:motion', () => (motionOK() ? start() : stop()));
  start();
}
