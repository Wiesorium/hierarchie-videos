// Köpfe: Lukas und Mama Claudia. Einheit: Kopf-Halbbreite ≈ 100. Alles als weiche Formen mit Licht von links oben.
import { C, clamp, lerp, ss, rad, lin, rgba, mix, P, blob, taper, withClip, noise1 } from './core.mjs';

export const LUKAS = {
  id: 'lukas', skin: '#F9CFAF', skinL: '#FFE3CB', skinD: '#E59F7C', skinS: '#C9764F', blush: '#F2607F', hair: '#8A5230', hairD: '#4E2817', hairL: '#D49658', iris: '#7A4A22', irisL: '#D8954A', brow: '#5B3018', lip: '#C9566A',
};
export const MAMA = {
  id: 'mama', skin: '#F6C6A6', skinL: '#FFDFC8', skinD: '#DE9573', skinS: '#B9694A', blush: '#F0587C', hair: '#6A3420', hairD: '#351510', hairL: '#B8693A', iris: '#3F7F62', irisL: '#9CD19A', brow: '#4B2416', lip: '#D83A66',
};

function lock(ctx, x0, y0, cx, cy, x1, y1, w, root, tip, hi, a = 1) {
  const L = [], R = [], n = 20; let nx = 0, ny = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    let dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy); const l = Math.hypot(dx, dy) || 1; nx = -dy / l; ny = dx / l;
    const ww = w / 2 * (0.62 + 0.55 * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.12))) * (1 - Math.pow(t, 2.6)); L.push([x + nx * ww, y + ny * ww]); R.push([x - nx * ww, y - ny * ww]); }
  ctx.beginPath(); ctx.moveTo(...L[0]); for (const q of L.slice(1)) ctx.lineTo(...q); for (const q of R.slice().reverse()) ctx.lineTo(...q); ctx.closePath();
  ctx.fillStyle = lin(ctx, x0, y0, x1, y1, [[0, root], [0.55, mix(root, tip, 0.6)], [1, tip]]); ctx.fill();
  if (hi) { const o = w * 0.15; taper(ctx, lerp(x0, x1, 0.12) + o * 0.2, lerp(y0, cy, 0.3), cx + nx * o, cy + ny * o, lerp(cx, x1, 0.8), lerp(cy, y1, 0.8), 0, w * 0.11, 0, rgba(hi, 0.6 * a));
    taper(ctx, x0 - nx * o, y0 - ny * o, cx - nx * o * 1.6, cy - ny * o * 1.6, lerp(cx, x1, 0.9), lerp(cy, y1, 0.9), 0, w * 0.06, 0, rgba(root, 0.55)); }
}

