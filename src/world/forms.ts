// The shapes the points settle into once the journey is over. Each returns N points as [x, y, z, tone].
// tone: 0 deep green, 1 white light, 2 ember (danger).
import { BD, CITIES } from './bd';

const gauss = () => Math.random() + Math.random() + Math.random() - 1.5;
const make = (n: number, f: (i: number) => [number, number, number, number]) => {
  const a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) a.set(f(i), i * 4);
  return a;
};

/** Loose stars: where the points wait before they mean anything. */
export const cloud = (n: number) => make(n, () => {
  const r = 34 + Math.pow(Math.random(), 0.6) * 90, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1);
  return [r * Math.sin(b) * Math.cos(a), r * Math.cos(b) * 0.8, r * Math.sin(b) * Math.sin(a) * 0.7, Math.random() * 0.5];
});

/** Bangladesh at night, its towns standing up as light. */
export function bangladesh(n: number) {
  const S = 7.3, proj = (lo: number, la: number) => [(lo - 90.35) * 0.9157 * S, (la - 23.7) * S];
  const inside = (x: number, y: number) => {
    let hit = false;
    for (const p of BD) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
    }
    return hit;
  };
  const edges: [number, number, number, number, number][] = []; let len = 0;
  for (const p of BD) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); len += l; edges.push([a[0], a[1], b[0], b[1], len]); }
  return make(n, (i) => {
    if (i % 100 < 13) {
      const r = Math.random() * len, e = edges.find((x) => x[4] >= r)!, k = Math.random(), [x, y] = proj((e[0] + (e[2] - e[0]) * k) / 100, (e[1] + (e[3] - e[1]) * k) / 100);
      return [x, y, gauss() * 0.16, 0.6];
    }
    for (let t = 0; t < 400; t++) {
      const town = Math.random() < 0.4 ? CITIES[Math.floor(Math.pow(Math.random(), 1.5) * CITIES.length)] : null;
      const lo = town ? town[0] + gauss() * 0.3 * (0.4 + town[2]) : 88 + Math.random() * 4.75, la = town ? town[1] + gauss() * 0.3 * (0.4 + town[2]) : 20.6 + Math.random() * 6.1;
      if (!inside(lo * 100, la * 100)) continue;
      let g = 0; for (const c of CITIES) g += c[2] * Math.exp(-((lo - c[0]) ** 2 + (la - c[1]) ** 2) / 0.018);
      const [x, y] = proj(lo, la);
      return [x, y, Math.min(1, g) * Math.random() * 8, Math.min(1, 0.1 + g * 1.1)];
    }
    return [0, 0, 0, 0];
  });
}

/** The 30-day forecast as a landscape; what sits under the safe limit glows ember. */
export const landscape = (n: number, cash: number[], reserve: number) => make(n, () => {
  const u = Math.random(), v = Math.random(), d = u * (cash.length - 1), i = Math.min(cash.length - 2, Math.floor(d)), k = d - i, c = cash[i] + (cash[i + 1] - cash[i]) * k * k * (3 - 2 * k);
  const h = Math.max(-9, Math.min(13, (c - reserve) / 32000)), f = Math.exp(-((v - 0.42) ** 2) * 9);
  const x = (u - 0.5) * 108, z = (0.5 - v) * 62;
  return [x, h * f + Math.sin(x * 0.21 + z * 0.17) * 0.7 - 9, z, c < reserve && f > 0.35 ? 2 : 0.12 + f * 0.6 * Math.random()];
});

/** A thin disc with an empty middle, where the phone stands. Lies in the XZ plane; the shader spins it. */
export const disc = (n: number) => make(n, () => {
  const band = Math.random(), r = band < 0.3 ? 21 + gauss() * 0.35 : band < 0.5 ? 29 + gauss() * 0.3 : 19 + Math.pow(Math.random(), 1.4) * 30, a = Math.random() * 6.283;
  return [Math.cos(a) * r, gauss() * 0.5, Math.sin(a) * r, band < 0.5 ? 0.75 : Math.random() * 0.45];
});

/** Nodes on a sphere with strands between them: many small records, one picture. */
export function sphere(n: number) {
  const R = 18, nodes = Array.from({ length: 46 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 46, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r * R, y * R, Math.sin(a) * r * R]; });
  const links: [number[], number[]][] = [];
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 11) links.push([a, b]); }));
  return make(n, (i) => {
    if (i % 10 < 3) { const p = nodes[i % 46], s = 0.42; return [p[0] + gauss() * s, p[1] + gauss() * s, p[2] + gauss() * s, 1]; }
    if (i % 10 < 8) {
      const [a, b] = links[Math.floor(Math.random() * links.length)], k = Math.random(), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k, f = R / Math.hypot(x, y, z);
      return [x * f + gauss() * 0.06, y * f + gauss() * 0.06, z * f + gauss() * 0.06, 0.35];
    }
    const r = R * Math.cbrt(Math.random()) * 0.9, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1);
    return [r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a), 0.05];
  });
}

/** Anything that can be drawn flat, given thickness: a sign, a shield, the taka. */
export function solidFrom(n: number, size: number, depth: number, draw: (g: CanvasRenderingContext2D, s: number) => void, halo = 0) {
  const s = 360, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; draw(g, s);
  const px = g.getImageData(0, 0, s, s).data, on = (x: number, y: number) => x >= 0 && y >= 0 && x < s && y < s && px[(y * s + x) * 4 + 3] > 120;
  const fill: number[] = [], rim: number[] = [];
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) if (on(x, y)) { fill.push(x, y); if (!on(x - 2, y) || !on(x + 2, y) || !on(x, y - 2) || !on(x, y + 2)) rim.push(x, y); }
  if (!fill.length) fill.push(s / 2, s / 2);
  if (!rim.length) rim.push(s / 2, s / 2);
  return make(n, (i) => {
    if (halo && i % 100 < halo) { const a = Math.random() * 6.283, r = size * 0.72 + gauss() * 0.25 + (i % 3 ? 0 : 2.4); return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.4, 0.55]; }
    const edge = i % 10 < 5, list = edge ? rim : fill, k = Math.floor((Math.random() * list.length) / 2) * 2;
    const z = edge ? (Math.random() - 0.5) * depth * 2 : (Math.random() < 0.5 ? -1 : 1) * depth;
    return [((list[k] + Math.random()) / s - 0.5) * size, (0.5 - (list[k + 1] + Math.random()) / s) * size, z, edge ? 0.95 : 0.18 + Math.random() * 0.25];
  });
}
