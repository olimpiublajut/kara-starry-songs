// Kara's Starry Songs. Pure function of time: window.seek(t) paints frame t.
import * as M from './lib/motion.js';
import * as P from './lib/performance.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, bump, hash01, TAU, U } = M;
const C = { ink: '#2E3360', white: '#FFFFFF', gold: '#FFD166', pink: '#FF8FB1', cyan: '#7FE3FF', line: 'rgba(160,210,255,0.85)', shade: '#E3E8F3', shade2: '#CDD5E8' };
const DISPLAY = 'Display', UI = 'UI';
let LINES = [];
const T = {};
// ---------------------------------------------------------------- the twelve constellations
// Simplified stick figures after the real IAU star patterns, in a unit box.
const CONS = [
  { name: 'Ram', p: [[-0.9, 0.25], [-0.2, -0.1], [0.4, -0.3], [0.85, -0.12]], l: [[0, 1], [1, 2], [2, 3]] },
  { name: 'Bull', p: [[0, 0.45], [-0.25, 0.1], [-0.9, -0.65], [0.2, 0.15], [0.9, -0.55], [0.45, 0.8]], l: [[0, 1], [1, 2], [0, 3], [3, 4], [0, 5]] },
  { name: 'Twins', p: [[-0.4, -0.9], [-0.45, -0.2], [-0.5, 0.5], [-0.75, 0.9], [0.35, -0.8], [0.3, -0.1], [0.25, 0.55], [0.5, 0.9]], l: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [0, 4]] },
  { name: 'Crab', p: [[0, 0.05], [0, -0.85], [-0.65, 0.7], [0.65, 0.65]], l: [[0, 1], [0, 2], [0, 3]] },
  { name: 'Lion', p: [[-0.9, 0.45], [-0.1, 0.05], [0.6, 0.35], [0.3, -0.3], [0.55, -0.7], [0.2, -0.95]], l: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]] },
  { name: 'Maiden', p: [[0, -0.9], [0.1, -0.3], [-0.3, 0.1], [-0.85, 0.3], [0.35, 0.3], [0.45, 0.9]], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5]] },
  { name: 'Scales', p: [[0, -0.8], [-0.6, 0], [0.6, 0], [-0.5, 0.8], [0.5, 0.8]], l: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]] },
  { name: 'Scorpion', p: [[-0.9, -0.8], [-0.6, -0.55], [-0.45, -0.9], [-0.3, -0.25], [-0.1, 0.15], [0, 0.55], [0.3, 0.85], [0.7, 0.75], [0.85, 0.4]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]] },
  { name: 'Archer', p: [[-0.65, -0.2], [-0.1, -0.55], [0.4, -0.3], [0.85, -0.65], [0.75, 0.15], [0.2, 0.45], [-0.45, 0.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [2, 5]] },
  { name: 'Sea-Goat', p: [[-0.9, -0.4], [0.85, -0.6], [0.2, 0.7], [-0.3, 0.3]], l: [[0, 1], [1, 2], [2, 3], [3, 0]] },
  { name: 'Water-Bearer', p: [[-0.9, -0.6], [-0.4, -0.4], [0, -0.7], [0.3, -0.2], [0.1, 0.4], [0.5, 0.85]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
  { name: 'Fishes', p: [[-0.9, -0.7], [-0.5, -0.3], [-0.1, 0.6], [0.35, 0.3], [0.85, 0.1], [0.95, -0.25]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
];

let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function star5(ctx, x, y, r, col, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}

// ---------------------------------------------------------------- constellations
function drawCons(ctx, c, x, y, s, a, glow, numK, num) {
  if (a <= 0.01 || s <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  const R = 92 * s;
  ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, 5 * s); ctx.strokeStyle = C.line;
  ctx.beginPath(); for (const [i, j] of c.l) { ctx.moveTo(c.p[i][0] * R, c.p[i][1] * R); ctx.lineTo(c.p[j][0] * R, c.p[j][1] * R); } ctx.stroke();
  c.p.forEach(([px, py], k) => {
    const r = (8 + 4 * glow) * Math.max(0.6, s) * (k === 0 ? 1.25 : 1);
    ctx.beginPath(); ctx.arc(px * R, py * R, r * 2.4, 0, TAU); ctx.fillStyle = `rgba(255,236,170,${0.18 + 0.3 * glow})`; ctx.fill();
    star5(ctx, px * R, py * R, r * 1.5, '#FFF6D5');
  });
  if (numK > 0) {   // counting bubble
    const q = numK, bx = R * 0.95, by = -R * 0.95;
    ctx.save(); ctx.translate(bx, by); ctx.scale(q, q);
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, String(num), 0, 16, font(46, 700, DISPLAY), C.ink, 'center');
    ctx.restore();
  }
  ctx.restore();
}

// simple friendly icons behind the three close-ups
function icon(ctx, i, x, y, s, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a * 0.6;
  ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  if (i === 0) {   // ram: two curly horns
    for (const d of [-1, 1]) { ctx.beginPath(); for (let k = 0; k < 60; k++) { const th = k / 60 * TAU * 1.6, r = 70 - k * 0.95; ctx.lineTo(d * (40 + Math.cos(th) * r), -20 + Math.sin(th) * r); } ctx.stroke(); }
  } else if (i === 1) {   // bull: big horns
    ctx.beginPath(); ctx.moveTo(-120, -110); ctx.quadraticCurveTo(-110, -10, 0, -10); ctx.quadraticCurveTo(110, -10, 120, -110); ctx.stroke();
  } else {   // twins: two little faces
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 55, -75, 34, 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Kara (cartoon bichon)
function fillPuff(ctx, cx, cy, rx, ry, bumps, amp, fillc, rot, line = 7) {
  const pts = [];
  for (let i = 0; i < bumps; i++) { const a = rot + (i / bumps) * TAU, j = 0.85 + rnd() * 0.3; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a, amp * j]); }
  ctx.beginPath();
  pts.forEach(([x, y, a, am], i) => {
    const [nx, ny, na] = pts[(i + 1) % pts.length];
    const ma = (a + (na < a ? na + TAU : na)) / 2;
    if (i === 0) ctx.moveTo(x, y);
    ctx.quadraticCurveTo(cx + Math.cos(ma) * (rx + am), cy + Math.sin(ma) * (ry + am), nx, ny);
  });
  ctx.closePath(); ctx.fillStyle = fillc; ctx.fill(); ctx.lineWidth = line; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
}
function curls(ctx, cx, cy, rx, ry, n) {
  ctx.strokeStyle = C.shade2; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const th = rnd() * TAU, d = Math.sqrt(rnd()), x = cx + Math.cos(th) * d * rx, y = cy + Math.sin(th) * d * ry, r = 9 + rnd() * 9, a0 = rnd() * TAU;
    ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + 3.6); ctx.stroke();
  }
}
function mouth(ctx, x, y, m) {
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x, y); ctx.stroke();
  const o = clamp(m.open);
  if (o < 0.08) {
    ctx.beginPath(); ctx.moveTo(x - 46, y - 6); ctx.quadraticCurveTo(x - 22, y + 20, x, y); ctx.quadraticCurveTo(x + 22, y + 20, x + 46, y - 6); ctx.stroke();
    return;
  }
  const w = lerp(44, 26, clamp(m.round)) * (1 + 0.15 * clamp(m.wide)), h = 14 + 58 * o;
  ctx.beginPath(); ctx.ellipse(x, y + h / 2 + 2, w, h / 2, 0, 0, TAU);
  ctx.fillStyle = '#7A1F3D'; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.ellipse(x, y + h + 4, w * 0.75, h * 0.42, 0, 0, TAU); ctx.fillStyle = '#FF7FA3'; ctx.fill();
  ctx.restore();
}
function eye(ctx, ex, ey, lx, ly, blink) {
  ctx.beginPath(); ctx.arc(ex, ey, 50, 0, TAU); ctx.fillStyle = '#3B3550'; ctx.fill();
  ctx.beginPath(); ctx.arc(ex, ey, 41, 0, TAU); ctx.fillStyle = '#0E0B14'; ctx.fill();
  ctx.fillStyle = C.white;
  ctx.beginPath(); ctx.arc(ex - 13 + lx * 9, ey - 15 + ly * 9, 13, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(ex + 14 + lx * 6, ey + 12 + ly * 6, 5, 0, TAU); ctx.fill();
  if (blink > 0.02) {
    ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, 53, 0, TAU); ctx.clip();
    ctx.fillStyle = C.white; ctx.fillRect(ex - 60, ey - 60, 120, 120 * blink);
    ctx.restore();
    if (blink > 0.85) { ctx.beginPath(); ctx.moveTo(ex - 42, ey); ctx.quadraticCurveTo(ex, ey + 24, ex + 42, ey); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.stroke(); }
  }
}
// k: { roll, tx, ty, bob, mouth, blinkL, blinkR, lookX, lookY, ear, tail, paw }
function kara(ctx, ox, oy, s, k) {
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.translate(-500, -1000);
  seed = 11;
  const sq = 1 + 0.035 * k.bob;
  ctx.translate(500, 990); ctx.scale(1 / sq, sq); ctx.translate(-500, -990);
  const gl = ctx.createRadialGradient(500, 520, 80, 500, 520, 560); gl.addColorStop(0, 'rgba(255,214,102,0.26)'); gl.addColorStop(1, 'rgba(255,214,102,0)');
  ctx.fillStyle = gl; ctx.fillRect(-100, -100, 1200, 1200);
  // tail wags on the beat
  ctx.save(); ctx.translate(690, 800); ctx.rotate(0.35 * k.tail); fillPuff(ctx, 50, -20, 70, 60, 10, 18, C.white, 0.4); ctx.restore();
  fillPuff(ctx, 500, 830, 200, 140, 18, 22, C.white, 0.1);
  curls(ctx, 500, 840, 160, 100, 14);
  fillPuff(ctx, 420, 945, 52, 34, 8, 9, C.white, 0.2, 6);
  // right paw: rests, or points up to count
  // head group
  ctx.save(); ctx.translate(500 + k.tx, 560 + k.ty); ctx.rotate(k.roll); ctx.translate(-500, -560);
  for (const [ex, d] of [[275, -1], [725, 1]]) {
    ctx.save(); ctx.translate(ex, 420); ctx.rotate(d * -0.05 + k.ear * d); fillPuff(ctx, 0, 140, 92, 170, 14, 20, C.shade, d < 0 ? 0.3 : 0.9); curls(ctx, 0, 170, 60, 130, 8); ctx.restore();
  }
  fillPuff(ctx, 500, 450, 265, 245, 26, 20, C.white, 0);
  curls(ctx, 500, 360, 200, 120, 22);
  ctx.beginPath(); ctx.ellipse(500, 600, 135, 100, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.ellipse(500, 690, 110, 22, 0, 0, TAU); ctx.fillStyle = 'rgba(205,213,232,0.6)'; ctx.fill();
  ctx.fillStyle = 'rgba(255,140,170,0.38)';
  ctx.beginPath(); ctx.ellipse(365, 590, 42, 26, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(635, 590, 42, 26, 0, 0, TAU); ctx.fill();
  eye(ctx, 405, 480, k.lookX, k.lookY, k.blinkL);
  eye(ctx, 595, 480, k.lookX, k.lookY, k.blinkR);
  ctx.strokeStyle = C.shade2; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const br = -12 * k.brow;
  ctx.beginPath(); ctx.arc(405, 470 + br, 74, Math.PI * 1.2, Math.PI * 1.65); ctx.stroke();
  ctx.beginPath(); ctx.arc(595, 470 + br, 74, Math.PI * 1.35, Math.PI * 1.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(458, 548); ctx.quadraticCurveTo(500, 530, 542, 548); ctx.quadraticCurveTo(548, 592, 500, 604); ctx.quadraticCurveTo(452, 592, 458, 548);
  ctx.fillStyle = '#16121C'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(486, 555, 14, 7, -0.2, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
  mouth(ctx, 500, 622, k.mouth);
  // mage hat, tip lags the head a little
  ctx.save(); ctx.translate(520, 245); ctx.rotate(0.12 + k.hat);
  ctx.beginPath(); ctx.moveTo(-150, 20); ctx.bezierCurveTo(-80, -120, 10, -280, 60, -360); ctx.bezierCurveTo(90, -390, 140, -370, 160, -330);
  ctx.bezierCurveTo(120, -340, 100, -330, 90, -300); ctx.bezierCurveTo(100, -180, 140, -60, 165, 20); ctx.closePath();
  const hg = ctx.createLinearGradient(-150, 0, 160, -300); hg.addColorStop(0, '#4B2FB8'); hg.addColorStop(1, '#8A5CF6');
  ctx.fillStyle = hg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(5, 25, 230, 44, 0, 0, TAU); ctx.fillStyle = '#3A2494'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-140, 0); ctx.quadraticCurveTo(10, -26, 155, 0); ctx.lineWidth = 16; ctx.strokeStyle = C.gold; ctx.stroke();
  star5(ctx, -30, -110, 24, C.gold); star5(ctx, 60, -220, 18, C.gold); star5(ctx, -90, -30, 13, C.pink); star5(ctx, 95, -80, 15, C.cyan);
  ctx.beginPath(); ctx.arc(160, -332, 18, 0, TAU); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
  ctx.restore();
  // right paw: rests on the cloud, or rises beside the face to count
  { const px = lerp(590, 840, k.paw), py = lerp(942, 640, k.paw);
    if (k.paw > 0.02) for (let i = 0; i < 4; i++) { const f = i / 4; fillPuff(ctx, lerp(615, px, f), lerp(830, py, f), 50, 46, 9, 10, C.white, i, 6); }
    fillPuff(ctx, px, py, 52, 40, 8, 9, C.white, 0.6, 6); }
  ctx.restore();
}

// Cute space characters for Kara's Starry Songs: the Sun, the eight planets, and the Moon with phases.
// Pure drawing functions; st: { open (mouth 0..1), blink 0..1, look -1..1, t (seconds), happy }
const INK = '#2E3360';

function cuteFace(ctx, r, st = {}, cheek = '#FF6F91') {
  const open = st.open || 0, blink = st.blink || 0, look = st.look || 0;
  const ex = r * 0.3, ey = -r * 0.08, er = Math.max(2.2, r * 0.13);
  for (const d of [-1, 1]) {
    const x = d * ex + look * r * 0.06;
    if (blink > 0.6 || st.happy) { ctx.beginPath(); ctx.arc(x, ey + er * 0.3, er * 0.9, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = Math.max(1.5, r * 0.055); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); continue; }
    ctx.beginPath(); ctx.ellipse(x, ey, er * 0.85, er * (1 - 0.9 * blink), 0, 0, TAU); ctx.fillStyle = '#1A1530'; ctx.fill();
    ctx.beginPath(); ctx.arc(x - er * 0.3, ey - er * 0.4, er * 0.33, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  }
  ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = cheek;
  ctx.beginPath(); ctx.ellipse(-r * 0.5, r * 0.15, r * 0.12, r * 0.075, 0, 0, TAU); ctx.ellipse(r * 0.5, r * 0.15, r * 0.12, r * 0.075, 0, 0, TAU); ctx.fill(); ctx.restore();
  const my = r * 0.2;
  if (open < 0.08) { ctx.beginPath(); ctx.arc(0, my - r * 0.07, r * 0.13, 0.25, Math.PI - 0.25); ctx.lineWidth = Math.max(1.5, r * 0.055); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
  else { const h = r * (0.07 + 0.17 * open); ctx.beginPath(); ctx.ellipse(0, my + h * 0.4, r * 0.12, h, 0, 0, TAU); ctx.fillStyle = '#7A1F3D'; ctx.fill(); ctx.lineWidth = Math.max(1.2, r * 0.045); ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, my + h * 1.1, r * 0.09, h * 0.5, 0, 0, TAU); ctx.fillStyle = '#FF7FA3'; ctx.fill(); ctx.restore(); }
}
function ball(ctx, r, c0, c1, line = true) {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
  if (line) { ctx.lineWidth = Math.max(2, r * 0.06); ctx.strokeStyle = INK; ctx.stroke(); }
}
function haloGlow(ctx, r, rgb, a) {
  const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.9); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4);
}

function sun(ctx, x, y, r, st = {}) {
  const t = st.t || 0;
  ctx.save(); ctx.translate(x, y);
  haloGlow(ctx, r * 1.25, '255,200,80', 0.55);
  ctx.save(); ctx.rotate(t * 0.25);
  for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(-r * 0.16, -r * 0.92); ctx.quadraticCurveTo(0, -r * (1.42 + 0.06 * Math.sin(t * 3 + i)), r * 0.16, -r * 0.92); ctx.closePath(); ctx.fillStyle = i % 2 ? '#FFB830' : '#FFD84A'; ctx.fill(); ctx.lineWidth = r * 0.04; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
  ball(ctx, r, '#FFF3A0', '#FFC23A');
  cuteFace(ctx, r, st, '#FF8A5C');
  ctx.restore();
}

const PLANETS = [
  { id: 'mercury', name: 'Mercury', r: 24, c0: '#D9CFC4', c1: '#9C8F86' },
  { id: 'venus', name: 'Venus', r: 34, c0: '#FFF1C9', c1: '#E8BF6A' },
  { id: 'earth', name: 'Earth', r: 36, c0: '#8FE3FF', c1: '#2F7FD9' },
  { id: 'mars', name: 'Mars', r: 29, c0: '#FFAE82', c1: '#D9532E' },
  { id: 'jupiter', name: 'Jupiter', r: 70, c0: '#F7E2C0', c1: '#D79A62' },
  { id: 'saturn', name: 'Saturn', r: 56, c0: '#FFEAB0', c1: '#D9B060' },
  { id: 'uranus', name: 'Uranus', r: 44, c0: '#C9FBFF', c1: '#5CCFE0' },
  { id: 'neptune', name: 'Neptune', r: 42, c0: '#8FB0FF', c1: '#2F4FD0' },
];

// a planet with its own look; s = scale on top of its base radius
function planet(ctx, x, y, i, s, st = {}) {
  const P = PLANETS[i], r = P.r * s, t = st.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= st.alpha ?? 1;
  if (st.glow) haloGlow(ctx, r, '255,240,200', 0.4 * st.glow);
  const ringBack = (tilt, col) => { ctx.save(); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.45, 0, Math.PI, TAU); ctx.lineWidth = r * 0.22; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); };
  const ringFront = (tilt, col) => { ctx.save(); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.45, 0, 0, Math.PI); ctx.lineWidth = r * 0.22; ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75 + r * 0.11, r * 0.45 + r * 0.11, 0, 0, Math.PI); ctx.lineWidth = Math.max(1.5, r * 0.04); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
  if (P.id === 'saturn') ringBack(-0.25, '#E9C77A');
  if (P.id === 'uranus') ringBack(1.35, 'rgba(200,250,255,0.7)');
  if (P.id === 'mercury') {   // speed lines: Mercury is quick
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = Math.max(2, r * 0.12);
    for (let k = 0; k < 3; k++) { const yy = (k - 1) * r * 0.5, l = r * (1.0 + 0.4 * Math.sin(t * 9 + k)); ctx.beginPath(); ctx.moveTo(-r * 1.25, yy); ctx.lineTo(-r * 1.25 - l, yy); ctx.stroke(); }
  }
  const rot = P.id === 'uranus' ? 1.45 : 0;   // Uranus spins on its side
  ctx.save(); ctx.rotate(rot + (P.id === 'uranus' ? 0.1 * Math.sin(t * 2) : 0));
  ball(ctx, r, P.c0, P.c1);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.clip();
  if (P.id === 'mercury') { ctx.fillStyle = 'rgba(110,100,95,0.35)'; for (const [cx, cy, cr] of [[-0.4, 0.45, 0.2], [0.5, 0.5, 0.14], [0.55, -0.55, 0.16]]) { ctx.beginPath(); ctx.arc(cx * r, cy * r, cr * r, 0, TAU); ctx.fill(); } }
  if (P.id === 'venus') { ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = r * 0.1; for (const k of [-0.55, 0.62]) { ctx.beginPath(); ctx.arc(0, k * r * 1.4, r * 1.2, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); } }
  if (P.id === 'earth') {
    ctx.fillStyle = '#5CC46A';
    ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.5, r * 0.38, r * 0.25, 0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.55, r * 0.42, r * 0.3, -0.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-r * 0.7, r * 0.55, r * 0.2, r * 0.16, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(r * 0.45 + Math.sin(t) * r * 0.1, -r * 0.62, r * 0.35, r * 0.1, 0, 0, TAU); ctx.fill();
  }
  if (P.id === 'mars') { ctx.fillStyle = 'rgba(150,45,20,0.35)'; for (const [cx, cy, cr] of [[-0.45, 0.5, 0.22], [0.55, -0.5, 0.18], [0.6, 0.6, 0.12]]) { ctx.beginPath(); ctx.arc(cx * r, cy * r, cr * r, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(0, -r * 0.95, r * 0.35, r * 0.14, 0, 0, TAU); ctx.fill(); }
  if (P.id === 'jupiter') {
    const bands = [[-0.62, '#C9864E'], [-0.32, '#EBC08F'], [0.42, '#C9864E'], [0.7, '#B9763E']];
    for (const [by, c] of bands) { ctx.fillStyle = c; ctx.globalAlpha *= 0.7; ctx.fillRect(-r, by * r - r * 0.07, 2 * r, r * 0.14); ctx.globalAlpha /= 0.7; }
    ctx.fillStyle = '#D9583A'; ctx.beginPath(); ctx.ellipse(r * 0.42, r * 0.56, r * 0.2, r * 0.11, 0, 0, TAU); ctx.fill();
  }
  if (P.id === 'saturn') { ctx.fillStyle = 'rgba(200,150,70,0.35)'; ctx.fillRect(-r, -r * 0.62, 2 * r, r * 0.12); ctx.fillRect(-r, r * 0.55, 2 * r, r * 0.1); }
  if (P.id === 'neptune') { ctx.fillStyle = 'rgba(20,30,110,0.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, r * 0.55, r * 0.22, r * 0.12, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(0, -r * 1.6, r * 1.2, Math.PI * 0.35, Math.PI * 0.65); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
  cuteFace(ctx, r, st);
  if (P.id === 'saturn') ringFront(-0.25, '#E9C77A');
  if (P.id === 'uranus') ringFront(1.35, 'rgba(200,250,255,0.7)');
  ctx.restore();
}

// The Moon. phase p: 0 new, 0.25 first quarter (right half lit), 0.5 full, 0.75 last quarter, 1 new.
// The unlit part stays softly visible (earthshine) so the face can still be seen.
function moon(ctx, x, y, r, p, st = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(st.rot || 0); ctx.globalAlpha *= st.alpha ?? 1;
  const lit = 1 - Math.abs(1 - 2 * ((p % 1 + 1) % 1));   // 0 at new, 1 at full
  haloGlow(ctx, r, '255,240,190', 0.15 + 0.45 * lit);
  // dark disk
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#3E4A8C'; ctx.fill();
  // lit region: half disk + terminator ellipse
  const ph = ((p % 1) + 1) % 1, waxing = ph < 0.5, k = Math.cos(TAU * ph);   // k: 1 new, -1 full
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.beginPath();
  const side = waxing ? 1 : -1;
  ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, side < 0);   // lit limb on the right while waxing
  ctx.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === (side > 0));
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, '#FFFBE6'); g.addColorStop(1, '#F4D98A');
  ctx.fillStyle = g; ctx.fill();
  // craters
  ctx.fillStyle = 'rgba(200,170,90,0.28)';
  for (const [cx, cy, cr] of [[-0.45, 0.45, 0.16], [0.5, -0.5, 0.13], [0.55, 0.5, 0.1], [-0.2, -0.62, 0.09]]) { ctx.beginPath(); ctx.arc(cx * r, cy * r, cr * r, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = Math.max(2, r * 0.035); ctx.strokeStyle = `rgba(46,51,96,${0.4 + 0.6 * lit})`; ctx.stroke();
  if (!st.noFace) { ctx.save(); ctx.globalAlpha *= 0.55 + 0.45 * lit; cuteFace(ctx, r * 0.9, st, '#FF9FB5'); ctx.restore(); }
  ctx.restore();
}


// ================================================================ shared pieces for Kara's Starry Songs films
// Expects in scope: M, P, W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, bump, hash01, TAU, U,
// C, DISPLAY, UI, LINES, star5, and the constants KX, KY, KS, LYR_Y, LYR_X, LYR_MAXW, COL, TAG, who().
function otext(ctx, s, x, y, size, col, align = 'center', sw = 0.2) {
  ctx.font = font(size, 700, DISPLAY); ctx.textAlign = align; ctx.lineJoin = 'round';
  ctx.lineWidth = size * sw; ctx.strokeStyle = C.ink; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
const FIELD = Array.from({ length: 260 }, (_, i) => [hash01(i, 1) * W, hash01(i, 2) * H, 1.5 + hash01(i, 3) * 4, hash01(i, 4) * TAU]);
function spaceSky(ctx, t, top = '#10164F', mid = '#262A86', bot = '#4A3FA8', starA = 1) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, ph] of FIELD) { ctx.globalAlpha = starA * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 + ph))); star5(ctx, x, y, r, '#FFF4C7', ph); }
  ctx.globalAlpha = 1;
}
function karaCloud(ctx, t) {
  const y = KY - 50 * KS / 0.5 + 5 * Math.sin(t * 1.3), s = KS / 0.5, cx = KX;
  ctx.fillStyle = '#C9C3FF';
  for (const [dx, dy, r] of [[-290, 60, 150], [-120, 10, 160], [90, 0, 170], [290, 40, 150], [430, 90, 120]]) { ctx.beginPath(); ctx.arc(cx + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
  ctx.fillRect(cx - 440 * s, y + 80 * s, 980 * s, 400);
  ctx.fillStyle = '#E9E6FF';
  for (const [dx, dy, r] of [[-140, 40, 110], [90, 25, 120], [300, 55, 100]]) { ctx.beginPath(); ctx.arc(cx + dx * s, y + dy * s, r * s, Math.PI, TAU); ctx.fill(); }
}
const LCACHE = new Map();
function lineLayout(ctx, li) {
  if (LCACHE.has(li)) return LCACHE.get(li);
  const L = LINES[li], words = L.words.map((w) => w.w);
  let rows = [words.map((w, i) => ({ w, i }))], size = M.FORMAT.portrait ? 104 : 110;
  const width = (r, sz) => layout(ctx, r.map((x) => x.w).join(' '), font(sz, 700, DISPLAY)).width;
  if (width(rows[0], 96) > LYR_MAXW) {
    let best = 1, bd = 1e9;
    for (let k = 1; k < words.length; k++) { const d = Math.abs(words.slice(0, k).join(' ').length - words.slice(k).join(' ').length); if (d < bd) { bd = d; best = k; } }
    rows = [rows[0].slice(0, best), rows[0].slice(best)];
  }
  while (rows.some((r) => width(r, size) > LYR_MAXW)) size -= 4;
  const f = font(size, 700, DISPLAY), sp = layout(ctx, ' ', f).width, out = { size, f, words: [] };
  rows.forEach((r, ri) => {
    const ws = r.map((x) => layout(ctx, x.w, f).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (r.length - 1);
    let x = LYR_X - tot / 2;
    r.forEach((x0, j) => { out.words.push({ ...x0, x, y: LYR_Y + ri * size * 1.05, wid: ws[j] }); x += ws[j] + sp; });
  });
  LCACHE.set(li, out); return out;
}
function lyricWindow(i) {
  const L = LINES[i], prev = LINES[i - 1], next = LINES[i + 1];
  const pre = prev && L.t0 - prev.t1 < 1.5 ? 0.38 : 1.0;
  const nextPre = next && next.t0 - L.t1 < 1.5 ? 0.38 : 1.0;
  const end = next && next.t0 - L.t1 < 1.5 ? next.t0 - nextPre : L.t1 + 1.0;
  return [L.t0 - pre, end];
}
function lyrics(ctx, t, u) {
  for (let li = 0; li < LINES.length; li++) {
    const [a, b] = lyricWindow(li); if (t < a || t > b) continue;
    const lay = lineLayout(ctx, li), L = LINES[li], wv = who(L.section), hc = COL[wv];
    const inK = E.outBack(prog(t, a, a + 0.26), 1.3), outK = E.inCubic(prog(t, b - 0.25, b)), al = clamp(inK) * (1 - outK);
    if (TAG[wv]) { ctx.save(); ctx.globalAlpha = al; otext(ctx, TAG[wv], LYR_X, LYR_Y - lay.size * 0.95, 42, hc, 'center', 0.24); ctx.restore(); }
    lay.words.forEach((wd) => {
      const w = L.words[wd.i];
      const sung = t >= w.t0 - 0.04, cur = sung && t <= w.t1 + 0.05;
      const pop = sung ? springU(u, U(w.t0 - 0.04), SPRING.bouncy) : 0;
      const sc = 1 + 0.14 * bump(t, (w.t0 + w.t1) / 2, (w.t1 - w.t0) / 2 + 0.12) * pop;
      const dy = (1 - inK) * 50 - outK * 40 - 9 * bump(t, w.t0 + 0.06, 0.18);
      ctx.save(); ctx.globalAlpha = al; ctx.translate(wd.x + wd.wid / 2, wd.y + dy); ctx.scale(sc, sc);
      otext(ctx, wd.w, 0, 0, lay.size, cur ? hc : sung ? C.white : 'rgba(255,255,255,0.78)');
      ctx.restore();
    });
  }
}
function sectionAt(t) { for (const L of LINES) if (t >= L.t0 - 0.05 && t <= L.t1 + 0.15) return who(L.section); return null; }
function wordT(re, n = 0) { let k = 0; for (const L of LINES) for (const w of L.words) if (re.test(w.w)) { if (k === n) return w.t0; k++; } return null; }
function endCard(ctx, t, u, t0, title2 = 'Goodnight!', y0 = null) {
  if (t < t0) return;
  [["Kara's", 120, C.white], ['Starry Songs', 120, C.gold], [title2, 72, C.pink]].forEach(([s, sz, col], i) => {
    const k = springU(u, U(t0) + i * 0.5, SPRING.bouncy); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2 + (M.FORMAT.portrait ? 0 : 200), (y0 ?? (M.FORMAT.portrait ? 900 : 380)) + i * 135 + (1 - k) * 80); ctx.scale(k, k); otext(ctx, s, 0, 0, sz, col); ctx.restore();
  });
}
function titleCard(ctx, t, u, rows, uOut, y0) {
  if (u > uOut + 2.5) return;
  const out = E.inBack(prog(u, uOut, uOut + 2), 1.4), size = M.FORMAT.portrait ? 112 : 124;
  const f = font(size, 700, DISPLAY), sp = layout(ctx, ' ', f).width;
  rows.forEach((r, ri) => {
    const ws = r.map((w) => layout(ctx, w, f).width); let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + sp * (r.length - 1)) / 2;
    r.forEach((w, j) => {
      const k = springU(u, 2 + ri * 2 + j * 0.5, SPRING.bouncy); const cx = x + ws[j] / 2; x += ws[j] + sp;
      if (k <= 0) return;
      ctx.save(); ctx.translate(cx, y0 + ri * size * 1.1 - out * 900 + (1 - k) * 80); ctx.scale(k, k); ctx.rotate(0.04 * Math.sin(t * 2 + j + ri));
      otext(ctx, w, 0, 0, size, ri ? '#FFE36B' : C.white); ctx.restore();
    });
  });
  const sk = springU(u, 1, SPRING.gentle) * (1 - out);
  if (sk > 0.01) { ctx.save(); ctx.globalAlpha = sk; text(ctx, "KARA'S STARRY SONGS", W / 2, y0 - size * 1.05, font(44, 800, UI), C.cyan, 'center', 6); ctx.restore(); }
}
// Kara's per-frame state from the singer + where she looks
function karaState(t, u, sings, look, extra = {}) {
  const st = P.singer(t, u, { sing: sings ? 1 : 0 });
  const lx = clamp((look[0] - KX) / 800, -1, 1), ly = clamp((look[1] - (KY - 520 * KS / 0.6)) / 420, -1, 1);
  const calm = extra.calm || 0, closed = extra.closed || 0, yawn = extra.yawn || 0, drowsy = Math.max(extra.drowsy || 0, 0.5 * yawn, closed);
  const beatBob = (Math.cos(TAU * u) * 0.5 + 0.5) * (1 - 0.7 * calm);
  const mouth = closed > 0.5 ? { open: 0, round: 0, wide: 0 } : yawn > 0.05 ? { open: Math.max(st.mouth.open, yawn), round: 0.9, wide: 0 } : st.mouth;
  return {
    roll: st.roll * 1.6 + 0.05 * Math.sin(TAU * u / 2) * (1 - calm * 0.6) + 0.05 * lx + 0.12 * closed,
    tx: 0, ty: -18 * Math.max(0, -ly) + 30 * closed, bob: beatBob * 0.8, mouth,
    blinkL: Math.max(st.blinkL, drowsy), blinkR: Math.max(st.blinkR, drowsy, extra.wink || 0),
    lookX: st.lookX * 0.4 + lx * 0.85, lookY: st.lookY * 0.4 + ly * 0.8,
    ear: 0.06 * Math.sin(TAU * u / 2 + 0.6) + st.sway[0] * 0.6,
    tail: Math.sin(TAU * u) * (1 - 0.8 * calm), paw: 0,
    hat: -st.sway[1] * 0.8 + 0.03 * Math.sin(TAU * u / 2 + 1.2),
    brow: 0.5 * Math.max(0, -ly) + (extra.brow || 0),
  };
}
function zzz(ctx, t, t0) {
  for (let i = 0; i < 3; i++) {
    if (t < t0 + i * 0.8) continue; const p = ((t - t0) / 2.4 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); otext(ctx, 'z', KX + 180 * KS / 0.6 + p * 110, KY - 620 * KS / 0.6 - p * 200, 44 + p * 40, C.white); ctx.restore();
  }
}

// ================================================================ song 3: "Planets Say Hello"
// Each planet pops onto a spotlight stage on its sung name, then joins its orbit round the Sun.
// Chorus: everyone orbits and sings "Hello, hello". Outro: the eight line up and wave.
const POR = M.FORMAT.portrait;
const pick = (a, b) => (POR ? b : a);
const KX = pick(300, 250), KY = pick(1010, 1770), KS = pick(0.5, 0.42);
const LYR_Y = pick(150, 300), LYR_X = W / 2, LYR_MAXW = pick(1560, 960);
const COL = { kara: '#FFD166', all: '#9BE7FF' };
const TAG = { kara: 'KARA', all: 'EVERYONE' };
const who = (sec) => (sec.startsWith('verse') ? 'kara' : 'all');
const SUN = pick([1180, 560], [570, 950]), SUNR = pick(110, 95);
const ORX = (i) => pick(190 + i * 70, 150 + i * 47), ORY = (i) => ORX(i) * pick(0.3, 0.55);
const STAGE = pick([1180, 520], [560, 900]);
const stageR = (i) => pick(95, 90) + PLANETS[i].r * pick(1.5, 1.35);
const OMEGA = (i) => 0.9 * Math.pow(190 / ORX(0) * ORX(0) / ORX(i), 1.5) * (POR ? 1 : 1);
let NAMES = [];   // sung time of each planet's name

function orbitPos(i, t, speedUp) {
  const a = 1.3 + i * 2.1 + OMEGA(i) * (t * 0.35 + speedUp);
  return [SUN[0] + Math.cos(a) * ORX(i), SUN[1] + Math.sin(a) * ORY(i), Math.sin(a)];
}
function lineupPos(i) {
  if (!POR) return [540 + i * 178, 650];
  return [190 + (i % 4) * 235, 760 + ((i / 4) | 0) * 330];
}

const HITS = [];
M.film({
  fonts: [font(100, 700, DISPLAY), font(40, 800, UI)],
  samples: 4,
  async init() {
    const { lines } = await P.loadPerformance();
    LINES = lines;
    NAMES = PLANETS.map((p) => wordT(new RegExp('^' + p.name, 'i')));
    T.outro = lines.find((L) => L.section === 'outro');
    T.end = lines[lines.length - 1].t1;
    T.choruses = [...new Set(lines.filter((L) => L.section.startsWith('chorus')).map((L) => L.section))].map((s) => { const ls = lines.filter((L) => L.section === s); return [ls[0].t0, ls[ls.length - 1].t1]; });
    NAMES.forEach((tn, i) => tn && HITS.push([U(tn) - 0.1, PLANETS[i].name, 'pop', { gain: 0.12 }]));
    if (T.outro) for (let i = 0; i < 8; i++) HITS.push([U(T.outro.t0) + i * 0.5, 'lineup', 'blip', { pitch: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7', 'E7'][i], gain: 0.06 }]);
    window.HITS = HITS;
  },
  hits: HITS,
  draw(ctx, u, t) {
    spaceSky(ctx, t);
    titleCard(ctx, t, u, [['Planets'], ['Say', 'Hello!']], Math.max(8, U(NAMES[0] || 10) - 6), pick(330, 560));
    const sec = sectionAt(t), inChorus = T.choruses.some(([a, b]) => t > a - 0.3 && t < b + 0.6);
    const choirOpen = sec === 'all' ? Math.min(1, P.envelope(t) * 1.2) : 0;
    // orbit speed-up accumulates during choruses ("round and round the Sun you go")
    let speedUp = 0; for (const [a, b] of T.choruses) speedUp += 2.2 * Math.max(0, Math.min(t, b) - a);
    const outroK = T.outro ? E.inOutCubic(prog(t, T.outro.t0 - 0.6, T.outro.t0 + 0.8)) : 0;
    // which planet holds the stage
    let stageI = -1, stageK = 0;
    for (let i = 0; i < 8; i++) {
      const t0 = NAMES[i]; if (t0 == null) continue;
      const nxt = (i % 4 === 3 || NAMES[i + 1] == null) ? LINES.find((L) => L.words.some((w) => w.t0 === t0)).t1 + 0.9 : NAMES[i + 1] - 0.25;
      if (t >= t0 - 0.15 && t < nxt + 0.9) { stageI = i; stageK = (1 - E.inOutCubic(prog(t, nxt, nxt + 0.9))); }
    }
    const focusDim = stageI >= 0 ? 0.6 * stageK : 0;
    // orbits
    ctx.save(); ctx.globalAlpha = (0.22 + 0.25 * (inChorus ? 1 : 0)) * (1 - outroK) * (1 - focusDim);
    ctx.strokeStyle = '#9BE7FF'; ctx.lineWidth = 2; ctx.setLineDash([5, 12]);
    for (let i = 0; i < 8; i++) if (NAMES[i] != null && t > NAMES[i] + 0.5) { ctx.beginPath(); ctx.ellipse(SUN[0], SUN[1], ORX(i), ORY(i), 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    const items = [];
    for (let i = 0; i < 8; i++) {
      const t0 = NAMES[i]; if (t0 == null || t < t0 - 0.15) continue;
      const [ox, oy, depth] = orbitPos(i, t, speedUp), [lx, ly] = lineupPos(i);
      let x = lerp(ox, lx, outroK), y = lerp(oy, ly, outroK), s = lerp(pick(1.3, 1.45), pick(0.95, 0.9), outroK);
      if (i === stageI) {   // spotlight: big and centred, then shrink into the orbit (log-space zoom)
        const a = springU(u, U(t0) - 0.15, SPRING.bouncy), big = stageR(i) / PLANETS[i].r, q = stageK;
        x = lerp(x, STAGE[0], q); y = lerp(y, STAGE[1], q); s = s * Math.pow(big / s, q) * (q > 0.99 ? a : 1);
      }
      const wave = (inChorus || outroK > 0.5) ? 0.12 * Math.sin(t * 6 + i) : 0.04 * Math.sin(t * 2 + i);
      const hop = outroK > 0.5 && T.outro ? 30 * bump(u, U(T.outro.t0) + i * 0.5 + 0.2, 0.35) : 0;
      items.push({ i, x, y: y - hop - (inChorus ? 10 * Math.abs(Math.sin(Math.PI * (u + i * 0.25))) : 0), s, depth: i === stageI ? 9 : depth * (1 - outroK), stage: i === stageI, wave });
    }
    const drawItem = (it) => {
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.wave);
      const P2 = PLANETS[it.i];
      planet(ctx, 0, 0, it.i, it.s, { t, open: choirOpen * (0.75 + 0.25 * Math.sin(t * 9 + it.i)), blink: (t + it.i * 0.7) % 3.3 < 0.12 ? 1 : 0,
        look: it.x > KX ? -0.6 : 0.6, glow: it.stage ? stageK : 0.3, alpha: it.stage ? 1 : 1 - (focusDim * 0.6) });
      ctx.restore();
      if (it.stage && stageK > 0.5) {
        const nk = springU(u, U(NAMES[it.i]), SPRING.bouncy) * (stageK > 0.9 ? 1 : (stageK - 0.5) * 2.5);
        if (nk > 0.01) { ctx.save(); ctx.translate(it.x, it.y + stageR(it.i) * (P2.id === 'saturn' ? 1.15 : 1) + pick(80, 75)); ctx.scale(nk, nk); otext(ctx, P2.name.toUpperCase(), 0, 0, pick(84, 80), C.gold); ctx.restore();
          ctx.save(); ctx.globalAlpha = nk; text(ctx, `planet ${it.i + 1} from the Sun`, it.x, it.y + stageR(it.i) * (P2.id === 'saturn' ? 1.15 : 1) + pick(132, 125), font(36, 800, UI), C.cyan, 'center', 3); ctx.restore(); }
      }
      if (outroK > 0.5 && T.outro) {
        const nk = springU(u, U(T.outro.t0) + it.i * 0.5, SPRING.bouncy);
        if (nk > 0.01) { ctx.save(); ctx.translate(it.x, it.y + P2.r * it.s + pick(60, 62)); ctx.scale(nk, nk); otext(ctx, P2.name, 0, 0, pick(40, 38), C.white); ctx.restore(); }
      }
    };
    items.filter((it) => it.depth < 0).forEach(drawItem);
    // the Sun (steps aside for the line-up)
    const sunK = 1 - outroK, sunX = lerp(SUN[0], pick(330, 540), outroK * 0), sunA = sunK;
    if (sunA > 0.01) { ctx.save(); ctx.globalAlpha = sunA * (1 - focusDim * 0.7); sun(ctx, sunX, SUN[1], SUNR * (1 + 0.04 * Math.sin(TAU * u)), { t, open: choirOpen * 0.8, blink: t % 4.1 < 0.12 ? 1 : 0 }); ctx.restore(); }
    if (outroK > 0) { ctx.save(); ctx.globalAlpha = outroK * (1 - prog(t, T.end + 0.8, T.end + 1.3)); sun(ctx, pick(1180, 540), pick(400, 560), pick(70, 70), { t, open: choirOpen * 0.8, happy: 1 }); ctx.restore(); }
    items.filter((it) => it.depth >= 0 && !it.stage).forEach(drawItem);
    items.filter((it) => it.stage).forEach(drawItem);

    endCard(ctx, t, u, T.end + 1.2, 'Hello, planets!', pick(230, 330));
    karaCloud(ctx, t);
    let look = SUN;
    if (stageI >= 0 && stageK > 0.3) look = STAGE;
    if (outroK > 0.5) look = lineupPos(Math.min(7, Math.max(0, Math.floor((u - U(T.outro.t0)) * 2))));
    const k = karaState(t, u, sec === 'kara' || sec === 'all', look, { calm: prog(t, T.end + 1, T.end + 3), brow: sec === 'kara' ? 0.2 : 0 });
    kara(ctx, KX, KY - 24 * k.bob * KS / 0.6, KS, k);
    lyrics(ctx, t, u);
  },
});
