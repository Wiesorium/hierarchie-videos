// Körper, Arme, Hände. Koordinaten: Halsansatz = (0,0), gleiche Einheit wie der Kopf (Kopf-Halbbreite 100).
import { C, clamp, lerp, ss, rad, lin, rgba, mix, P, blob, taper, withClip, noise1 } from './core.mjs';
import { head, LUKAS, MAMA } from './kopf.mjs';

export const CLOTH = {
  gelb: { l: '#FFE07A', m: '#FFC93A', d: '#E9992A', x: '#B9661A' }, pink: { l: '#FF5C97', m: '#E9005B', d: '#A80046', x: '#6E0030' }, lila: { l: '#C99BE8', m: '#9A5CC4', d: '#6B2A8C', x: '#431560' },
  weiss: { l: '#FFFFFF', m: '#FBF3F6', d: '#DCC8D6', x: '#B59CB0' }, jeans: { l: '#8F6BC4', m: '#6A459F', d: '#472A78', x: '#2C1552' },
};

export function limb(ctx, S, E, { l1 = 110, l2 = 100, bend = 1, w = [58, 50, 36], cloth = CLOTH.gelb, cuff = true, cuffCol = null, falten = true } = {}) {
  const dx = E[0] - S[0], dy = E[1] - S[1]; const D = Math.max(1, Math.hypot(dx, dy)); const d = Math.min(D, l1 + l2 - 2); const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); const ux = dx / D, uy = dy / D; const K = [S[0] + ux * a - uy * h * bend, S[1] + uy * a + ux * h * bend];
  const pts = []; const A = [lerp(K[0], S[0], 0.42), lerp(K[1], S[1], 0.42)], B = [lerp(K[0], E[0], 0.42), lerp(K[1], E[1], 0.42)];
  for (let i = 0; i < 9; i++) pts.push([lerp(S[0], A[0], i / 9), lerp(S[1], A[1], i / 9)]); for (let i = 0; i <= 12; i++) { const t = i / 12, u = 1 - t; pts.push([u * u * A[0] + 2 * u * t * K[0] + t * t * B[0], u * u * A[1] + 2 * u * t * K[1] + t * t * B[1]]); } for (let i = 1; i <= 9; i++) pts.push([lerp(B[0], E[0], i / 9), lerp(B[1], E[1], i / 9)]);
  const n = pts.length - 1, L = [], R = [], N = []; pts.forEach((q, i) => { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n, i + 1)]; const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; const nx = -(p1[1] - p0[1]) / l, ny = (p1[0] - p0[0]) / l; const t = i / n; const ww = (t < 0.5 ? lerp(w[0], w[1], t * 2) : lerp(w[1], w[2], (t - 0.5) * 2)) / 2; N.push([nx, ny, ww]); L.push([q[0] + nx * ww, q[1] + ny * ww]); R.push([q[0] - nx * ww, q[1] - ny * ww]); });
  const PP = P('').constructor; const p = new PP(); p.moveTo(...L[0]); L.forEach(q => p.lineTo(...q)); p.lineTo(...R[n]); R.slice().reverse().forEach(q => p.lineTo(...q)); { const a0 = Math.atan2(R[0][1] - S[1], R[0][0] - S[0]); for (let k = 1; k < 12; k++) { const an = a0 - Math.PI * k / 12, an2 = a0 + Math.PI * k / 12; const bx = pts[1][0] - S[0], by = pts[1][1] - S[1]; const use = Math.cos(an) * bx + Math.sin(an) * by < Math.cos(an2) * bx + Math.sin(an2) * by ? an : an2; p.lineTo(S[0] + Math.cos(use) * w[0] / 2, S[1] + Math.sin(use) * w[0] / 2); } } p.closePath();
  ctx.fillStyle = lin(ctx, S[0], S[1], E[0], E[1], [[0, cloth.m], [0.5, mix(cloth.m, cloth.d, 0.12)], [1, mix(cloth.m, cloth.d, 0.25)]]); ctx.fill(p);
  withClip(ctx, p, () => { ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const side = (k, col, lws) => { for (const [lw, al] of lws) { ctx.strokeStyle = rgba(col, al); ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((q, i) => { const [nx, ny, ww] = N[i]; const x = q[0] + nx * ww * k, y = q[1] + ny * ww * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); } };
    // Schattenseite = die Seite, die nach unten/rechts zeigt
    const mid = N[Math.floor(n * 0.6)]; const sgn = (mid[0] * 0.55 + mid[1]) > 0 ? 1 : -1;
    side(sgn * 1.0, cloth.d, [[w[1] * 0.75, 0.22], [w[1] * 0.5, 0.28], [w[1] * 0.28, 0.32], [w[1] * 0.12, 0.35]]); side(-sgn * 0.95, cloth.l, [[w[1] * 0.42, 0.28], [w[1] * 0.22, 0.45], [w[1] * 0.08, 0.6]]);
    const ex = pts[Math.floor(n / 2)], en = N[Math.floor(n / 2)]; const inn = -bend; // Falten in der Ellenbeuge
    if (falten && d > (l1 + l2) * 0.66) for (const [q, l, wd] of [[-0.02, 0.95, 5], [0.05, 0.7, 4], [-0.09, 0.6, 3.4]]) { const i = clamp(Math.round(n * (0.5 + q)), 0, n); const [nx, ny, ww] = N[i]; const o = pts[i]; taper(ctx, o[0] - nx * ww * inn * -1, o[1] - ny * ww * inn * -1, o[0] + ny * 7 * Math.sign(q + 0.001), o[1] - nx * 7, o[0] + nx * ww * inn * -1 * (l - 1.3) * -1, o[1] + ny * ww * inn * -1 * (l - 1.3) * -1, wd, wd * 0.7, 0, rgba(cloth.x, 0.42)); }
  });
  if (cuff) { const q = pts[n], [nx, ny, ww] = N[n]; const tx = ny, ty = -nx; const cc = cuffCol || cloth; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(Math.atan2(-tx * 0 + (E[1] - B[1]), E[0] - B[0])); const cw = ww * 1.06; ctx.fillStyle = lin(ctx, 0, -cw, 0, cw, [[0, cc.l], [0.4, cc.m], [1, cc.d]]); ctx.beginPath(); ctx.roundRect(-15, -cw, 19, cw * 2, 6); ctx.fill(); ctx.strokeStyle = rgba(cc.x, 0.28); ctx.lineWidth = 1.5; for (let k = -0.7; k <= 0.71; k += 0.28) { ctx.beginPath(); ctx.moveTo(-13, cw * k); ctx.lineTo(2, cw * k); ctx.stroke(); } ctx.restore(); }
  const ang = Math.atan2(E[1] - B[1], E[0] - B[0]); return { K, ang, E: pts[n] };
}