function eye(ctx, ch, x, y, w, h, side, e) {
  // e: open 0..1.15, gx, gy (-1..1), smile 0..1, sad 0..1
  const o = e.open; const up = lerp(h * 0.34, -h, clamp(o, 0, 1.2)), lo = lerp(h * 0.36, h * 0.92, clamp(o)) - e.smile * h * 0.5 * clamp(o); const tilt = side * (e.sad * 3.2 - 1.2);
  const ix = -side * w, ox = side * w; // inner, outer corner
  ctx.save(); ctx.translate(x, y);
  const upC = up * 1.28, loC = lo * 1.25;
  const sh = new (P('').constructor)(); sh.moveTo(ix, 3); sh.bezierCurveTo(ix * 0.82, upC - (side * tilt), ox * 0.72, upC + side * tilt * 0.4, ox, 1 + side * tilt); sh.bezierCurveTo(ox * 0.8, loC, ix * 0.7, loC, ix, 3); sh.closePath();
  // socket shade
  ctx.fillStyle = rad(ctx, 0, -h * 0.35, 0, w * 1.75, [[0, rgba(ch.skinD, 0.34)], [1, rgba(ch.skinD, 0)]]); ctx.beginPath(); ctx.ellipse(0, -h * 0.2, w * 1.6, h * 1.35, 0, 0, 7); ctx.fill();
  if (o > 0.06) {
    ctx.fillStyle = lin(ctx, 0, -h, 0, h, [[0, '#EBD3DC'], [0.38, '#FFFFFF'], [1, '#FFF7F4']]); ctx.fill(sh);
    withClip(ctx, sh, () => {
      const r = h * 0.77, gx = e.gx * w * 0.42, gy = e.gy * h * 0.3 + 1;
      ctx.fillStyle = rad(ctx, gx, gy, r * 0.1, r, [[0, mix(ch.iris, '#1A0A08', 0.35)], [0.55, ch.iris], [0.86, mix(ch.iris, '#2A0F12', 0.25)], [1, '#2B0F18']]); ctx.beginPath(); ctx.ellipse(gx, gy, r * 0.94, r, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(gx, gy, r * 0.84, r * 0.9, 0, 0, 7); ctx.clip(); ctx.fillStyle = rad(ctx, gx + r * 0.05, gy + r * 0.62, 0, r * 0.95, [[0, rgba(ch.irisL, 0.98)], [0.6, rgba(ch.irisL, 0.35)], [1, rgba(ch.irisL, 0)]]); ctx.fillRect(gx - r, gy - r, 2 * r, 2 * r);
      ctx.strokeStyle = rgba(ch.irisL, 0.25); ctx.lineWidth = 0.9; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * r * 0.45, gy + Math.sin(a) * r * 0.45); ctx.lineTo(gx + Math.cos(a) * r * 0.82, gy + Math.sin(a) * r * 0.82); ctx.stroke(); } ctx.restore();
      ctx.fillStyle = '#140609'; ctx.beginPath(); ctx.arc(gx, gy, r * 0.42, 0, 7); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, up, 0, up + h * 0.85, [[0, 'rgba(60,18,40,0.55)'], [1, 'rgba(60,18,40,0)']]); ctx.fillRect(-w, up * 1.3, 2 * w, h);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(gx - r * 0.34, gy - r * 0.38, r * 0.27, r * 0.32, -0.4, 0, 7); ctx.fill(); ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(gx + r * 0.36, gy + r * 0.42, r * 0.13, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (e.tear) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(ox * 0.1, lo * 0.86, w * 0.7, h * 0.13, 0, 0, 7); ctx.fill(); }
    });
  }
  // upper lash line (thick, tapered to the inner corner)
  const lashC = '#3B1420'; const T = (p0, p1, p2, p3, t) => { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; };
  const A = [], B = []; const thick = (ch.id === 'mama' ? 5.6 : 4.6) * (w / 19); const closed = o < 0.08;
  for (let i = 0; i <= 22; i++) { const t = i / 22; const px = T(ix, ix * 0.82, ox * 0.72, ox, t), py = closed ? T(3, h * 0.62, h * 0.62, 3, t) : T(3, upC - side * tilt, upC + side * tilt * 0.4, 1 + side * tilt, t); const th = thick * (0.25 + 0.85 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.08))); A.push([px, py + 0.6]); B.push([px, py - th]); }
  ctx.fillStyle = lashC; ctx.beginPath(); ctx.moveTo(...A[0]); A.forEach(q => ctx.lineTo(...q)); if (ch.id === 'mama' ) { const l = A[A.length - 1]; ctx.lineTo(l[0] + side * 7.5, l[1] - 6.5); } B.reverse().forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.fill();
  if (ch.id === 'mama' && !closed) for (const k of [0.62, 0.8]) { const px = T(ix, ix * 0.82, ox * 0.72, ox, k), py = T(3, upC, upC, 1 + side * tilt, k) - 2; taper(ctx, px, py, px + side * 3, py - 5, px + side * 8, py - 9.5, 3, 2, 0, lashC); }
  // crease and lower lid
  if (!closed) { ctx.strokeStyle = rgba(ch.skinS, 0.55); ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ix * 0.7, up * 0.72 - 4.5); ctx.bezierCurveTo(ix * 0.4, upC - 9, ox * 0.62, upC - 8, ox * 1.05, -3); ctx.stroke(); }
  ctx.strokeStyle = rgba(ch.skinS, 0.42); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ix * 0.55, loC * 0.8 + 1); ctx.quadraticCurveTo(0, loC * 0.86 + 2, ox * 0.8, loC * 0.62); ctx.stroke();
  ctx.restore();
}

