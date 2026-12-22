// Fertige Posen: Lukas im Bett, Mama am Bettrand, beide mit Fernrohr, Lukas im Stehen.
import { C, clamp, lerp, ss, io, rad, lin, rgba, mix, blob, taper, withClip, noise1, softShadow, Path2D } from './core.mjs';
import { LUKAS, MAMA, CLOTH, KOPF, limb, hand, torso, hals, kapuze, oberkoerper } from './koerper.mjs';
import { telescope, thermometer, bett, decke, knaeuel } from './dinge.mjs';

const at = (ctx, x, y, s, rot, fn) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
export const atem = (t, f = 0.28, p = 0) => 0.5 + 0.5 * Math.sin(t * f * 6.283 + p);

// Lukas sitzt im Bett, Hände am Bauch. (x,y) = Halsansatz
export function lukasBett(ctx, x, y, s, t, { kopf = {}, roll = 0, dx = 0, dy = 0, mitBett = true, handR = null, handL = null, knot = null, nehmen = 0 } = {}) {
  const b = atem(t); at(ctx, x, y, s, 0, () => {
    if (mitBett) at(ctx, 0, 130, 1, 0, () => bett(ctx, t));
    softShadow(ctx, 0, 90, 190, 150, 0.22, '#6B2A8C');
    oberkoerper(ctx, LUKAS, { style: 'pyjama', yaw: (kopf.yaw || 0) * 0.35, breath: b, kopf, roll, headDx: dx, headDy: dy, t });
    if (knot) knaeuel(ctx, 0, 158, knot.r, t, knot);
    const hl = handL || [-4, 178 - b], hr = handR || [8, 196 - b];
    const A = limb(ctx, [-80, 58], [hl[0] - 50, hl[1] - 4], { l1: 84, l2: 74, bend: 1, w: [54, 48, 35], cuffCol: CLOTH.pink });
    const B = limb(ctx, [80, 58], [hr[0] + 48, hr[1] - 2], { l1: 84, l2: 74, bend: -1, w: [54, 48, 35], cuffCol: CLOTH.pink });
    hand(ctx, LUKAS, A.E[0], A.E[1], 0.16, 'ruhe', { s: 0.94 }); hand(ctx, LUKAS, B.E[0], B.E[1], Math.PI - 0.14, 'ruhe', { s: 0.94, flip: true });
    at(ctx, 0, 236, 1, 0, () => decke(ctx, t, 760, 420, b));
  });
}
// Mama neben dem Bett, nach links gewandt. arm: Ziel der linken Hand (relativ zu ihrem Halsansatz), halten: 'thermo' | 'fernrohr' | null
export function mamaSeite(ctx, x, y, s, t, { kopf = {}, roll = 0, dx = 0, dy = 0, ziel = [-190, 120], halten = null, ext = [0, 0, 0], shine = -1, ziel2 = [40, 250], rot = 0 } = {}) {
  const b = atem(t, 0.24, 1.3); at(ctx, x, y, s, rot, () => {
    ctx.fillStyle = lin(ctx, -90, 0, 110, 0, [[0, CLOTH.jeans.l], [0.5, CLOTH.jeans.m], [1, CLOTH.jeans.d]]); ctx.beginPath(); ctx.moveTo(-90, 240); ctx.lineTo(94, 240); ctx.quadraticCurveTo(112, 400, 104, 900); ctx.lineTo(-98, 900); ctx.quadraticCurveTo(-108, 400, -90, 240); ctx.fill(); for (const [a, e, wd] of [[-58, -64, 9], [-10, -2, 12], [40, 52, 10], [78, 84, 8]]) { taper(ctx, a, 262, a + 14, 430, e, 720, 0, wd, 0, rgba(CLOTH.jeans.x, 0.35)); taper(ctx, a - 13, 270, a + 1, 430, e - 14, 640, 0, wd * 0.6, 0, rgba('#C9A6F0', 0.28)); } ctx.fillStyle = lin(ctx, 0, 236, 0, 275, [[0, rgba(CLOTH.jeans.x, 0.6)], [1, rgba(CLOTH.jeans.x, 0)]]); ctx.fillRect(-92, 238, 188, 40);
    limb(ctx, [92, 66], [ziel2[0] + 40, ziel2[1]], { l1: 118, l2: 104, bend: -1, w: [62, 54, 40], cloth: CLOTH.pink });
    oberkoerper(ctx, MAMA, { style: 'bluse', yaw: (kopf.yaw || -0.5) * 0.5, breath: b, kopf, roll, headDx: dx, headDy: dy, t });
    const E = limb(ctx, [-84, 66], [ziel[0] + 34, ziel[1]], { l1: 112, l2: 102, bend: -1, w: [62, 54, 40], cloth: CLOTH.pink });
    const wx = E.E[0], wy = E.E[1];
    if (halten === 'thermo') { hand(ctx, MAMA, wx, wy, Math.PI + 0.12, 'griffHinten', { flip: true, s: 1.0 }); at(ctx, wx - 44, wy - 10, 1.05, 0, () => { ctx.scale(-1, 1); ctx.rotate(-0.5); thermometer(ctx); }); hand(ctx, MAMA, wx - 18, wy - 3, Math.PI + 0.35, 'griffVorn', { flip: true, s: 0.92 }); }
    else if (halten === 'fernrohr') { hand(ctx, MAMA, wx, wy, Math.PI + 0.1, 'griffHinten', { flip: true }); at(ctx, wx + 40, wy - 26, 1, 0, () => { ctx.scale(-1, 1); ctx.rotate(-0.16); telescope(ctx, 330, 38, ext, { shine }); }); hand(ctx, MAMA, wx - 24, wy + 6, Math.PI + 1.2, 'griffVorn', { flip: true, s: 0.95 }); }
    else hand(ctx, MAMA, wx, wy, E.ang, 'ruhe', { flip: true });
  });
}
// Wie im Titelbild: Lukas schaut durchs Fernrohr nach links oben, Mama hinter ihm. (x,y) = Halsansatz Lukas
export function paar(ctx, x, y, s, t, { ext = [1, 1, 1], kopfL = {}, kopfM = {}, mama = 1, neig = 0.3, rollL = 0.14, shine = -1, mamaDx = 0, zug = 0 } = {}) {
  const b = atem(t), b2 = atem(t, 0.24, 1); at(ctx, x, y, s, 0, () => {
    if (mama > 0) { ctx.save(); ctx.globalAlpha *= mama; at(ctx, 196 + mamaDx, -118, 1.06, 0.03, () => oberkoerper(ctx, MAMA, { style: 'bluse', yaw: -0.3, breath: b2, kopf: { yaw: -0.5, gx: -0.55, gy: -0.2, smileEye: 0.45, browY: 0.35, mouth: { w: 21, smile: 0.75, open: 0.32 }, ...kopfM }, roll: 0.05, headDx: -8, t, h: 480 })); ctx.restore(); }
    softShadow(ctx, 60, 60, 180, 190, mama * 0.28, '#6E0030');
    const kopf = { yaw: -0.6, pitch: -0.12, open: 0.98, gx: -0.5, gy: -0.25, smileEye: 0.35, browY: 0.65, mouth: { w: 21, smile: 0.7, open: 0.45 }, hideL: true, ...kopfL };
    oberkoerper(ctx, LUKAS, { style: 'hoodie', yaw: -0.35, breath: b, kopf, roll: rollL, headDx: 0, t, h: 360 });
    // Augenposition → Fernrohr
    const ks = KOPF.lukas.s; const hx = -0.35 * 6, hy = KOPF.lukas.y - b * 1.2; const ex = (-39 * (1 + kopf.yaw * 0.1) + kopf.yaw * 25 + 8) * ks, ey = (8 + kopf.pitch * 13) * ks; const ca = Math.cos(rollL), sa = Math.sin(rollL); const px = hx + ex * ca - ey * sa, py = hy + ex * sa + ey * ca;
    const dir = d => [px - Math.cos(neig) * d, py - Math.sin(neig) * d]; const dn = [-Math.sin(neig), Math.cos(neig)]; const up = Math.atan2(-dn[1], -dn[0]);
    const L = 350, R = 42; const g1 = 78, g2 = lerp(142, 190, (ext[0] + ext[1]) / 2) + zug * 26; const r1 = 21, r2 = 26;
    const p2 = dir(g2), p1 = dir(g1); const w2 = [p2[0] + dn[0] * (r2 + 26), p2[1] + dn[1] * (r2 + 26)], w1 = [p1[0] + dn[0] * (r1 + 26), p1[1] + dn[1] * (r1 + 26)];
    const o = 10; limb(ctx, [-70, 62], [w2[0] + dn[0] * o, w2[1] + dn[1] * o], { l1: 118, l2: 112, bend: -1, w: [58, 52, 37] }); hand(ctx, LUKAS, w2[0], w2[1], up, 'griffHinten', { flip: true });
    limb(ctx, [84, 62], [w1[0] + dn[0] * o, w1[1] + dn[1] * o], { l1: 118, l2: 116, bend: -1, w: [60, 54, 38] }); hand(ctx, LUKAS, w1[0], w1[1], up, 'griffHinten', {});
    ctx.save(); ctx.translate(px, py); ctx.scale(-1, 1); ctx.rotate(-neig); telescope(ctx, L, R, ext, { shine }); ctx.restore();
    const f = (w, r) => [w[0] - dn[0] * 20, w[1] - dn[1] * 20]; hand(ctx, LUKAS, ...f(w2, r2), up, 'griffVorn', { flip: true, s: 1 }); hand(ctx, LUKAS, ...f(w1, r1), up, 'griffVorn', { s: 0.95 });
    if (mama > 0) { ctx.save(); ctx.globalAlpha *= mama; const E = limb(ctx, [288 + mamaDx, -46], [148, 66], { l1: 128, l2: 118, bend: -1, w: [66, 58, 42], cloth: CLOTH.pink }); hand(ctx, MAMA, E.E[0], E.E[1], Math.PI - 0.12, 'schulter', { flip: true, s: 1.05 }); ctx.restore(); }
  });
}
// Lukas steht. (x,y) = Boden zwischen den Füßen
export function lukasSteht(ctx, x, y, s, t, { kopf = {}, roll = 0, rucksack = false, handR = [98, 252], handL = [-98, 252], poseR = 'ruhe', poseL = 'ruhe', yaw = 0, zettel = false, schatten = true, rohr = false, rotL = null, bendL = 1, flipL = false } = {}) {
  const b = atem(t); at(ctx, x, y, s, 0, () => { if (schatten) softShadow(ctx, 0, 0, 150, 22, 0.3); ctx.translate(0, -500);
    if (rohr) { ctx.save(); ctx.translate(74, 150); ctx.rotate(-1.18); telescope(ctx, 330, 34, [0.55, 0.55, 0.6]); ctx.restore(); }
    if (rucksack) { const p = blob([[-112, 70], [-84, 14], [0, 0], [84, 14], [112, 70], [116, 200], [0, 226], [-116, 200]], 0.45); ctx.fillStyle = lin(ctx, -110, 0, 110, 200, [[0, CLOTH.pink.l], [0.4, CLOTH.pink.m], [1, CLOTH.pink.x]]); ctx.fill(p); }
    for (const q of [-1, 1]) { const L = limb(ctx, [q * 41, 232], [q * 45, 448], { l1: 114, l2: 106, bend: q * 0.1, w: [80, 64, 56], cloth: CLOTH.jeans, cuff: false, falten: false }); ctx.save(); ctx.translate(q * 45, 452); ctx.fillStyle = mix(CLOTH.jeans.l, '#FFFFFF', 0.25); ctx.beginPath(); ctx.roundRect(-30, -18, 60, 17, 6); ctx.fill(); ctx.scale(q, 1); const sh = new Path2D(); sh.moveTo(-28, 0); sh.bezierCurveTo(-32, 28, -30, 46, -28, 46); sh.lineTo(52, 46); sh.bezierCurveTo(62, 40, 58, 24, 42, 18); sh.bezierCurveTo(32, 14, 28, 6, 27, 0); sh.closePath(); ctx.fillStyle = lin(ctx, 0, 0, 0, 46, [[0, CLOTH.pink.l], [1, CLOTH.pink.d]]); ctx.fill(sh); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-31, 38, 90, 12, 6); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; for (const k of [0, 9, 18]) { ctx.beginPath(); ctx.moveTo(8 + k * 0.8, 8 + k * 0.8); ctx.lineTo(24 + k * 0.7, 4 + k); ctx.stroke(); } ctx.restore(); }
    const armR = () => { const E = limb(ctx, [82, 60], [handR[0] + 4, handR[1] - 34], { l1: 90, l2: 80, bend: -1, w: [56, 50, 37] }); hand(ctx, LUKAS, E.E[0], E.E[1], poseR === 'ruhe' ? E.ang : E.ang, poseR, { s: 0.92, flip: true }); };
    const armL = () => { const E = limb(ctx, [-82, 60], [handL[0] - 4, handL[1] - 34], { l1: 90, l2: 80, bend: bendL, w: [56, 50, 37] }); hand(ctx, LUKAS, E.E[0], E.E[1], rotL ?? E.ang, poseL, { s: 0.92, flip: flipL }); };
    oberkoerper(ctx, LUKAS, { style: 'hoodie', yaw: yaw || (kopf.yaw || 0) * 0.3, breath: b, kopf, roll, t, straps: rucksack }); armL(); armR(); });
}
