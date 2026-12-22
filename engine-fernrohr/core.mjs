// Fernrohr-Stil (gelb / pink / lila, nach Martins Entdeckerfreunde-Seite): Farben, Schriften, Helfer.
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
for (const w of [500, 600, 700, 800, 900]) {
  GlobalFonts.registerFromPath(path.join(HERE, 'fonts', `Inter-latin-${w}.ttf`), `In${w}`);
  GlobalFonts.registerFromPath(path.join(HERE, 'fonts', `Inter-latin-ext-${w}.ttf`), `In${w}x`);
}
GlobalFonts.registerFromPath(path.join(HERE, 'fonts', 'CaveatBrush-latin.ttf'), 'Hand');
export const font = (px, w = 800) => `${px}px In${w}, In${w}x`;
export const hand = px => `${px}px Hand`;

export const W = 1080, H = 1920, FPS = 30;
export { createCanvas, Path2D };
export const mk = (w = W, h = H) => { const c = createCanvas(w, h); return [c, c.getContext('2d')]; };

export const C = {
  ink: '#2E1120', ink2: '#5B3A4C', pink: '#E9005B', pinkL: '#FF4D8D', pinkD: '#A80046', yellow: '#FFD24B', yellowL: '#FFE58A', yellowD: '#E59E32',
  cream: '#FFF8EC', white: '#FFFFFF', lilac: '#E9D5F5', lilacM: '#B98AD6', purple: '#6B2A8C', purpleD: '#3A1454', night: '#1E0A33',
  brass: '#C99A4B', brassL: '#F2D59A', brassD: '#7A4C17',
};

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const io = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const out3 = t => 1 - Math.pow(1 - clamp(t), 3);
export const back = (t, s = 1.7) => { t = clamp(t); const c3 = s + 1; return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
export const spring = (t, f = 3.2, d = 5) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * Math.PI * t));
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// smooth 1-D noise, deterministic
export function noise1(x, seed = 0) { const h = i => { const s = Math.sin((i + seed * 57.31) * 127.1) * 43758.5453; return s - Math.floor(s); }; const i = Math.floor(x), f = x - i; return lerp(h(i), h(i + 1), f * f * (3 - 2 * f)) * 2 - 1; }
export function mix(c1, c2, t) { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = p(c1), b = p(c2); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); }
export function rgba(c, a) { const p = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; }

export const P = d => new Path2D(d);
export function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
export function rad(ctx, x, y, r0, r1, stops, fx = x, fy = y) { const g = ctx.createRadialGradient(fx, fy, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function withClip(ctx, p, fn) { ctx.save(); ctx.clip(p); fn(); ctx.restore(); }
export function glow(ctx, x, y, r, color, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, rgba(color, 0.95)], [0.35, rgba(color, 0.42)], [1, rgba(color, 0)]]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
export function softShadow(ctx, x, y, rx, ry, a = 0.25, color = C.ink) { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.fillStyle = rad(ctx, 0, 0, 0, rx, [[0, rgba(color, a)], [0.55, rgba(color, a * 0.55)], [1, rgba(color, 0)]]); ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }

// closed smooth curve through points (Catmull-Rom)
export function blob(pts, tension = 0.5, closed = true) {
  const p = new Path2D(); const n = pts.length; const g = i => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); const k = tension / 3 * 1.0;
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); }
  if (closed) p.closePath(); return p;
}
// tapered stroke along a quadratic curve: widths w0 → wm → w1
export function taper(ctx, x0, y0, cx, cy, x1, y1, w0, wm, w1, fill, n = 18) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    let dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = (t < 0.5 ? lerp(w0, wm, ss(0, 0.5, t)) : lerp(wm, w1, ss(0.5, 1, t))) / 2; L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]); }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const q of L.slice(1)) ctx.lineTo(q[0], q[1]); for (const q of R.reverse()) ctx.lineTo(q[0], q[1]); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

