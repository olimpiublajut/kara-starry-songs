// Cute space characters for Kara's Starry Songs: the Sun, the eight planets, and the Moon with phases.
// Pure drawing functions; st: { open (mouth 0..1), blink 0..1, look -1..1, t (seconds), happy }
const TAU = Math.PI * 2;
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

export function sun(ctx, x, y, r, st = {}) {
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

export const PLANETS = [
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
export function planet(ctx, x, y, i, s, st = {}) {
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
export function moon(ctx, x, y, r, p, st = {}) {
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
