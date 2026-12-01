#!/usr/bin/env node
/**
 * Generates Northstar's original Lottie assets into public/lottie/.
 * Authored in code (no third-party source) so geometry, timing and the
 * palette stay auditable and match the design tokens in src/styles/global.css.
 *   node scripts/build-lottie.mjs
 * Output (60 fps, Lottie 5.7 schema, shapes only, no expressions):
 *   connector-h.json  72x24  horizontal route: dashed trail draws, packet travels, arrives
 *   connector-v.json  24x48  vertical variant for stacked/mobile layouts
 *   status.json       40x40  status change: spinning ring -> filled badge with check
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/lottie/', import.meta.url));
mkdirSync(out, { recursive: true });

// Design tokens (global.css @theme)
const hex = (h) => [1, 3, 5].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 1000) / 1000).concat(1);
const BRAND = hex('#207de9');
const BRAND_STRONG = hex('#175bb5');
const PALE_LINE = hex('#b7c7da');
const WHITE = hex('#ffffff');

const EASE_OUT = { i: { x: [0.25], y: [1] }, o: { x: [0.55], y: [0] } };
const EASE_SPATIAL = { i: { x: 0.25, y: 1 }, o: { x: 0.55, y: 0 } };
const kf = (frames, ease = EASE_OUT) => ({ a: 1, k: frames.map(([t, s], n) => (n < frames.length - 1 ? { t, s, ...ease } : { t, s })) });
const val = (k) => ({ a: 0, k });
const tr = (o = {}) => ({ ty: 'tr', p: val([0, 0]), a: val([0, 0]), s: val([100, 100]), r: val(0), o: val(100), sk: val(0), sa: val(0), ...o });
const ks = (o = {}) => ({ o: val(100), r: val(0), p: val([0, 0, 0]), a: val([0, 0, 0]), s: val([100, 100, 100]), ...o });
const layer = (ind, nm, shapes, extra = {}, op = 60) => ({ ddd: 0, ind, ty: 4, nm, sr: 1, ks: ks(extra.ks), ao: 0, shapes, ip: 0, op, st: 0, bm: 0 });
const path = (v) => ({ ty: 'sh', ks: val({ i: v.map(() => [0, 0]), o: v.map(() => [0, 0]), v, c: false }) });
const stroke = (c, w, dash) => ({ ty: 'st', c: val(c), o: val(100), w: val(w), lc: 2, lj: 2, ...(dash ? { d: [{ n: 'd', nm: 'dash', v: val(dash[0]) }, { n: 'g', nm: 'gap', v: val(dash[1]) }, { n: 'o', nm: 'offset', v: val(0) }] } : {}) });
const fill = (c) => ({ ty: 'fl', c: val(c), o: val(100), r: 1 });
const trim = (end) => ({ ty: 'tm', s: val(0), e: end, o: val(0), m: 1 });
const ellipse = (size) => ({ ty: 'el', p: val([0, 0]), s: val([size, size]), d: 1 });
const anim = (nm, w, h, op, layers) => ({ v: '5.7.4', fr: 60, ip: 0, op, w, h, nm, ddd: 0, assets: [], layers, meta: { g: 'Northstar build-lottie.mjs (original)' } });

/** Route connector: faint guide, dashed trail drawn by trim, packet dot travels and settles at the end. */
function connector(nm, w, h, from, to) {
  const OP = 42; // 0.7 s; last frame is the readable resting state
  const draw = kf([[0, [0]], [36, [100]]]);
  const arrow = to[0] > from[0]
    ? [[to[0] - 6, to[1] - 5], to, [to[0] - 6, to[1] + 5]]
    : [[to[0] - 5, to[1] - 6], to, [to[0] + 5, to[1] - 6]];
  return anim(nm, w, h, OP, [
    // Packet (top layer)
    layer(1, 'packet', [{ ty: 'gr', nm: 'dot', it: [ellipse(7), fill(BRAND_STRONG), tr()] }], {
      ks: { p: kf([[0, [...from, 0]], [36, [...to, 0]]], EASE_SPATIAL), o: kf([[0, [0]], [6, [100]], [34, [100]], [42, [0]]]) },
    }, OP),
    // Arrowhead appears on arrival
    layer(2, 'arrow', [{ ty: 'gr', nm: 'arrow', it: [path(arrow), stroke(BRAND_STRONG, 2.25), tr()] }], { ks: { o: kf([[30, [0]], [40, [100]]]) } }, OP),
    // Dashed trail
    layer(3, 'trail', [{ ty: 'gr', nm: 'trail', it: [path([from, to]), stroke(BRAND, 2.25, [5, 5]), trim(draw), tr()] }], {}, OP),
    // Faint guide visible from frame 0 so the route reads before it animates
    layer(4, 'guide', [{ ty: 'gr', nm: 'guide', it: [path([from, to]), stroke(PALE_LINE, 1.5), tr()] }], {}, OP),
  ]);
}

/** Status change: ring spins (working), then a filled blue badge scales in and a check draws. */
function status() {
  const OP = 54; // 0.9 s
  const c = [20, 20];
  return anim('status', 40, 40, OP, [
    layer(1, 'check', [{ ty: 'gr', nm: 'check', it: [path([[13.5, 20.5], [18, 25], [27, 15.5]]), stroke(WHITE, 3), trim(kf([[34, [0]], [48, [100]]])), tr()] }], { ks: { p: val([0, 0, 0]) } }, OP),
    layer(2, 'badge', [{ ty: 'gr', nm: 'badge', it: [ellipse(30), fill(BRAND_STRONG), tr()] }], {
      ks: { p: val([...c, 0]), s: kf([[26, [0, 0, 100]], [36, [112, 112, 100]], [42, [100, 100, 100]]]) },
    }, OP),
    layer(3, 'ring', [{ ty: 'gr', nm: 'ring', it: [ellipse(28), stroke(BRAND, 3), trim(val(70)), tr()] }], {
      ks: { p: val([...c, 0]), r: kf([[0, [0]], [30, [360]]], { i: { x: [0.5], y: [0.5] }, o: { x: [0.5], y: [0.5] } }), o: kf([[0, [100]], [26, [100]], [32, [0]]]) },
    }, OP),
    layer(4, 'track', [{ ty: 'gr', nm: 'track', it: [ellipse(28), stroke(hex('#d9e3ef'), 3), tr()] }], { ks: { p: val([...c, 0]), o: kf([[0, [100]], [26, [100]], [32, [0]]]) } }, OP),
  ]);
}

const files = {
  'connector-h.json': connector('connector-h', 72, 24, [4, 12], [68, 12]),
  'connector-v.json': connector('connector-v', 24, 48, [12, 4], [12, 44]),
  'status.json': status(),
};
for (const [name, data] of Object.entries(files)) {
  writeFileSync(out + name, JSON.stringify(data));
  console.log(`wrote public/lottie/${name} (${JSON.stringify(data).length} bytes, ${data.op} frames @ ${data.fr} fps)`);
}