function mouth(ctx, ch, x, y, m, yaw) {
  // m: w, smile -1..1, open 0..1, o (runder Mund) 0..1, wob
  const w = lerp(m.w ?? 24, 12, m.o ?? 0), s = m.smile ?? 0, op = Math.max(0, m.open ?? 0); const wl = w * (1 - Math.max(0, -yaw) * 0.28), wr = w * (1 - Math.max(0, yaw) * 0.28);
  ctx.save(); ctx.translate(x, y); const cy = -s * 8.5;
  if (op > 0.05) {
    const h = op * (24 + 10 * (m.o ?? 0)); const top = Math.max(0, s) * 3 - (m.o ?? 0) * 5; const p = new (P('').constructor)();
    p.moveTo(-wl, cy); p.bezierCurveTo(-wl * 0.5, top - 1, wr * 0.5, top - 1, wr, cy); p.bezierCurveTo(wr * 0.86, h * 1.18 + 2, -wl * 0.86, h * 1.18 + 2, -wl, cy); p.closePath();
    ctx.fillStyle = lin(ctx, 0, -8, 0, h, [[0, '#4C0C22'], [1, '#8E2040']]); ctx.fill(p);
    withClip(ctx, p, () => { ctx.fillStyle = '#F4748F'; ctx.beginPath(); ctx.ellipse(1, h * 1.12 + 3, w * 0.66, h * 0.58, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,200,212,0.5)'; ctx.beginPath(); ctx.ellipse(-2, h * 0.92 + 2, w * 0.3, h * 0.16, 0, 0, 7); ctx.fill();
      if (op > 0.16 && (m.o ?? 0) < 0.6) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-wl, cy - 3); ctx.bezierCurveTo(-wl * 0.5, top - 3, wr * 0.5, top - 3, wr, cy - 3); ctx.bezierCurveTo(wr * 0.55, top + 5 + 4 * op, -wl * 0.55, top + 5 + 4 * op, -wl, cy - 3); ctx.fill(); } });
    ctx.strokeStyle = mix(ch.lip, '#5A1024', 0.35); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-wl - 1.5, cy - 1); ctx.bezierCurveTo(-wl * 0.5, top - 1, wr * 0.5, top - 1, wr + 1.5, cy - 1); ctx.stroke();
    if (ch.id === 'mama') { ctx.strokeStyle = ch.lip; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(-wl * 0.9, cy + 3); ctx.bezierCurveTo(-wl * 0.8, h * 1.16 + 3, wr * 0.8, h * 1.16 + 3, wr * 0.9, cy + 3); ctx.stroke(); }
    else { ctx.strokeStyle = rgba(ch.lip, 0.55); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-wl * 0.5, h * 0.93 + 2); ctx.quadraticCurveTo(0, h * 1.03 + 4, wr * 0.5, h * 0.93 + 2); ctx.stroke(); }
  } else {
    const mid = s * 6.5; const wob = (m.wob ?? 0) * 4;
    if (ch.id === 'mama') { ctx.fillStyle = lin(ctx, 0, -7, 0, 11, [[0, mix(ch.lip, '#8A1238', 0.25)], [1, mix(ch.lip, '#FFFFFF', 0.14)]]); ctx.beginPath(); ctx.moveTo(-wl, cy); ctx.bezierCurveTo(-wl * 0.55, mid - 7.5, -5, mid - 9, 0, mid - 5.5); ctx.bezierCurveTo(5, mid - 9, wr * 0.55, mid - 7.5, wr, cy); ctx.bezierCurveTo(wr * 0.5, mid + 11, -wl * 0.5, mid + 11, -wl, cy); ctx.fill(); }
    ctx.strokeStyle = mix(ch.lip, '#4A0C20', 0.55); ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-wl, cy); ctx.bezierCurveTo(-wl * 0.5, mid - wob, wr * 0.4, mid + wob, wr, cy); ctx.stroke();
    if (ch.id !== 'mama') { ctx.strokeStyle = rgba(ch.skinS, 0.42); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-7, mid + 10); ctx.quadraticCurveTo(1, mid + 13, 9, mid + 10); ctx.stroke(); }
    if (Math.abs(s) > 0.25) { ctx.strokeStyle = rgba(ch.skinS, 0.45); ctx.lineWidth = 2; for (const [q, d] of [[-wl - 3, -1], [wr + 3, 1]]) { ctx.beginPath(); ctx.moveTo(q, cy - 5); ctx.quadraticCurveTo(q + d * 3.2, cy, q, cy + 5); ctx.stroke(); } }
  }
  ctx.restore();
}

