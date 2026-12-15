/**
 * Isometric projection used by every Northstar illustration.
 * World units are pixels on the ground grid; z is height.
 * Screen x = (x - y) * C, screen y = (x + y) * S - z  (30° isometric).
 */
export const C = Math.cos(Math.PI / 6);
export const S = 0.5;
export type Pt = [number, number];
export const P = (x: number, y: number, z = 0): Pt => [(x - y) * C, (x + y) * S - z];
const f = (n: number) => Math.round(n * 10) / 10;
export const pts = (list: Pt[]) => list.map(([a, b]) => `${f(a)},${f(b)}`).join(' ');

export interface Box { x: number; y: number; z?: number; w: number; d: number; h: number }
/** Visible faces of a box: top, left (faces +y, lower left), right (faces +x, lower right). */
export function prism({ x, y, z = 0, w, d, h }: Box) {
  const t = z + h;
  return {
    top: pts([P(x, y, t), P(x + w, y, t), P(x + w, y + d, t), P(x, y + d, t)]),
    left: pts([P(x, y + d, t), P(x + w, y + d, t), P(x + w, y + d, z), P(x, y + d, z)]),
    right: pts([P(x + w, y, t), P(x + w, y + d, t), P(x + w, y + d, z), P(x + w, y, z)]),
    shadow: pts([P(x + 6, y + 6, z), P(x + w + 14, y + 6, z), P(x + w + 14, y + d + 14, z), P(x + 6, y + d + 14, z)]),
  };
}
/** SVG matrices that map a flat drawing (u right, v down, in px) onto a face. */
export const onTop = (x: number, y: number, z: number) => { const [e, g] = P(x, y, z); return `matrix(${f(C)},${S},${f(-C)},${S},${f(e)},${f(g)})`; };
/** Right wall (plane x = const), u runs along -y, v runs down. Origin = top-left corner as seen. */
export const onRight = (x: number, y: number, z: number) => { const [e, g] = P(x, y, z); return `matrix(${f(C)},${-S},0,1,${f(e)},${f(g)})`; };
/** Left wall (plane y = const), u runs along +x, v runs down. */
export const onLeft = (x: number, y: number, z: number) => { const [e, g] = P(x, y, z); return `matrix(${f(C)},${S},0,1,${f(e)},${f(g)})`; };
/** Path through ground points (grid-aligned connectors). */
export const route = (list: [number, number, number?][]) => 'M' + list.map(([x, y, z = 0]) => P(x, y, z).map(f).join(' ')).join(' L');
/** Position of a world point as a percentage of a viewBox, for HTML overlays. */
export const pct = (vb: [number, number, number, number], x: number, y: number, z = 0) => {
  const [sx, sy] = P(x, y, z);
  return { left: `${f(((sx - vb[0]) / vb[2]) * 100)}%`, top: `${f(((sy - vb[1]) / vb[3]) * 100)}%` };
};

export const TONES = {
  white: ['#ffffff', '#e8eff9', '#d3dff0'],
  slate: ['#eef4fb', '#d6e2f1', '#bccde4'],
  blue: ['#3a91f2', '#1c66c6', '#134d9b'],
  deep: ['#1f4f9e', '#143a78', '#0d2a5a'],
  ink: ['#1b3666', '#102449', '#0a1934'],
  violet: ['#8f80f7', '#6b56e0', '#5240c2'],
  teal: ['#36c9ab', '#139a7d', '#0c7b64'],
  amber: ['#ffc977', '#e6a443', '#c78424'],
  glass: ['rgba(255,255,255,.82)', 'rgba(222,234,250,.78)', 'rgba(198,216,240,.78)'],
} as const;
export type Tone = keyof typeof TONES;

/** Mix a #rrggbb colour toward white (amt > 0) or black (amt < 0). Non-hex colours pass through. */
export function shade(c: string, amt: number) {
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) return c;
  const n = parseInt(m[1], 16), t = amt < 0 ? 0 : 255, a = Math.abs(amt);
  const ch = (s: number) => Math.round(((n >> s) & 255) + (t - ((n >> s) & 255)) * a).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}
/** Per-face lighting: key light from the upper left, so the top is brightest at its back corner and walls darken toward the ground. */
export const LIGHT = Object.fromEntries(Object.entries(TONES).map(([k, [t, l, r]]) => [k, {
  top: [shade(t, 0.22), t],
  left: [shade(l, 0.1), shade(l, -0.1)],
  right: [shade(r, 0.04), shade(r, -0.2)],
}])) as Record<Tone, { top: [string, string]; left: [string, string]; right: [string, string] }>;