const finger = (ctx, ch, x0, y0, x1, y1, r, nail) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(l - r * 0.3, -r * 0.92); ctx.bezierCurveTo(l + r * 1.0, -r * 0.92, l + r * 1.0, r * 0.92, l - r * 0.3, r * 0.92); ctx.lineTo(0, r); ctx.closePath(); ctx.fillStyle = lin(ctx, 0, -r, 0, r, [[0, ch.skinL], [0.5, ch.skin], [1, mix(ch.skin, ch.skinD, 0.75)]]); ctx.fill(); ctx.strokeStyle = rgba(ch.skinS, 0.5); ctx.lineWidth = 1.5; ctx.stroke();
  if (nail) { ctx.fillStyle = nail; ctx.beginPath(); ctx.ellipse(l + r * 0.05, -r * 0.12, r * 0.58, r * 0.52, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(l - r * 0.05, -r * 0.3, r * 0.22, r * 0.14, 0, 0, 7); ctx.fill(); }
  ctx.restore(); };
const palm = (ctx, ch, pts) => { const p = blob(pts, 0.5); ctx.fillStyle = lin(ctx, 0, -22, 6, 26, [[0, ch.skinL], [0.5, ch.skin], [1, mix(ch.skin, ch.skinD, 0.7)]]); ctx.fill(p); ctx.strokeStyle = rgba(ch.skinS, 0.32); ctx.lineWidth = 1.5; ctx.stroke(p); };
// Handgelenk (0,0), Hand zeigt nach +x. flip spiegelt an der x-Achse (Daumen unten statt oben).
export function hand(ctx, ch, x, y, rot, pose = 'ruhe', { s = 1, flip = false, part = 'all' } = {}) {
  const nail = ch.id === 'mama' ? C.pinkL : rgba('#FFE9DC', 0.9); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, flip ? -s : s);
  if (pose === 'ruhe') { // flach aufgelegt, vier Finger
    if (part !== 'vorn') palm(ctx, ch, [[-6, -14], [14, -19], [34, -18], [40, 0], [34, 17], [14, 19], [-6, 14]]);
    finger(ctx, ch, 9, -13, 33, -27, 6.6, null);
    finger(ctx, ch, 30, 14, 55, 17, 6.0, nail); finger(ctx, ch, 32, 5, 63, 7, 6.6, nail); finger(ctx, ch, 32, -4.5, 65, -4, 6.8, nail); finger(ctx, ch, 30, -13.5, 59, -15, 6.6, nail);
    ctx.fillStyle = rgba(ch.skin, 0.9); ctx.beginPath(); ctx.ellipse(28, 0, 10, 15, 0, 0, 7); ctx.fill();
  } else if (pose === 'griffHinten') { palm(ctx, ch, [[-8, -15], [12, -20], [34, -17], [42, 0], [34, 17], [12, 20], [-8, 15]]); finger(ctx, ch, 12, -14, 40, -26, 7, null); }
  else if (pose === 'griffVorn') { ctx.translate(2, 0); // Finger umschließen ein Rohr, das quer (in y-Richtung) durch die Hand läuft
    const L = [30, 34, 33, 28]; for (let i = 3; i >= 0; i--) { const yy = -19.5 + i * 13; finger(ctx, ch, 0, yy * 0.96, L[i], yy, 7.1, nail); }
  } else if (pose === 'spitz') { palm(ctx, ch, [[-6, -13], [14, -18], [30, -15], [35, 0], [30, 16], [12, 18], [-6, 13]]); finger(ctx, ch, 22, 12, 40, 19, 6.2, null); finger(ctx, ch, 25, 4, 48, 13, 6.4, null); finger(ctx, ch, 27, -8, 58, 1, 6.6, nail); finger(ctx, ch, 12, -13, 46, -10, 6.8, nail); }
  else if (pose === 'schulter') { palm(ctx, ch, [[-8, -15], [12, -20], [32, -19], [40, -2], [32, 16], [10, 18], [-8, 14]]); finger(ctx, ch, 26, 13, 50, 25, 6.2, nail); finger(ctx, ch, 31, 5, 62, 17, 6.8, nail); finger(ctx, ch, 33, -5, 66, 5, 7, nail); finger(ctx, ch, 31, -14, 62, -8, 6.8, nail); finger(ctx, ch, 6, 12, 22, 31, 6.8, null); ctx.fillStyle = rgba(ch.skin, 0.9); ctx.beginPath(); ctx.ellipse(27, -1, 10, 15, 0, 0, 7); ctx.fill(); }
  else if (pose === 'faust') { palm(ctx, ch, [[-6, -14], [16, -20], [36, -17], [43, 0], [36, 17], [14, 19], [-6, 14]]); for (let i = 0; i < 4; i++) finger(ctx, ch, 26, -14 + i * 9.4, 40, -14 + i * 9.4, 5.6, null); finger(ctx, ch, 10, -15, 34, -20, 6.6, null); }
  else if (pose === 'winken') { palm(ctx, ch, [[-6, -14], [16, -21], [38, -20], [44, 0], [38, 20], [14, 20], [-6, 14]]); finger(ctx, ch, 34, 15, 62, 25, 6, null); finger(ctx, ch, 38, 6, 73, 10, 6.6, null); finger(ctx, ch, 39, -5, 76, -5, 6.8, null); finger(ctx, ch, 36, -15, 69, -21, 6.6, null); finger(ctx, ch, 10, -15, 32, -36, 7, null); }
  ctx.restore();
}