function facePath(ch, yaw) {
  const m = ch.id === 'mama'; const k = m ? 0.93 : 1; const cy = m ? 112 : 113; const a = Math.abs(yaw), sg = Math.sign(yaw) || 1;
  const sx = (x, y) => { const v = ss(-30, cy, y); let X = x * k * (1 - 0.04 * a) + yaw * (6 + 17 * v); if (x * sg > 0) { X -= sg * a * (9 * Math.exp(-((y + 2) ** 2) / 300) - 3 * Math.exp(-((y - 46) ** 2) / 500)); } return X; };
  const pts = [[-86, -34], [-87, 4], [-82, 41], [-66, 77], [-38, 103], [-15, cy - 1], [0, cy], [15, cy - 1], [38, 103], [66, 77], [82, 41], [87, 4], [86, -34], [66, -88], [0, -112], [-66, -88]];
  if (m) { pts[2] = [-83, 40]; pts[3] = [-69, 74]; pts[4] = [-42, 99]; pts[5] = [-17, 110]; pts[7] = [17, 110]; pts[8] = [42, 99]; pts[9] = [69, 74]; pts[10] = [83, 40]; }
  return blob(pts.map(([x, y]) => [sx(x, y), y]), 0.5);
}

function ear(ctx, ch, x, y, side, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(side * s, s); const p = P('M-6,-22 C2,-36 26,-32 24,-8 C23,8 14,14 11,24 C8,34 -4,34 -8,24 Z');
  ctx.fillStyle = lin(ctx, 0, -30, 0, 34, [[0, ch.skin], [1, mix(ch.skin, ch.skinD, 0.6)]]); ctx.fill(p);
  ctx.strokeStyle = rgba(ch.skinS, 0.6); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(2, -20); ctx.bezierCurveTo(12, -26, 19, -16, 15, -4); ctx.stroke(); ctx.fillStyle = rgba(ch.skinS, 0.35); ctx.beginPath(); ctx.ellipse(6, 1, 5.5, 10, 0.25, 0, 7); ctx.fill();
  if (ch.id === 'mama') { ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(2, 37, 4, 0, 7); ctx.fill(); ctx.fillStyle = lin(ctx, 0, 40, 0, 62, [[0, C.pinkL], [1, C.pink]]); ctx.beginPath(); ctx.moveTo(2, 40); ctx.bezierCurveTo(13, 54, 9, 64, 2, 64); ctx.bezierCurveTo(-5, 64, -9, 54, 2, 40); ctx.fill(); }
  ctx.restore();
}