// ---------- dry brush, like the yellow loops on the site ----------
// pts: function u∈[0,1] → [x,y]
export function brush(ctx, f, width, color, { p = 1, seed = 3, n = 46, a = 1, dry = 0.5, steps = 110, p0 = 0 } = {}) {
  if (p <= p0) return; const r = rng(seed);
  const pt = [], nr = []; for (let i = 0; i <= steps; i++) { const u = i / steps; const a0 = f(Math.max(0, u - 0.004)), a1 = f(Math.min(1, u + 0.004)); const c = f(u); const dx = a1[0] - a0[0], dy = a1[1] - a0[1], l = Math.hypot(dx, dy) || 1; pt.push(c); nr.push([-dy / l, dx / l]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= a;
  for (let b = 0; b < n; b++) {
    const k = (b + 0.5) / n * 2 - 1; const edge = Math.abs(k); const off = k * width / 2 + (r() - 0.5) * width / n * 1.4;
    const st = r() * 0.03 * (0.3 + edge) + (r() < 0.25 ? r() * 0.02 : 0), en = 1 - r() * (0.02 + 0.07 * dry * (0.3 + edge));
    const lw = width / n * (1.3 + r() * 1.5) * (edge > 0.93 ? 0.6 : 1); const gapPh = r() * 20, gapF = 3 + r() * 5, gapT = 0.93 - dry * (0.28 + 0.34 * edge * r()); const phase = r() * 6;
    ctx.strokeStyle = r() < 0.16 ? mix(color, '#FFFFFF', 0.16) : r() < 0.12 ? mix(color, '#C77A12', 0.12) : color; ctx.lineWidth = lw; ctx.beginPath(); let pen = false;
    for (let i = 0; i <= steps; i++) { const u = i / steps; if (u < p0 || u > p || u < st || u > en) { pen = false; continue; }
      const dryness = Math.sin(u * gapF * 6.28 + gapPh) * 0.5 + 0.5; const gate = dryness * (0.55 + 0.45 * u); if (gate > gapT) { pen = false; continue; }
      const w2 = off * (0.93 + 0.07 * Math.sin(u * 9 + phase)); const x = pt[i][0] + nr[i][0] * w2, y = pt[i][1] + nr[i][1] * w2; if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; } }
    ctx.stroke();
  }
  ctx.restore();
}
// the double loop behind the people in the hero picture (Catmull-Rom through points, 0..1 box × size)
const LOOP = [[0.0, 0.42], [0.07, 0.5], [0.17, 0.47], [0.27, 0.3], [0.33, 0.13], [0.41, 0.045], [0.475, 0.12], [0.43, 0.3], [0.31, 0.45], [0.2, 0.62], [0.17, 0.8], [0.25, 0.92], [0.38, 0.88], [0.5, 0.66], [0.62, 0.36], [0.76, 0.13], [0.91, 0.1], [0.985, 0.23], [0.94, 0.42], [0.82, 0.6], [0.74, 0.76], [0.78, 0.93]];
export const spline = pts => u => { const n = pts.length - 1, v = clamp(u) * n, i = Math.min(n - 1, Math.floor(v)), f = v - i; const g = k => pts[clamp(k, 0, n)]; const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); const q = a => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * f + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * f * f + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * f * f * f); return [q(0), q(1)]; };
export const loops = (cx, cy, w = 900, h = 760) => spline(LOOP.map(([x, y]) => [cx + (x - 0.5) * w, cy + (y - 0.5) * h]));

// ---------- type in the style of the site ----------
export function tw(ctx, s, px, w = 900, ls = -0.045) { ctx.font = font(px, w); ctx.letterSpacing = `${px * ls}px`; ctx.wordSpacing = `${px * 0.09}px`; const m = ctx.measureText(s).width; return m; }
// tokens: [{t:'Wort', m:'mark'|'pink'|'under'|null}] per line
export function headline(ctx, lines, x, y, px, { align = 'center', lh = 1.08, k = 1, w = 900, color = C.ink, t = 0, tIn = null } = {}) {
  ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  let n = 0;
  lines.forEach((ln, i) => {
    const sp = px * 0.22; const ws = ln.map(o => tw(ctx, o.t, px, w)); const tot = ws.reduce((a, b) => a + b, 0) + sp * (ln.length - 1);
    let cx = align === 'center' ? x - tot / 2 : x; const by = y + i * px * lh;
    ln.forEach((o, j) => {
      const tt = tIn ? clamp((t - tIn(n, o)) / 0.32) : k; n++;
      if (tt > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(tt * 2); const dy = (1 - back(tt, 1.4)) * px * 0.35; ctx.translate(0, dy);
        if (o.m === 'mark') { const g = clamp((tt - 0.2) / 0.8); ctx.save(); ctx.translate(cx + ws[j] / 2, by - px * 0.35); ctx.rotate(-0.018); ctx.fillStyle = C.yellow; const mw = (ws[j] + px * 0.3); rr(ctx, -mw / 2, -px * 0.52, mw * out3(g), px * 1.02, px * 0.16); ctx.fill(); ctx.restore(); }
        if (o.m === 'under') { const g = out3((tt - 0.25) / 0.75); if (g > 0) { ctx.save(); ctx.strokeStyle = C.pink; ctx.lineCap = 'round'; ctx.lineWidth = px * 0.115; ctx.beginPath(); ctx.moveTo(cx - px * 0.04, by + px * 0.23); ctx.lineTo(cx - px * 0.04 + (ws[j] + px * 0.08) * g, by + px * 0.17); ctx.stroke(); ctx.restore(); } }
        ctx.font = font(px, w); ctx.letterSpacing = `${px * -0.045}px`; ctx.wordSpacing = `${px * 0.09}px`; ctx.fillStyle = (o.m === 'pink' || o.m === 'under') ? C.pink : (o.c || color); ctx.fillText(o.t, cx, by);
        if (o.m === 'strike') { ctx.strokeStyle = C.pink; ctx.lineWidth = px * 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 6, by - px * 0.28); ctx.lineTo(cx - 6 + (ws[j] + 12) * out3((o.k ?? 1)), by - px * 0.36); ctx.stroke(); }
        ctx.restore();
      }
      cx += ws[j] + sp;
    });
  });
  ctx.restore();
}
export function pill(ctx, s, x, y, px, { bg = C.pink, fg = '#FFFFFF', k = 1, w = 700, padX = 0.62, padY = 0.36, shadow = true, dot = null } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = back(k, 1.6); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(k * 2);
  const m = tw(ctx, s, px, w, -0.02); const bw = m + px * padX * 2, bh = px * (1 + padY * 2);
  if (shadow) { ctx.shadowColor = rgba(bg === '#FFFFFF' ? C.ink : (bg.length === 7 ? bg : C.ink), 0.28); ctx.shadowBlur = px * 0.7; ctx.shadowOffsetY = px * 0.25; }
  ctx.fillStyle = bg; rr(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, -m / 2, px * 0.355); ctx.restore(); return bw;
}