function star(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }

export function torso(ctx, ch, { style = 'hoodie', w = 92, h = 240, yaw = 0, breath = 0, straps = false } = {}) {
  const cl = style === 'bluse' ? CLOTH.pink : CLOTH.gelb; const b = breath * 2.2; const PP = P('').constructor; const p = new PP(); const o = yaw * 8;
  p.moveTo(-30, -4); p.bezierCurveTo(-46, 10, -w + 12, 14 - b, -w, 44 - b); p.bezierCurveTo(-w - 7 - b, 84, -w + 3, 150, -w + 5, h); p.lineTo(w - 5, h); p.bezierCurveTo(w - 3, 150, w + 7 + b, 84, w, 44 - b); p.bezierCurveTo(w - 12, 14 - b, 46, 10, 30, -4); p.closePath();
  if (style === 'bluse') { // weißes Shirt darunter
    ctx.fillStyle = lin(ctx, 0, 0, 0, h, [[0, '#F2E4EC'], [0.3, '#FFFFFF'], [1, '#EADCE6']]); ctx.fill(p);
    const F = (s) => { const q = new PP(); q.moveTo(s * 26, -10); q.bezierCurveTo(s * 46, 8, s * (w - 12), 14 - b, s * w, 44 - b); q.bezierCurveTo(s * (w + 7 + b), 84, s * (w - 3), 150, s * (w - 5), h); q.lineTo(s * 26 + o, h); q.bezierCurveTo(s * 24 + o, 160, s * 40 + o, 90, s * 20 + o, 40); q.closePath(); return q; };
    for (const s of [-1, 1]) { const q = F(s); ctx.fillStyle = lin(ctx, -w, 0, w, 80, [[0, cl.l], [0.35, cl.m], [1, cl.d]]); ctx.fill(q); withClip(ctx, q, () => { ctx.strokeStyle = rgba(cl.x, 0.35); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(s * 20 + o, 40); ctx.bezierCurveTo(s * 40 + o, 90, s * 24 + o, 160, s * 26 + o, h); ctx.stroke(); for (const [a, c, d, e] of [[62, 60, 48, 120], [74, 120, 60, 200], [50, 150, 56, 215]]) taper(ctx, s * a, c, s * (a - 14), (c + e) / 2, s * d, e, 0, 7, 0, rgba(cl.x, 0.28)); }); }
    // Kragen
    for (const s of [-1, 1]) { const k = new PP(); k.moveTo(s * 24, -16); k.bezierCurveTo(s * 40, -4, s * 52, 10, s * 58, 22); k.lineTo(s * 30 + o, 52); k.bezierCurveTo(s * 22 + o, 30, s * 18, 10, s * 20, -8); k.closePath(); ctx.fillStyle = lin(ctx, 0, -10, s * 40, 50, [[0, cl.l], [1, mix(cl.m, cl.d, s > 0 ? 0.5 : 0.1)]]); ctx.fill(k); ctx.strokeStyle = rgba(cl.x, 0.4); ctx.lineWidth = 1.8; ctx.stroke(k); }
  } else {
    ctx.fillStyle = lin(ctx, -w, 20, w, 120, [[0, cl.l], [0.42, cl.m], [1, cl.d]]); ctx.fill(p);
    withClip(ctx, p, () => {
      ctx.fillStyle = lin(ctx, 0, h * 0.55, 0, h, [[0, rgba(cl.d, 0)], [1, rgba(cl.d, 0.45)]]); ctx.fillRect(-w - 20, 0, 2 * w + 40, h);
      ctx.save(); ctx.translate(o, 6); ctx.scale(1, 0.55); ctx.fillStyle = rad(ctx, 0, 0, 10, 92, [[0, rgba(cl.x, 0.6)], [0.6, rgba(cl.x, 0.28)], [1, rgba(cl.x, 0)]]); ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fill(); ctx.restore();
      if (style === 'pyjama') { for (const [x, y, r, c] of [[-60, 60, 8, 0], [-30, 100, 6, 1], [-66, 128, 7, 1], [-38, 168, 8, 0], [-70, 200, 6, 0], [52, 66, 7, 1], [34, 116, 7, 0], [66, 138, 8, 0], [40, 184, 7, 1], [70, 204, 6, 1], [-16, 212, 6, 0], [22, 46, 5, 0]]) star(ctx, x + o, y, r, c ? rgba(C.pinkL, 0.85) : 'rgba(255,255,255,0.85)'); }
      else { // Kängurutasche
        const q = new PP(); q.moveTo(-54 + o, h - 22); q.lineTo(-50 + o, h - 66); q.lineTo(-30 + o, h - 102); q.lineTo(30 + o, h - 102); q.lineTo(50 + o, h - 66); q.lineTo(54 + o, h - 22); q.closePath(); ctx.fillStyle = rgba(cl.d, 0.22); ctx.fill(q); ctx.strokeStyle = rgba(cl.x, 0.45); ctx.lineWidth = 2.4; ctx.stroke(q);
        ctx.fillStyle = rgba(cl.d, 0.5); ctx.fillRect(-w - 9, h - 20, 2 * w + 18, 24); ctx.strokeStyle = rgba(cl.x, 0.25); ctx.lineWidth = 1.6; for (let x = -w; x < w; x += 9) { ctx.beginPath(); ctx.moveTo(x, h - 18); ctx.lineTo(x, h); ctx.stroke(); } }
      for (const [a, c, e, f, g, i2, wd] of [[-w + 6, 74, -w + 34, 100, -w + 30, 150, 7], [w - 6, 74, w - 34, 104, w - 32, 158, 8], [-w + 10, 190, -34, 178, -14, 190, 5], [w - 8, 180, 36, 172, 12, 182, 5], [-60, 40, -46, 70, -52, 104, 4], [58, 40, 46, 70, 50, 108, 5]]) taper(ctx, a, c, e, f, g, i2, 0, wd, 0, rgba(cl.x, 0.3));
      ctx.strokeStyle = rgba(cl.l, 0.8); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w + 2, 60); ctx.bezierCurveTo(-w - 4, 100, -w + 6, 150, -w + 8, h); ctx.stroke();
    });
    if (style === 'pyjama') { for (const s of [-1, 1]) { const k = new PP(); k.moveTo(s * 22, -12); k.bezierCurveTo(s * 42, -2, s * 50, 10, s * 54, 24); k.lineTo(s * 22 + o, 44); k.lineTo(o * 1.2, 20); k.closePath(); ctx.fillStyle = lin(ctx, 0, -10, s * 40, 40, [[0, cl.l], [1, cl.m]]); ctx.fill(k); ctx.strokeStyle = C.pink; ctx.lineWidth = 3.6; ctx.lineJoin = 'round'; ctx.stroke(k); }
      ctx.strokeStyle = rgba(C.pink, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o * 1.2, 26); ctx.lineTo(o, h); ctx.stroke(); for (const y of [66, 116, 166]) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(o + 9, y, 5.6, 0, 7); ctx.fill(); ctx.strokeStyle = C.pink; ctx.lineWidth = 1.8; ctx.stroke(); } }
    else { // Kapuzenrand und Kordeln
      const k = new PP(); k.moveTo(-50, 2); k.bezierCurveTo(-46, 34, -20, 50, o, 52); k.bezierCurveTo(20, 50, 46, 34, 50, 2); k.bezierCurveTo(36, 20, 16, 30, o, 30); k.bezierCurveTo(-16, 30, -36, 20, -50, 2); k.closePath(); ctx.fillStyle = lin(ctx, -50, 0, 50, 40, [[0, cl.l], [1, mix(cl.m, cl.d, 0.5)]]); ctx.fill(k); ctx.strokeStyle = rgba(cl.x, 0.45); ctx.lineWidth = 1.8; ctx.stroke(k);
      for (const s of [-1, 1]) { ctx.strokeStyle = '#FFF6E2'; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 17 + o, 45); ctx.quadraticCurveTo(s * 21 + o, 72, s * 17 + o + breath, 96); ctx.stroke(); ctx.strokeStyle = C.pink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s * 17 + o + breath, 92); ctx.lineTo(s * 17 + o + breath, 102); ctx.stroke(); }
    }
  }
  if (straps) for (const s of [-1, 1]) { const k = new PP(); k.moveTo(s * 40, 4); k.bezierCurveTo(s * 62, 30, s * 66, 100, s * 72, 172); k.lineTo(s * 92, 168); k.bezierCurveTo(s * 90, 90, s * 84, 40, s * 68, 14); k.closePath(); ctx.fillStyle = lin(ctx, s * 40, 0, s * 90, 40, [[0, CLOTH.pink.l], [0.5, CLOTH.pink.m], [1, CLOTH.pink.d]]); ctx.fill(k); ctx.strokeStyle = rgba('#FFFFFF', 0.5); ctx.setLineDash([7, 6]); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(s * 47, 14); ctx.bezierCurveTo(s * 67, 40, s * 71, 100, s * 77, 164); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(s * 74 - 14, 116, 28, 12, 4); ctx.fill(); }
}
export function kapuze(ctx, yaw = 0) { const cl = CLOTH.gelb; const p = blob([[-78, 26], [-74, -26], [-44, -56], [0, -62], [44, -56], [74, -26], [78, 26], [0, 44]], 0.55); ctx.fillStyle = lin(ctx, -70, -50, 70, 40, [[0, cl.m], [1, mix(cl.d, cl.x, 0.4)]]); ctx.fill(p); }
export function hals(ctx, ch, yaw = 0, mama = false) { const w = mama ? 27 : 27; ctx.fillStyle = lin(ctx, 0, -46, 0, 26, [[0, mix(ch.skinD, ch.skinS, 0.55)], [0.55, mix(ch.skin, ch.skinD, 0.75)], [1, mix(ch.skin, ch.skinD, 0.35)]]); ctx.beginPath(); ctx.moveTo(-w + yaw * 5, -50); ctx.bezierCurveTo(-w, -20, -w - 2, -6, -w - 10, 4); ctx.quadraticCurveTo(0, mama ? 44 : 34, w + 10, 4); ctx.bezierCurveTo(w + 2, -6, w, -20, w + yaw * 5, -50); ctx.closePath(); ctx.fill(); if (mama) { ctx.strokeStyle = rgba(ch.skinS, 0.35); ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 7, 18); ctx.quadraticCurveTo(s * 18, 14, s * 28, 10); ctx.stroke(); } } }

export const KOPF = { lukas: { s: 0.92, y: -119 }, mama: { s: 0.87, y: -120 } };
// Person ab der Hüfte. kopf = Pose, headY = Abstand; Arme werden vom Aufrufer gezeichnet (vor/nach dem Kopf).
export function oberkoerper(ctx, ch, { style, yaw = 0, breath = 0, kopf = {}, roll = 0, headDx = 0, headDy = 0, t = 0, vorKopf = null, straps = false, w, h } = {}) {
  const mama = ch.id === 'mama'; if (style === 'hoodie') kapuze(ctx, yaw);
  torso(ctx, ch, { style, yaw, breath, straps, w: w ?? (mama ? 100 : 92), h: h ?? (mama ? 270 : 240) }); hals(ctx, ch, yaw, mama);
  if (style === 'hoodie' || style === 'pyjama') { /* Kragen liegt vor dem Hals */ }
  if (vorKopf) vorKopf();
  ctx.save(); ctx.translate(headDx + yaw * 6, KOPF[ch.id].y + headDy - breath * 1.2); ctx.rotate(roll); ctx.scale(KOPF[ch.id].s, KOPF[ch.id].s); head(ctx, ch, kopf, t); ctx.restore();
}
export { LUKAS, MAMA, star };