// ---------- Haare ----------
function lukasBack(ctx, ch, yaw, t) {
  const y = -yaw; const p = blob([[-96 + y * 8, 6], [-108 + y * 8, -40], [-96, -96], [-50, -134], [6, -142], [60, -130], [100, -92], [108 + y * 8, -38], [94 + y * 8, 8], [60, -10], [0, -30], [-60, -10]], 0.55);
  ctx.fillStyle = lin(ctx, -60, -140, 60, 20, [[0, ch.hair], [1, ch.hairD]]); ctx.fill(p);
  const S = noise1(t * 0.7, 3) * 2.2; const K = [[-84, -58, -114, -52, -116 + S, -22, 28], [-78, -84, -106, -92, -128 + S, -68, 34], [-52, -116, -78, -142, -106 + S, -130, 34], [74, -98, 110, -112, 126 + S, -104, 32], [90, -68, 118, -68, 124 + S, -44, 28], [92, -42, 111, -32, 106 + S, -6, 22], [48, -120, 82, -142, 98 + S, -148, 34], [-26, -128, -42, -156, -70 + S, -156, 34], [24, -132, 54, -158, 58 + S, -174, 36], [-2, -132, 0, -160, -22 + S, -174, 36], [12, -132, 26, -156, 20 + S, -168, 26], [62, -112, 92, -122, 112 + S, -128, 24], [-40, -122, -62, -146, -88 + S, -146, 24]];
  for (const [a, b, c, d, e, f, w] of K) lock(ctx, a + yaw * 6, b, c + yaw * 3, d, e, f, w, ch.hair, mix(ch.hair, ch.hairL, 0.25), ch.hairL);
}
function lukasFront(ctx, ch, yaw, t, pitch) {
  const o = yaw * 16, S = noise1(t * 0.8, 8) * 1.8, q = pitch * 8; const top = [30 + yaw * 20, -120];
  const cap = blob([[-91 + o * 0.35, -8], [-97 + o * 0.3, -52], [-78 + o * 0.3, -102], [-28 + o * 0.4, -134], [26 + o * 0.4, -137], [74 + o * 0.3, -110], [97 + o * 0.3, -58], [92 + o * 0.35, -8], [84 + o, -40 + q], [58 + o, -70 + q], [10 + o, -76 + q], [-46 + o, -66 + q], [-80 + o, -36 + q]], 0.5);
  ctx.fillStyle = lin(ctx, -50, -138, 40, -30, [[0, mix(ch.hair, ch.hairL, 0.35)], [0.5, ch.hair], [1, ch.hairD]]); ctx.fill(cap);
  const F = [[34, -126, 98, -100, 95, -14, 38], [22, -130, 88, -106, 86, -30, 42], [-56, -106, -102, -78, -93, -6, 32], [-46, -116, -92, -88, -81, -24, 40], [-40, -121, -66, -78, -48, -32, 40], [-30, -128, 32, -92, 84, -40, 46], [-36, -125, -34, -72, 6, -33, 42], [-32, -128, 2, -72, 54, -42, 46], [-44, -118, -58, -84, -26, -46, 30]];
  for (const [a, b, c, d, e, f, w] of F) lock(ctx, a + o * 0.55, b, c + o * 0.8, d + q * 0.6, e + o + S, f + q, w, mix(ch.hair, ch.hairD, 0.12), mix(ch.hair, ch.hairL, 0.42), ch.hairL);
  // light on the crown
  ctx.save(); ctx.globalAlpha = 0.6; for (const [a, b, c, d, e, f, w] of [[-66, -92, -40, -128, 6, -126, 7], [-58, -80, -34, -112, 8, -113, 4], [30, -124, 60, -116, 76, -88, 5]]) taper(ctx, a + o * .4, b, c + o * .4, d, e + o * .4, f, 0, w, 0, rgba('#F0BC7C', 0.75)); ctx.restore();
}
function mamaBack(ctx, ch, yaw, t) {
  const bx = 26 - yaw * 34, by = -146; // Dutt
  const p = blob([[-88, 30], [-100, -20], [-92, -84], [-48, -128], [6, -136], [58, -124], [96, -80], [101, -18], [88, 34], [40, 20], [-40, 20]], 0.55); ctx.fillStyle = lin(ctx, -60, -130, 60, 40, [[0, ch.hair], [1, ch.hairD]]); ctx.fill(p);
  ctx.fillStyle = rad(ctx, bx, by, 4, 56, [[0, mix(ch.hair, ch.hairL, 0.65)], [0.55, ch.hair], [1, ch.hairD]], bx - 16, by - 18); ctx.beginPath(); ctx.ellipse(bx, by, 52, 45, 0.12, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, 52, 45, 0.12, 0, 7); ctx.clip(); for (const [r, a] of [[42, .5], [31, .55], [20, .55], [10, .5]]) { ctx.strokeStyle = rgba(ch.hairD, a); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(bx + (42 - r) * 0.2, by + (42 - r) * 0.12, r * 1.12, r * 0.92, 0.3, 0.4, 5.4); ctx.stroke(); ctx.strokeStyle = rgba(ch.hairL, a); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(bx + (42 - r) * 0.2 - 2, by + (42 - r) * 0.12 - 3, r * 1.12, r * 0.92, 0.3, 2.9, 4.7); ctx.stroke(); } ctx.restore();
  for (const [a, b, c, d, w] of [[30, -34, 52, -46, 4], [-36, -26, -54, -40, 3.6], [10, -40, 20, -62, 3.4]]) taper(ctx, bx + a, by + b, bx + (a + c) / 2 + 4, by + (b + d) / 2 - 6, bx + c, by + d, w, w * .8, 0, ch.hair);
  ctx.strokeStyle = C.pink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(bx - yaw * 4, by + 36, 34, 10, 0.1, 0.25, 2.9); ctx.stroke(); ctx.strokeStyle = rgba('#FFFFFF', 0.35); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(bx - yaw * 4, by + 34, 34, 10, 0.1, 1.5, 2.6); ctx.stroke();
}
function mamaFront(ctx, ch, yaw, t, pitch) {
  const o = yaw * 16, S = noise1(t * 0.7, 21) * 2; const px = 20 + yaw * 26; // Scheitel
  const G = lin(ctx, -80, -130, 70, 20, [[0, mix(ch.hair, ch.hairL, 0.45)], [0.45, ch.hair], [1, ch.hairD]]);
  const left = new (P('').constructor)(); left.moveTo(px, -130); left.bezierCurveTo(-46 + o * .5, -138, -94 + o * .3, -104, -97 + o * .3, -44); left.bezierCurveTo(-98 + o * .3, -14, -94 + o * .3, 10, -86 + o * .4, 26); left.bezierCurveTo(-84 + o * .7, -4, -84 + o, -26, -66 + o, -46); left.bezierCurveTo(-42 + o, -68, -4 + o, -70, px + 4, -94); left.closePath();
  const right = new (P('').constructor)(); right.moveTo(px - 3, -130); right.bezierCurveTo(62 + o * .4, -134, 98 + o * .3, -98, 98 + o * .3, -40); right.bezierCurveTo(99 + o * .3, -12, 94 + o * .3, 8, 87 + o * .4, 24); right.bezierCurveTo(87 + o * .7, -10, 84 + o, -34, 70 + o, -56); right.bezierCurveTo(56 + o, -74, 34 + o * .9, -80, px - 2, -96); right.closePath();
  ctx.fillStyle = G; ctx.fill(right); ctx.fill(left);
  for (const [pth, L] of [[left, [[px - 4, -124, -60 + o * .4, -122, -90 + o * .3, -34, 5], [px - 6, -118, -52 + o * .5, -106, -84 + o * .4, -22, 3.4], [px - 8, -112, -38 + o * .6, -92, -74 + o * .6, -36, 3], [px - 4, -127, -76 + o * .3, -126, -95 + o * .2, -18, 2.4]]], [right, [[px + 4, -124, 66 + o * .4, -116, 90 + o * .3, -28, 4.4], [px + 4, -116, 58 + o * .5, -98, 82 + o * .4, -30, 3], [px + 2, -127, 84 + o * .3, -120, 96 + o * .2, -14, 2.4]]]])
    withClip(ctx, pth, () => { L.forEach(([a, b, c, d, e, f, w], i) => { taper(ctx, a, b, c, d, e, f, 0, w, 0, rgba(i % 2 ? ch.hairD : '#D98A52', i % 2 ? 0.5 : 0.7)); taper(ctx, a, b + 3, c + 5, d + 7, e + 3, f + 6, 0, w * .7, 0, rgba(ch.hairD, 0.35)); }); });
  // lose Strähnen
  taper(ctx, -84 + o * .5, -6, -104 + o * .3 + S, 38, -84 + o * .6 + S * 2, 82, 9, 6, 0, ch.hair); taper(ctx, 86 + o * .5, -6, 106 + o * .3 + S, 34, 88 + o * .6 + S * 2, 74, 8, 5.5, 0, mix(ch.hair, ch.hairD, .3));
  taper(ctx, -58 + o, -56, -76 + o, -28, -70 + o + S, 4, 6, 5, 0, mix(ch.hair, ch.hairL, 0.3));
}

