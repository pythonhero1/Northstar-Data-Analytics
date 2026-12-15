// Small helpers shared by the interactive service demos.
import { motionOK } from './motion';

export type DemoRoot = HTMLElement;
export const $ = <T extends Element = HTMLElement>(r: ParentNode, s: string) => r.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(r: ParentNode, s: string) => Array.from(r.querySelectorAll<T>(s));
export const wait = (ms: number) => new Promise<void>((res) => setTimeout(res, motionOK() ? ms : 0));
export const fmt = (n: number, d = 0) => n.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
export const money = (n: number) => '£' + fmt(n, n % 1 ? 2 : 0);

/** Run setup for every instance of a demo; setup returns a reset function. */
export function demo(id: string, setup: (root: DemoRoot, ctx: Ctx) => void | (() => void)) {
  document.querySelectorAll<HTMLElement>(`[data-demo="${id}"]`).forEach((root) => {
    const st = root.querySelector<HTMLElement>('[data-demo-status]');
    const resetBtn = root.querySelector<HTMLButtonElement>('[data-demo-reset]');
    const initial = root.querySelector('.demo-body')!.innerHTML;
    let cleanup: void | (() => void);
    const ctx: Ctx = {
      status: (m) => { if (st) st.textContent = m; },
      touched: () => { if (resetBtn) resetBtn.hidden = false; },
    };
    const start = () => { cleanup = setup(root, ctx); };
    resetBtn?.addEventListener('click', () => {
      if (typeof cleanup === 'function') cleanup();
      root.querySelector('.demo-body')!.innerHTML = initial;
      ctx.status('Demo reset.');
      resetBtn.hidden = true;
      start();
    });
    root.classList.add('is-live');
    start();
  });
}
export interface Ctx { status: (m: string) => void; touched: () => void }

export function logLine(ol: HTMLElement, msg: string, cls = 'ok', t?: string) {
  const li = document.createElement('li');
  const time = document.createElement('time');
  time.textContent = t ?? new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const s = document.createElement('span');
  s.className = cls; s.textContent = msg;
  li.append(time, s); ol.append(li);
  ol.scrollTop = ol.scrollHeight;
}
export const flash = (el: Element) => { el.classList.remove('is-new'); void (el as HTMLElement).offsetWidth; el.classList.add('is-new'); };