export const NEUTRAL = { yaw: 0, pitch: 0, roll: 0, open: 1, openL: null, openR: null, gx: 0, gy: 0, smileEye: 0, sad: 0, browY: 0, browA: 0, browAL: null, browAR: null, mouth: { w: 24, smile: 0.2, open: 0 }, blush: 1, tear: false, hideL: false };
// zeichnet den Kopf um (0,0); s = Maßstab (Halbbreite 100·s)
export function head(ctx, ch, pose, t = 0) {
  const p = { ...NEUTRAL, ...pose }; const { yaw, pitch } = p; const mama = ch.id === 'mama';
  if (mama) mamaBack(ctx, ch, yaw, t); else lukasBack(ctx, ch, yaw, t);
  const near = s => -yaw * s > 0.22; const earX = s => s * (mama ? 79 : 85) * (1 - 0.2 * yaw * yaw) + yaw * 6;
  for (const s of [-1, 1]) if (yaw * s < 0.45 && !near(s)) ear(ctx, ch, earX(s), 14 - pitch * 8, s, 1 - Math.max(0, yaw * s) * 0.5);
  const f = facePath(ch, yaw);
  ctx.fillStyle = lin(ctx, -70, -80, 60, 110, [[0, ch.skinL], [0.45, ch.skin], [1, mix(ch.skin, ch.skinD, 0.55)]]); ctx.fill(f);
  withClip(ctx, f, () => {
    ctx.fillStyle = lin(ctx, 40 + yaw * 8, 0, 104 + yaw * 10, 24, [[0, rgba(ch.skinD, 0)], [1, rgba(ch.skinD, 0.6)]]); ctx.fillRect(-140, -140, 300, 280); // Schattenseite
    ctx.fillStyle = lin(ctx, 0, 76, 0, 116, [[0, rgba(ch.skinD, 0)], [1, rgba(ch.skinD, 0.55)]]); ctx.fillRect(-140, 70, 280, 60);
    ctx.save(); ctx.translate(3, 13); ctx.globalAlpha = 0.42; const sc = { ...ch, hair: ch.skinS, hairD: ch.skinS, hairL: ch.skinS }; if (mama) mamaFront(ctx, sc, yaw, t, pitch); else lukasFront(ctx, sc, yaw, t, pitch); ctx.restore(); // Haarschatten
    for (const s of [-1, 1]) { const bx = s * 55 + yaw * 24, by = 47 + pitch * 10; ctx.save(); ctx.translate(bx, by); ctx.scale(1, 0.72); ctx.fillStyle = rad(ctx, 0, 0, 0, 40, [[0, rgba(ch.blush, 0.4 * p.blush)], [0.5, rgba(ch.blush, 0.2 * p.blush)], [1, rgba(ch.blush, 0)]]); ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill(); ctx.restore(); }
    if (!mama) { ctx.fillStyle = rgba(ch.skinS, 0.55); for (const [x, y] of [[-62, 36], [-50, 42], [-39, 37], [-55, 50], [-44, 51], [38, 37], [49, 42], [61, 36], [44, 51], [56, 50], [-6, 32], [9, 33]]) { ctx.beginPath(); ctx.arc(x + yaw * 26, y + pitch * 11, 1.6, 0, 7); ctx.fill(); } }
    for (const [lw, a] of [[16, 0.12], [10, 0.16], [5, 0.24]]) { ctx.strokeStyle = lin(ctx, -80, -20, 10, 20, [[0, rgba('#FFF3D8', a * 1.6)], [1, rgba('#FFF3D8', 0)]]); ctx.lineWidth = lw; ctx.stroke(f); }
  });
  withClip(ctx, f, () => { ctx.strokeStyle = lin(ctx, -60, 0, 60, 30, [[0, rgba('#FFF0D0', 0)], [1, rgba(ch.skinD, 0.9)]]); ctx.globalAlpha = 0.45; for (const lw of [14, 8, 4]) { ctx.lineWidth = lw; ctx.stroke(f); } });
  for (const s of [-1, 1]) if (near(s)) ear(ctx, ch, earX(s), 14 - pitch * 8, s, 1);
  // Nase
  { const nx = yaw * 38, ny = 40 + pitch * 15; ctx.fillStyle = rad(ctx, nx + 5, ny + 3, 0, 20, [[0, rgba(ch.skinD, 0.75)], [1, rgba(ch.skinD, 0)]]); ctx.beginPath(); ctx.ellipse(nx + 4, ny + 2, 19, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = rad(ctx, nx, ny - 3, 1, 15, [[0, ch.skinL], [0.6, ch.skin], [1, rgba(ch.skin, 0)]], nx - 4, ny - 7); ctx.beginPath(); ctx.arc(nx, ny - 3, 14, 0, 7); ctx.fill();
    ctx.strokeStyle = rgba(ch.skinS, 0.85); ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.beginPath(); if (Math.abs(yaw) > 0.3) { const g = Math.sign(yaw); ctx.moveTo(nx + g * 10, ny - 9); ctx.quadraticCurveTo(nx + g * 15, ny + 3, nx + g * 3, ny + 6); ctx.quadraticCurveTo(nx - g * 4, ny + 7, nx - g * 8, ny + 3); } else { ctx.moveTo(nx - 9, ny + 3); ctx.quadraticCurveTo(nx, ny + 9, nx + 9, ny + 3); } ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.ellipse(nx - 4, ny - 8, 4.4, 3, -0.4, 0, 7); ctx.fill(); }
  mouth(ctx, ch, yaw * 30, 72 + pitch * 13, p.mouth, yaw);
  for (const s of [-1, 1]) {
    const far = Math.max(0, yaw * s); const ew = (mama ? 19.5 : 19.5) * (1 - far * 0.3), eh = mama ? 19.5 : 20.5; const ex = s * (mama ? 37 : 39) * (1 - far * 0.1) + yaw * 25, ey = 8 + pitch * 13; const op = s < 0 ? (p.openL ?? p.open) : (p.openR ?? p.open);
    if (!(p.hideL && s < 0)) eye(ctx, ch, ex, ey, ew, eh, s, { open: op, gx: p.gx, gy: p.gy, smile: p.smileEye, sad: p.sad, tear: p.tear });
    // Braue
    const ba = (s < 0 ? (p.browAL ?? p.browA) : (p.browAR ?? p.browA)); const by = -29 - p.browY * 12 + pitch * 12; const bw = (mama ? 21 : 23) * (1 - far * 0.25); const inner = [ex - s * bw * 0.8, by - ba * 10], outer = [ex + s * bw * 1.15, by + 4 + ba * 7], mid = [ex + s * bw * 0.25, by - 8 - ba * 1.5];
    taper(ctx, inner[0], inner[1], mid[0], mid[1], outer[0], outer[1], mama ? 6 : 8.5, mama ? 6.4 : 9, 1.6, ch.brow); taper(ctx, inner[0], inner[1] - 1, mid[0], mid[1] - 1, outer[0], outer[1] - 1, 2, 2.6, 0, rgba(ch.hairL, 0.45));
  }
  if (mama) mamaFront(ctx, ch, yaw, t, pitch); else lukasFront(ctx, ch, yaw, t, pitch);
}
