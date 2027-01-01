// Cute animal friends for Kara's Starry Songs dialogues: owl, bunny, firefly, bear cub, frog.
// Each: draw(ctx, x, y, s, st) with the animal's feet at (x, y); body ~200 units tall at s = 1.
// st: { t, open (mouth 0..1), blink, look (-1..1), wave (0..1 limb wave), hop (0..1), glow (0..1), night (0..1) }
const A_INK = '#2E3360';
const ATAU = Math.PI * 2;
function aMix(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), f = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const A = f(pa), B = f(pb); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }
function aShape(ctx, path, fill, lw = 6) { ctx.beginPath(); path(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = A_INK; ctx.lineJoin = 'round'; ctx.stroke(); }
function aEyes(ctx, ex, ey, er, st, ring) {
  for (const d of [-1, 1]) {
    const x = d * ex + (st.look || 0) * er * 0.25;
    if (ring) aShape(ctx, () => ctx.arc(d * ex, ey, er * 1.55, 0, ATAU), ring, 5);
    if ((st.blink || 0) > 0.6) { ctx.beginPath(); ctx.arc(x, ey + er * 0.2, er * 0.85, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.stroke(); continue; }
    ctx.beginPath(); ctx.ellipse(x, ey, er, er * (1 - 0.9 * (st.blink || 0)), 0, 0, ATAU); ctx.fillStyle = '#16121C'; ctx.fill();
    ctx.beginPath(); ctx.arc(x - er * 0.32, ey - er * 0.38, er * 0.34, 0, ATAU); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + er * 0.3, ey + er * 0.32, er * 0.14, 0, ATAU); ctx.fill();
  }
}
function aCheeks(ctx, cx, cy, r, col = 'rgba(255,120,150,0.5)') { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(-cx, cy, r, r * 0.62, 0, 0, ATAU); ctx.ellipse(cx, cy, r, r * 0.62, 0, 0, ATAU); ctx.fill(); }
function aMouth(ctx, x, y, w, open) {
  if (open < 0.08) { ctx.beginPath(); ctx.arc(x, y - w * 0.5, w, 0.3, Math.PI - 0.3); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.stroke(); return; }
  const h = w * (0.5 + 1.3 * open);
  aShape(ctx, () => ctx.ellipse(x, y + h * 0.35, w * 0.8, h, 0, 0, ATAU), '#7A1F3D', 5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + h * 0.35, w * 0.8, h, 0, 0, ATAU); ctx.clip(); ctx.beginPath(); ctx.ellipse(x, y + h * 1.05, w * 0.6, h * 0.5, 0, 0, ATAU); ctx.fillStyle = '#FF7FA3'; ctx.fill(); ctx.restore();
}
function aGlow(ctx, r, rgb, a) { if (a <= 0.01) return; const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.2); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(-r * 2.3, -r * 2.3, r * 4.6, r * 4.6); }

function owl(ctx, x, y, s, st = {}) {
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 40 * s); ctx.scale(s, s);
  const body = aMix('#D98A4A', '#9C6A55', n * 0.4), belly = aMix('#FBE3B8', '#E8D2B8', n * 0.3);
  // branch it perches on
  if (!st.noBranch) { aShape(ctx, () => { ctx.moveTo(150, 10); ctx.lineTo(150, 420); ctx.lineTo(215, 420); ctx.lineTo(205, 10); ctx.closePath(); }, '#7A4E32', 5); ctx.fillStyle = aMix('#5DB55A', '#2E5A6E', n * 0.6); for (const [lx, ly, lr] of [[200, -40, 70], [260, -10, 60], [150, -70, 55], [250, -90, 50]]) { ctx.beginPath(); ctx.arc(lx, ly, lr, 0, ATAU); ctx.fill(); }
    aShape(ctx, () => { ctx.moveTo(-170, 2); ctx.quadraticCurveTo(0, -12, 190, 8); ctx.lineTo(190, 26); ctx.quadraticCurveTo(0, 8, -170, 22); ctx.closePath(); }, '#8A5A3A', 5); ctx.fillStyle = '#6FBF63'; ctx.beginPath(); ctx.ellipse(150, -6, 26, 12, -0.4, 0, ATAU); ctx.fill(); }
  // wings (flap on wave)
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 78, -95); ctx.rotate(d * (0.15 + 0.9 * w * Math.abs(Math.sin(t * 9)))); aShape(ctx, () => ctx.ellipse(d * 14, 30, 34, 62, d * 0.25, 0, ATAU), aMix('#B8692F', '#7E5A4A', n * 0.4), 5); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(0, -100, 92, 100, 0, 0, ATAU), body);
  aShape(ctx, () => ctx.ellipse(0, -70, 60, 62, 0, 0, ATAU), belly, 0.01);
  ctx.strokeStyle = 'rgba(190,130,80,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-30 + (i % 3) * 30, -80 + ((i / 3) | 0) * 26, 9, 0.2, Math.PI - 0.2); ctx.stroke(); }
  // ear tufts
  for (const d of [-1, 1]) aShape(ctx, () => { ctx.moveTo(d * 40, -180); ctx.lineTo(d * 78, -222); ctx.lineTo(d * 74, -160); ctx.closePath(); }, body, 5);
  aEyes(ctx, 36, -132, 17, st, '#FFE07A');
  aShape(ctx, () => { ctx.moveTo(-11, -112); ctx.lineTo(11, -112); ctx.lineTo(0, -92); ctx.closePath(); }, '#FFB13D', 4);
  aCheeks(ctx, 66, -104, 13);
  if ((st.open || 0) > 0.08) aMouth(ctx, 0, -88, 12, st.open);
  for (const d of [-1, 1]) aShape(ctx, () => { ctx.ellipse(d * 26, -2, 16, 9, 0, 0, ATAU); }, '#FFB13D', 4);
  ctx.restore();
}
function bunny(ctx, x, y, s, st = {}) {
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0;
  ctx.save(); ctx.translate(x, y - hop * 70 * s); ctx.scale(s, s);
  const squash = 1 + 0.08 * Math.sin(hop * Math.PI);
  ctx.scale(1 / squash, squash);
  const fur = aMix('#FFD9C7', '#E6D2E8', n * 0.5), inner = '#FF9FB8';
  // ears
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 30, -190); ctx.rotate(d * (0.16 + 0.12 * Math.sin(t * 3 + d)) + (st.wave || 0) * d * 0.3 * Math.sin(t * 10)); aShape(ctx, () => ctx.ellipse(0, -60, 24, 70, 0, 0, ATAU), fur, 5); ctx.fillStyle = inner; ctx.beginPath(); ctx.ellipse(0, -58, 11, 52, 0, 0, ATAU); ctx.fill(); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(0, -62, 70, 66, 0, 0, ATAU), fur);   // body
  aShape(ctx, () => ctx.arc(78, -40, 20, 0, ATAU), '#FFFFFF', 4);    // tail
  aShape(ctx, () => ctx.ellipse(0, -160, 72, 62, 0, 0, ATAU), fur);  // head
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 34, -6, 28, 14, 0, 0, ATAU), fur, 5);   // feet
  aEyes(ctx, 30, -168, 14, st);
  aCheeks(ctx, 50, -140, 12);
  aShape(ctx, () => { ctx.moveTo(-9, -150); ctx.lineTo(9, -150); ctx.lineTo(0, -140); ctx.closePath(); }, '#FF7FA3', 3);
  aMouth(ctx, 0, -128, 10, st.open || 0);
  ctx.restore();
}
function firefly(ctx, x, y, s, st = {}) {
  const t = st.t || 0, g = st.glow ?? (0.6 + 0.4 * Math.sin(t * 3));
  ctx.save(); ctx.translate(x, y + 10 * Math.sin(t * 2.2) * 0 - 100 * s); ctx.scale(s, s); ctx.rotate(0.08 * Math.sin(t * 1.7));
  // glowing tail
  ctx.save(); ctx.translate(-70, 30); aGlow(ctx, 60, '255,240,120', 0.75 * g); aShape(ctx, () => ctx.ellipse(0, 0, 48, 40, 0.3, 0, ATAU), aMix('#E8E08A', '#FFF59A', g), 5); ctx.restore();
  // wings
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(-10, -40); ctx.rotate(-0.6 + d * (0.35 + 0.35 * Math.sin(t * 28 + d))); ctx.globalAlpha = 0.75; aShape(ctx, () => ctx.ellipse(0, -40, 28, 52, 0, 0, ATAU), 'rgba(220,240,255,0.8)', 4); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(-10, 10, 62, 44, 0.25, 0, ATAU), '#6B5BA8');   // body
  aShape(ctx, () => ctx.arc(50, -20, 52, 0, ATAU), '#8676C9');                 // head
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(40 + d * 16, -66); ctx.quadraticCurveTo(48 + d * 30, -110, 30 + d * 44, -118); ctx.lineWidth = 5; ctx.strokeStyle = A_INK; ctx.stroke(); aShape(ctx, () => ctx.arc(30 + d * 44, -118, 8, 0, ATAU), '#FFE36B', 3); }
  ctx.save(); ctx.translate(54, -18); aEyes(ctx, 18, -6, 11, st); aCheeks(ctx, 30, 12, 8); aMouth(ctx, 0, 20, 7, st.open || 0); ctx.restore();
  ctx.restore();
}
function bear(ctx, x, y, s, st = {}) {
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 40 * s); ctx.scale(s, s);
  const fur = aMix('#C27A45', '#8F6650', n * 0.4), light = aMix('#F2C9A0', '#D9BCA6', n * 0.3);
  aShape(ctx, () => ctx.ellipse(0, -70, 82, 76, 0, 0, ATAU), fur);   // body
  aShape(ctx, () => ctx.ellipse(0, -58, 50, 48, 0, 0, ATAU), light, 0.01);
  // arms: right one waves
  aShape(ctx, () => ctx.ellipse(-74, -80, 24, 40, 0.5, 0, ATAU), fur, 5);
  ctx.save(); ctx.translate(70, -100); ctx.rotate(-0.4 - 1.6 * w + 0.3 * w * Math.sin(t * 8)); aShape(ctx, () => ctx.ellipse(0, 28, 24, 42, 0, 0, ATAU), fur, 5); ctx.restore();
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 40, -8, 30, 18, 0, 0, ATAU), fur, 5);
  for (const d of [-1, 1]) { aShape(ctx, () => ctx.arc(d * 58, -238, 26, 0, ATAU), fur, 5); ctx.fillStyle = '#E8A27A'; ctx.beginPath(); ctx.arc(d * 58, -238, 13, 0, ATAU); ctx.fill(); }
  aShape(ctx, () => ctx.ellipse(0, -176, 78, 70, 0, 0, ATAU), fur);  // head
  aShape(ctx, () => ctx.ellipse(0, -150, 36, 28, 0, 0, ATAU), light, 4);
  aEyes(ctx, 32, -186, 12, st);
  aShape(ctx, () => ctx.ellipse(0, -162, 13, 9, 0, 0, ATAU), '#2A1A14', 3);
  aCheeks(ctx, 56, -158, 12);
  aMouth(ctx, 0, -140, 9, st.open || 0);
  ctx.restore();
}
function frog(ctx, x, y, s, st = {}) {
  const t = st.t || 0, n = st.night || 0, pouch = st.pouch || 0;
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 60 * s); ctx.scale(s, s);
  const skin = aMix('#6CCB5F', '#4F9A79', n * 0.4), belly = aMix('#D8F3A6', '#B9D9B0', n * 0.3);
  // lily pad
  if (!st.noPad) { aShape(ctx, () => ctx.ellipse(0, 4, 150, 34, 0, 0, ATAU), aMix('#3FAE5A', '#2E7A63', n * 0.5), 5); aShape(ctx, () => ctx.arc(118, -2, 14, 0, ATAU), '#FF9FC8', 3); }
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 70, -18, 46, 22, d * 0.2, 0, ATAU), skin, 5);   // legs
  aShape(ctx, () => ctx.ellipse(0, -66, 92, 64, 0, 0, ATAU), skin);
  aShape(ctx, () => ctx.ellipse(0, -48, 56, 36, 0, 0, ATAU), belly, 0.01);
  if (pouch > 0.02) aShape(ctx, () => ctx.ellipse(0, -66, 34 + 26 * pouch, 22 + 18 * pouch, 0, 0, ATAU), '#FFE9A8', 4);   // ribbit pouch
  for (const d of [-1, 1]) { aShape(ctx, () => ctx.arc(d * 46, -128, 34, 0, ATAU), skin, 5); }
  ctx.save(); ctx.translate(0, -128); aEyes(ctx, 46, 0, 15, st, '#FFFFFF'); ctx.restore();
  aCheeks(ctx, 64, -82, 13);
  if ((st.open || 0) < 0.08 && pouch < 0.02) { ctx.beginPath(); ctx.moveTo(-50, -96); ctx.quadraticCurveTo(0, -68, 50, -96); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.stroke(); }
  else if (pouch < 0.02) aMouth(ctx, 0, -92, 16, st.open);
  ctx.restore();
}
function kitten(ctx, x, y, s, st = {}) {
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - hop * 50 * s); ctx.scale(s, s);
  const fur = aMix('#B9BED0', '#9EA4C2', n * 0.5), light = aMix('#F2F2F7', '#D9DAEA', n * 0.4), stripe = 'rgba(110,118,150,0.55)';
  // tail curls up behind, swishes
  ctx.save(); ctx.translate(62, -30); ctx.rotate(0.15 * Math.sin(t * 2.4) + 0.5 * w * Math.sin(t * 9));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(70, 0, 95, -60, 70, -120); ctx.bezierCurveTo(60, -140, 40, -132, 50, -112);
  ctx.lineCap = 'round'; ctx.lineWidth = 34; ctx.strokeStyle = A_INK; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = fur; ctx.stroke(); ctx.restore();
  aShape(ctx, () => ctx.ellipse(0, -66, 66, 70, 0, 0, ATAU), fur);                 // body
  aShape(ctx, () => ctx.ellipse(0, -50, 38, 48, 0, 0, ATAU), light, 0.01);        // chest
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 30, -6, 26, 15, 0, 0, ATAU), light, 5);   // paws
  // head
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 50, -200); ctx.rotate(d * (0.25 + 0.06 * Math.sin(t * 3 + d))); aShape(ctx, () => { ctx.moveTo(-26, 26); ctx.lineTo(0, -40); ctx.lineTo(26, 26); ctx.closePath(); }, fur, 5); ctx.fillStyle = '#FFA9BF'; ctx.beginPath(); ctx.moveTo(-13, 18); ctx.lineTo(0, -20); ctx.lineTo(13, 18); ctx.closePath(); ctx.fill(); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(0, -160, 80, 66, 0, 0, ATAU), fur);
  ctx.strokeStyle = stripe; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const dx of [-20, 0, 20]) { ctx.beginPath(); ctx.moveTo(dx, -222); ctx.lineTo(dx * 0.8, -196); ctx.stroke(); }
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 78, -168); ctx.lineTo(d * 60, -164); ctx.stroke(); }
  aShape(ctx, () => ctx.ellipse(0, -132, 36, 24, 0, 0, ATAU), light, 0.01);       // muzzle
  aEyes(ctx, 32, -170, 15, st);
  aCheeks(ctx, 54, -138, 12);
  aShape(ctx, () => { ctx.moveTo(-9, -146); ctx.lineTo(9, -146); ctx.lineTo(0, -136); ctx.closePath(); }, '#FF8FAE', 3);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3;
  for (const d of [-1, 1]) for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(d * 30, -134 + k * 6); ctx.lineTo(d * 78, -140 + k * 12); ctx.stroke(); }
  aMouth(ctx, 0, -124, 9, st.open || 0);
  ctx.restore();
}
function penguin(ctx, x, y, s, st = {}) {
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - hop * 50 * s); ctx.scale(s, s); ctx.rotate(st.roll || 0);
  const coat = aMix('#3A4A7A', '#2A3566', n * 0.5), belly = aMix('#FFFFFF', '#DDE3F5', n * 0.4), orange = '#FFA53D';
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 30, -6, 30, 13, 0, 0, ATAU), orange, 5);         // feet
  for (const d of [-1, 1]) {                                                                                   // flippers
    ctx.save(); ctx.translate(d * 70, -120); ctx.rotate(d * (0.35 + 0.55 * w * (0.5 + 0.5 * Math.sin(t * 10 + d))));
    aShape(ctx, () => ctx.ellipse(d * 10, 45, 20, 55, d * 0.15, 0, ATAU), coat, 6); ctx.restore();
  }
  aShape(ctx, () => ctx.ellipse(0, -110, 80, 108, 0, 0, ATAU), coat);                                         // body
  aShape(ctx, () => ctx.ellipse(0, -88, 56, 80, 0, 0, ATAU), belly, 0.01);                                    // belly
  aShape(ctx, () => ctx.ellipse(0, -176, 52, 40, 0, 0, ATAU), belly, 0.01);                                   // face
  aEyes(ctx, 24, -184, 13, st);
  aCheeks(ctx, 40, -158, 11);
  // beak opens with the voice
  const o = st.open || 0;
  aShape(ctx, () => { ctx.moveTo(-18, -166); ctx.quadraticCurveTo(0, -176, 18, -166); ctx.lineTo(0, -148 + 2); ctx.closePath(); }, orange, 4);
  if (o > 0.05) aShape(ctx, () => { ctx.moveTo(-13, -152); ctx.lineTo(13, -152); ctx.lineTo(0, -140 + 14 * o); ctx.closePath(); }, '#F08A2A', 4);
  // little tuft
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -216); ctx.quadraticCurveTo(8, -236, -4, -244); ctx.stroke();
  ctx.restore();
}
function mouse(ctx, x, y, s, st = {}) {
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - hop * 50 * s); ctx.scale(s, s);
  const squash = 1 + 0.06 * Math.sin(hop * Math.PI); ctx.scale(1 / squash, squash);
  const fur = aMix('#A9ABBE', '#9195B8', n * 0.5), light = aMix('#ECEBF3', '#D6D7EA', n * 0.4), pink = '#FFA9C4';
  // long thin tail curling up behind, swishes gently
  ctx.save(); ctx.translate(52, -22); ctx.rotate(0.12 * Math.sin(t * 2.1) + 0.35 * w * Math.sin(t * 8));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(80, 10, 120, -40, 100, -100); ctx.bezierCurveTo(90, -130, 60, -126, 66, -104);
  ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = A_INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = aMix('#F2A7BE', '#C99AB6', n * 0.4); ctx.stroke(); ctx.restore();
  aShape(ctx, () => ctx.ellipse(0, -62, 58, 64, 0, 0, ATAU), fur);                   // body
  aShape(ctx, () => ctx.ellipse(0, -48, 34, 42, 0, 0, ATAU), light, 0.01);           // belly
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 28, -6, 24, 12, 0, 0, ATAU), pink, 5);   // feet
  // little paws held in front; the right one waves
  aShape(ctx, () => ctx.ellipse(-30, -86, 13, 18, 0.5, 0, ATAU), fur, 5);
  ctx.save(); ctx.translate(30, -92); ctx.rotate(-0.5 - 1.5 * w * (0.6 + 0.4 * Math.sin(t * 9))); aShape(ctx, () => ctx.ellipse(0, 10, 13, 19, 0, 0, ATAU), fur, 5); ctx.restore();
  // big round ears, wiggling
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 60, -206); ctx.rotate(d * (0.12 + 0.07 * Math.sin(t * 3 + d) + 0.18 * w * Math.sin(t * 11 + d)));
    aShape(ctx, () => ctx.arc(0, 0, 46, 0, ATAU), fur, 6); ctx.fillStyle = pink; ctx.beginPath(); ctx.arc(0, 2, 30, 0, ATAU); ctx.fill(); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(0, -156, 68, 58, 0, 0, ATAU), fur);                 // head
  aShape(ctx, () => ctx.ellipse(0, -128, 34, 22, 0, 0, ATAU), light, 0.01);         // muzzle
  aEyes(ctx, 30, -166, 14, st);
  aCheeks(ctx, 48, -136, 11);
  aShape(ctx, () => ctx.arc(0, -142, 9, 0, ATAU), '#FF7FA3', 3);                    // nose
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const d of [-1, 1]) for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(d * 24, -134 + k * 6); ctx.lineTo(d * 74, -142 + k * 13); ctx.stroke(); }
  aMouth(ctx, 0, -122, 9, st.open || 0);
  // two tiny front teeth when the mouth is closed
  if ((st.open || 0) < 0.08) { aShape(ctx, () => { ctx.rect(-6, -121, 12, 9); }, '#FFFFFF', 2.5); ctx.beginPath(); ctx.moveTo(0, -121); ctx.lineTo(0, -112); ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}
function duck(ctx, x, y, s, st = {}) {   // yellow duckling floating on water: y = water line; st.dx/dy swim offset, st.flip faces right
  x += st.dx || 0; y += st.dy || 0;
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  const bobY = 5 * Math.sin(t * 2.6);
  ctx.save(); ctx.translate(x, y - hop * 34 * s); ctx.scale(s, s); ctx.rotate((st.roll || 0) + 0.04 * Math.sin(t * 2.6 + 1));
  if (st.flip) ctx.scale(-1, 1);
  const fluff = aMix('#FFD84D', '#E8C45A', n * 0.45), shade = aMix('#F5B82E', '#C9A04A', n * 0.45), bill = '#FF9A2E', billIn = '#E9761C';
  ctx.translate(0, bobY);
  // little tail feathers sticking up at the back (right side)
  aShape(ctx, () => { ctx.moveTo(78, -58); ctx.quadraticCurveTo(122, -96, 118, -112); ctx.quadraticCurveTo(100, -92, 88, -96); ctx.quadraticCurveTo(100, -78, 70, -40); ctx.closePath(); }, fluff, 5);
  // body: a plump teardrop sitting in the water
  aShape(ctx, () => { ctx.moveTo(-86, -34); ctx.bezierCurveTo(-92, -100, 20, -112, 84, -70); ctx.bezierCurveTo(108, -52, 100, 4, 60, 10); ctx.lineTo(-60, 10); ctx.bezierCurveTo(-90, 6, -94, -10, -86, -34); ctx.closePath(); }, fluff);
  // wing: flaps up on wave
  ctx.save(); ctx.translate(18, -62); ctx.rotate(-0.15 - 0.9 * w * (0.5 + 0.5 * Math.sin(t * 11)));
  aShape(ctx, () => { ctx.moveTo(-34, 0); ctx.bezierCurveTo(-30, -26, 30, -30, 48, 0); ctx.bezierCurveTo(30, 20, -20, 22, -34, 0); ctx.closePath(); }, shade, 5);
  ctx.strokeStyle = 'rgba(46,51,96,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const k of [0, 14]) { ctx.beginPath(); ctx.moveTo(8 + k, -6); ctx.quadraticCurveTo(18 + k, 2, 26 + k, 10); ctx.stroke(); }
  ctx.restore();
  // head (front-left)
  aShape(ctx, () => ctx.arc(-44, -150, 62, 0, ATAU), fluff);
  // fluffy tuft on top
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [dx, h] of [[-54, 30], [-42, 38], [-30, 28]]) { ctx.beginPath(); ctx.moveTo(-44 + (dx + 44) * 0.6, -208); ctx.quadraticCurveTo(dx - 4, -208 - h * 0.7, dx + 6, -208 - h); ctx.stroke(); }
  ctx.save(); ctx.translate(-36, -152); aEyes(ctx, 24, -12, 13, st); aCheeks(ctx, 40, 16, 10); ctx.restore();
  // bill: upper half + lower half that drops open with the voice
  const o = st.open || 0;
  aShape(ctx, () => { ctx.moveTo(-84, -128); ctx.quadraticCurveTo(-130, -132, -138, -116); ctx.quadraticCurveTo(-120, -106, -80, -112); ctx.closePath(); }, bill, 4);
  ctx.save(); ctx.translate(-82, -114); ctx.rotate(-0.55 * o);
  if (o > 0.05) aShape(ctx, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, 2, -50, -2); ctx.quadraticCurveTo(-40, 14, 0, 12); ctx.closePath(); }, '#7A1F3D', 3);
  aShape(ctx, () => { ctx.moveTo(-2, 2); ctx.quadraticCurveTo(-36, 4, -52, -1); ctx.quadraticCurveTo(-40, 14, -2, 12); ctx.closePath(); }, billIn, 4);
  ctx.restore();
  ctx.restore();
  // water ripple ring around the duck (drawn flat at the water line, outside the bob)
  if (!st.noRipple) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const rp = (t * 0.5) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - rp)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 8, 110 + 70 * rp, 16 + 10 * rp, 0, 0, ATAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, 8, 100, 13, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.restore();
  }
}
function fox(ctx, x, y, s, st = {}) {   // orange fox cub sitting, big fluffy white-tipped tail that swishes with st.wave
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - hop * 50 * s); ctx.scale(s, s);
  const fur = aMix('#F28A3C', '#C9704A', n * 0.45), light = aMix('#FFF4E6', '#E6DCEB', n * 0.4), dark = aMix('#5A3A46', '#3E3254', n * 0.4);
  // big fluffy tail behind, curling up on the right; swishes side to side
  ctx.save(); ctx.translate(48, -26); ctx.rotate(0.1 * Math.sin(t * 2.2) + 0.42 * w * Math.sin(t * 7));
  const tail = () => { ctx.moveTo(0, 6); ctx.bezierCurveTo(70, 30, 140, -10, 130, -100); ctx.bezierCurveTo(124, -150, 80, -170, 64, -140); ctx.bezierCurveTo(90, -110, 80, -50, 10, -36); ctx.closePath(); };
  aShape(ctx, tail, fur, 6);
  ctx.save(); ctx.beginPath(); tail(); ctx.clip(); ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(96, -148, 48, 38, -0.5, 0, ATAU); ctx.fill(); ctx.restore();
  ctx.beginPath(); tail(); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
  aShape(ctx, () => ctx.ellipse(0, -64, 60, 66, 0, 0, ATAU), fur);                    // body
  aShape(ctx, () => { ctx.moveTo(-34, -110); ctx.quadraticCurveTo(0, -60, 34, -110); ctx.quadraticCurveTo(30, -20, 0, -14); ctx.quadraticCurveTo(-30, -20, -34, -110); }, light, 0.01);   // white chest
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 28, -6, 24, 13, 0, 0, ATAU), dark, 5);   // dark paws
  // pointy ears with dark tips
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 50, -222); ctx.rotate(d * (0.32 + 0.05 * Math.sin(t * 3 + d) + 0.12 * w * Math.sin(t * 10 + d)));
    aShape(ctx, () => { ctx.moveTo(-28, 30); ctx.lineTo(0, -46); ctx.lineTo(28, 30); ctx.closePath(); }, fur, 5);
    ctx.fillStyle = '#FFD9C2'; ctx.beginPath(); ctx.moveTo(-14, 22); ctx.lineTo(0, -22); ctx.lineTo(14, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-7, -26); ctx.lineTo(0, -46); ctx.lineTo(7, -26); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // head: wide at the cheeks, pointing down to a little snout
  aShape(ctx, () => { ctx.moveTo(-84, -170); ctx.quadraticCurveTo(-80, -222, 0, -224); ctx.quadraticCurveTo(80, -222, 84, -170); ctx.quadraticCurveTo(70, -130, 0, -112); ctx.quadraticCurveTo(-70, -130, -84, -170); }, fur);
  aShape(ctx, () => { ctx.moveTo(-82, -166); ctx.quadraticCurveTo(-40, -150, -14, -160); ctx.quadraticCurveTo(0, -150, 14, -160); ctx.quadraticCurveTo(40, -150, 82, -166); ctx.quadraticCurveTo(68, -130, 0, -113); ctx.quadraticCurveTo(-68, -130, -82, -166); }, light, 0.01);   // white cheeks + muzzle
  aEyes(ctx, 32, -176, 14, st);
  aCheeks(ctx, 52, -146, 11);
  aShape(ctx, () => ctx.ellipse(0, -138, 11, 8, 0, 0, ATAU), A_INK, 2);              // nose
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-3, -141, 3, 0, ATAU); ctx.fill();
  aMouth(ctx, 0, -124, 8, st.open || 0);
  ctx.restore();
}
function hedgehog(ctx, x, y, s, st = {}) {   // round brown hedgehog seen from the front: spiky crown and back, cream face with a little pointed snout
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - hop * 40 * s); ctx.scale(s, s);
  const spine = aMix('#8A5A3C', '#6E5468', n * 0.45), spineD = aMix('#5E3B27', '#4A3A52', n * 0.45);
  const face = aMix('#F3D9B8', '#D9C8D8', n * 0.4), dark = aMix('#4A3328', '#362C40', n * 0.4);
  const bristle = 1 + 0.05 * Math.sin(t * 2.4) + 0.14 * w * Math.max(0, Math.sin(t * 9));
  // spiky ball behind everything (body + spines), spines bristle a little
  const spiky = () => {
    const N = 34, cx = 0, cy = -118, R = 112;
    for (let i = 0; i <= N; i++) {
      const a = Math.PI * (0.80 + 1.40 * i / N), r = (i % 2 ? R : R * 1.24 * bristle);
      const px = cx + Math.cos(a) * r * 1.08, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.quadraticCurveTo(100, -10, 50, -6); ctx.lineTo(-50, -6); ctx.quadraticCurveTo(-100, -10, cx + Math.cos(Math.PI * 0.8) * R * 1.24 * bristle * 1.08, cy + Math.sin(Math.PI * 0.8) * R * 1.24 * bristle); ctx.closePath();
  };
  aShape(ctx, spiky, spine, 6);
  ctx.save(); ctx.beginPath(); spiky(); ctx.clip();
  ctx.strokeStyle = spineD; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 17; i++) { const a = Math.PI * (0.86 + 1.28 * i / 16); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 70, -118 + Math.sin(a) * 66); ctx.lineTo(Math.cos(a) * 128, -118 + Math.sin(a) * 120); ctx.stroke(); }
  ctx.restore();
  // cream tummy
  aShape(ctx, () => ctx.ellipse(0, -52, 58, 50, 0, 0, ATAU), face);
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 30, -6, 21, 11, 0, 0, ATAU), dark, 5);   // little feet
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 50, -62, 12, 16, d * 0.4, 0, ATAU), dark, 4);   // little paws on the tummy
  // round ears peeking out of the spines
  for (const d of [-1, 1]) { aShape(ctx, () => ctx.ellipse(d * 58, -190, 17, 16, 0, 0, ATAU), face, 5); ctx.fillStyle = '#F2B8B0'; ctx.beginPath(); ctx.ellipse(d * 58, -190, 8, 8, 0, 0, ATAU); ctx.fill(); }
  // face: wide at the cheeks, narrowing to a little snout
  aShape(ctx, () => { ctx.moveTo(-74, -160); ctx.quadraticCurveTo(-60, -200, 0, -198); ctx.quadraticCurveTo(60, -200, 74, -160); ctx.quadraticCurveTo(76, -128, 30, -112); ctx.quadraticCurveTo(10, -104, 0, -92); ctx.quadraticCurveTo(-10, -104, -30, -112); ctx.quadraticCurveTo(-76, -128, -74, -160); }, face);
  aEyes(ctx, 30, -158, 12, st);
  aCheeks(ctx, 46, -132, 10);
  aShape(ctx, () => ctx.ellipse(0, -118, 12, 9, 0, 0, ATAU), A_INK, 2);              // nose on the snout
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4, -121, 3, 0, ATAU); ctx.fill();
  aMouth(ctx, 0, -98, 6, st.open || 0);
  ctx.restore();
}
function bee(ctx, x, y, s, st = {}) {   // round fuzzy bumblebee hovering: striped body, fluttering wings, antennae, front-facing face
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  const bob = 14 * Math.sin(t * 2.2);
  ctx.save(); ctx.translate(x, y - 40 - bob - hop * 40 * s); ctx.scale(s, s);
  const yel = aMix('#FFCF3F', '#D9B85C', n * 0.45), blk = aMix('#3A2E3A', '#2E2840', n * 0.4), face = aMix('#FFE08A', '#E3CF9A', n * 0.4);
  // soft shadow on the ground
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#2E2A4F'; ctx.beginPath(); ctx.ellipse(0, 40 + bob, 70 - bob * 0.8, 12, 0, 0, ATAU); ctx.fill(); ctx.restore();
  // wings behind, fluttering fast
  const fl = Math.sin(t * 38) * (0.25 + 0.35 * w);
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 50, -150); ctx.rotate(d * (0.5 + fl));
    ctx.globalAlpha = 0.85; aShape(ctx, () => ctx.ellipse(d * 40, -30, 52, 34, d * 0.5, 0, ATAU), 'rgba(225,245,255,0.9)', 5);
    ctx.restore();
  }
  // round body with stripes
  const body = () => ctx.ellipse(0, -80, 92, 84, 0, 0, ATAU);
  aShape(ctx, body, yel);
  ctx.save(); ctx.beginPath(); body(); ctx.clip(); ctx.fillStyle = blk;
  for (const yy of [-58, -10]) { ctx.beginPath(); ctx.ellipse(0, yy, 110, 15, 0, 0, ATAU); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); body(); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.stroke();
  // little stinger-free round bottom + feet
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 34, 2, 16, 9, 0, 0, ATAU), blk, 4);
  // head on top
  aShape(ctx, () => ctx.ellipse(0, -186, 74, 64, 0, 0, ATAU), face);
  // antennae
  for (const d of [-1, 1]) {
    const sw = 0.12 * Math.sin(t * 3 + d) + 0.2 * w * Math.sin(t * 12 + d);
    ctx.save(); ctx.translate(d * 26, -244); ctx.rotate(d * (0.35 + sw));
    ctx.strokeStyle = A_INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(d * 8, -30, d * 4, -52); ctx.stroke();
    aShape(ctx, () => ctx.arc(d * 4, -56, 11, 0, ATAU), blk, 4); ctx.restore();
  }
  aEyes(ctx, 28, -192, 13, st);
  aCheeks(ctx, 46, -164, 11);
  aMouth(ctx, 0, -158, 8, st.open || 0);
  ctx.restore();
}
function lamb(ctx, x, y, s, st = {}) {   // fluffy white lamb standing, seen from the front: cloud-puff fleece, cream face, floppy ears, fleece tuft
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0;
  ctx.save(); ctx.translate(x, y - hop * 44 * s); ctx.scale(s, s);
  const squash = 1 + 0.05 * Math.sin(hop * Math.PI); ctx.scale(1 / squash, squash);
  const wool = aMix('#FFFFFF', '#DCDDF0', n * 0.55), woolS = aMix('#E9ECF7', '#C3C6E2', n * 0.5);
  const face = aMix('#FBE6D6', '#E2D3E0', n * 0.4), leg = aMix('#5B5068', '#43395A', n * 0.4), pink = '#FFA9C4';
  const puffs = (list, fill, lw) => {   // outlined union of round puffs: ink pass, then fill pass
    ctx.fillStyle = A_INK; for (const [px, py, r] of list) { ctx.beginPath(); ctx.arc(px, py, r + lw / 2, 0, ATAU); ctx.fill(); }
    ctx.fillStyle = fill; for (const [px, py, r] of list) { ctx.beginPath(); ctx.arc(px, py, r - lw / 2, 0, ATAU); ctx.fill(); }
  };
  // four little legs with dark hooves (back pair peeks out between the front pair)
  for (const [dx, h, sh] of [[-14, 46, 0.85], [14, 46, 0.85], [-40, 52, 1], [40, 52, 1]]) {
    aShape(ctx, () => { ctx.roundRect(dx - 11, -h, 22, h - 4, 9); }, aMix('#FBE6D6', '#D8CADA', n * 0.4), 5);
    aShape(ctx, () => ctx.ellipse(dx, -6, 14, 9, 0, 0, ATAU), leg, 4);
  }
  // fleece body: a soft cloud of puffs that breathes a little
  const br = 1 + 0.02 * Math.sin(t * 2.2);
  const body = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * ATAU; body.push([Math.cos(a) * 80 * br, -116 + Math.sin(a) * 44, 32 + 6 * ((i * 7) % 3) / 2]); }
  body.push([0, -116, 66]);
  puffs(body, wool, 12);
  ctx.fillStyle = woolS; for (const [px, py] of [[-50, -92], [30, -84], [62, -118], [-70, -126], [0, -80]]) { ctx.beginPath(); ctx.arc(px, py, 10, 0.2, Math.PI - 0.2); ctx.lineWidth = 4; ctx.strokeStyle = woolS; ctx.stroke(); }
  // floppy ears that flap on wave
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 50, -192); ctx.rotate(-d * (1.05 + 0.08 * Math.sin(t * 2.6 + d) + 0.35 * w * Math.sin(t * 10 + d)));
    aShape(ctx, () => ctx.ellipse(0, 30, 17, 36, 0, 0, ATAU), face, 5);
    ctx.fillStyle = pink; ctx.beginPath(); ctx.ellipse(0, 34, 8, 22, 0, 0, ATAU); ctx.fill(); ctx.restore();
  }
  // head
  aShape(ctx, () => ctx.ellipse(0, -166, 62, 56, 0, 0, ATAU), face);
  // fleece tuft on top of the head, bouncing
  const tb = 3 * Math.sin(t * 3) + 8 * w * Math.max(0, Math.sin(t * 9)) + 10 * hop;
  puffs([[-30, -214 - tb * 0.6, 22], [0, -226 - tb, 26], [30, -214 - tb * 0.6, 22], [-14, -204, 18], [16, -204, 18]], wool, 10);
  aEyes(ctx, 26, -170, 13, st);
  aCheeks(ctx, 42, -146, 11);
  // little pink nose + mouth
  aShape(ctx, () => { ctx.moveTo(-10, -150); ctx.quadraticCurveTo(0, -156, 10, -150); ctx.quadraticCurveTo(4, -140, 0, -139); ctx.quadraticCurveTo(-4, -140, -10, -150); }, '#FF8FAE', 3);
  aMouth(ctx, 0, -124, 7, st.open || 0);
  ctx.restore();
}
function snail(ctx, x, y, s, st = {}) {   // little green-and-cream snail facing left: long soft foot, swirly pink shell, head on a stretchy neck, eye-stalk feelers
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, str = st.stretch || 0, sleep = st.sleep || 0;
  ctx.save(); ctx.translate(x, y - hop * 22 * s); ctx.scale(s, s);
  const skin = aMix('#A3DB7C', '#6FA08F', n * 0.45), skinD = aMix('#7FC266', '#5A8A80', n * 0.45), cream = aMix('#FFF5D2', '#E2DCE8', n * 0.4);
  const shell = aMix('#FF9EC6', '#C890BC', n * 0.45), shellD = aMix('#E2649C', '#9C679C', n * 0.45), shellL = aMix('#FFD3E6', '#E3C2E0', n * 0.45);
  const neckH = 128 + 42 * str + 5 * Math.sin(t * 2.2) - 26 * sleep;
  const hx = -82 - 10 * str, hy = -neckH - 26;
  // foot: a long low body, tail tapering off to the right
  const foot = () => { ctx.moveTo(186, -4); ctx.quadraticCurveTo(120, 4, 0, 2); ctx.lineTo(-110, 2); ctx.quadraticCurveTo(-144, 0, -140, -26); ctx.quadraticCurveTo(-134, -50, -100, -50); ctx.lineTo(60, -50); ctx.quadraticCurveTo(150, -42, 186, -4); ctx.closePath(); };
  // neck rising at the front (drawn first; the foot covers its base and the seam is painted over)
  aShape(ctx, () => ctx.roundRect(hx - 36, hy + 8, 80, -hy - 30, 38), skin, 6);
  aShape(ctx, foot, skin);
  ctx.save(); ctx.beginPath(); foot(); ctx.clip(); ctx.fillStyle = cream; ctx.beginPath(); ctx.ellipse(10, 2, 170, 13, 0, 0, ATAU); ctx.fill(); ctx.restore();
  ctx.beginPath(); foot(); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = skin; ctx.fillRect(hx - 33, -62, 74, 22);
  // the swirly shell on the back, wobbling a little
  const sx = 48, sy = -118, R = 90, wob = 0.05 * Math.sin(t * 2) + 0.12 * w * Math.sin(t * 9);
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(wob);
  aShape(ctx, () => ctx.arc(0, 0, R, 0, ATAU), shell, 6);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 3, 0, ATAU); ctx.clip();
  ctx.fillStyle = shellL; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(-30, -42, 38, 22, -0.6, 0, ATAU); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.beginPath();
  for (let i = 0; i <= 80; i++) { const th = i / 80 * Math.PI * 3.3, r = R * 0.86 * (1 - th / (Math.PI * 3.6)); const px = Math.cos(th + 2.6) * r, py = Math.sin(th + 2.6) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.lineWidth = 9; ctx.strokeStyle = shellD; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = A_INK; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
  // head
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.1 * str + 0.12 * sleep);
  // feelers with eye-dots on top, wiggling
  for (const d of [-1, 1]) {
    const sw = 0.1 * Math.sin(t * 2.6 + d) + 0.28 * w * Math.sin(t * 11 + d), len = 62 * (1 - 0.45 * sleep);
    ctx.save(); ctx.translate(d * 22, -40); ctx.rotate(d * (0.32 + sw));
    ctx.strokeStyle = A_INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(d * 6, -len * 0.5, 0, -len); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 7; ctx.stroke();
    aShape(ctx, () => ctx.arc(0, -len - 4, 11, 0, ATAU), skinD, 4);
    ctx.restore();
  }
  aShape(ctx, () => ctx.ellipse(0, 0, 60, 52, 0, 0, ATAU), skin);
  aShape(ctx, () => ctx.ellipse(-4, 22, 34, 20, 0, 0, ATAU), cream, 0.01);
  aEyes(ctx, 24, -8, 13, st);
  aCheeks(ctx, 40, 16, 10);
  aMouth(ctx, -4, 30, 8, st.open || 0);
  ctx.restore();
  ctx.restore();
}
function koala(ctx, x, y, s, st = {}) {   // grey koala cub sitting at the foot of a eucalyptus trunk, right arm hugging it; big fluffy ears, big dark nose
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, sleep = st.sleep || 0;
  ctx.save(); ctx.translate(x, y - hop * 36 * s); ctx.scale(s, s);
  const fur = aMix('#A7ADBE', '#8C90B4', n * 0.5), furD = aMix('#8A90A6', '#6F7399', n * 0.5), light = aMix('#F4F1EC', '#D8D6E8', n * 0.4);
  const bark = aMix('#C9B79A', '#7E7A9A', n * 0.5), barkD = aMix('#A8957A', '#625E82', n * 0.5), leaf = aMix('#7FBFA0', '#3E6A78', n * 0.55), leafD = aMix('#5E9E84', '#2F5466', n * 0.55);
  // eucalyptus trunk on the right (it does not hop with the koala)
  ctx.save(); ctx.translate(0, hop * 36);
  if (!st.noTree) {
    const sway = 0.02 * Math.sin(t * 1.3);
    aShape(ctx, () => { ctx.moveTo(78, 40); ctx.bezierCurveTo(70, -120, 96, -260, 84, -400); ctx.lineTo(132, -400); ctx.bezierCurveTo(142, -260, 124, -120, 140, 40); ctx.closePath(); }, bark, 6);
    ctx.strokeStyle = barkD; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const [yy, dx] of [[-40, 0], [-150, 6], [-250, -4], [-340, 4]]) { ctx.beginPath(); ctx.moveTo(96 + dx, yy); ctx.quadraticCurveTo(108 + dx, yy - 18, 102 + dx, yy - 36); ctx.stroke(); }
    // a side branch with long eucalyptus leaves, swaying
    ctx.save(); ctx.translate(110, -330); ctx.rotate(sway);
    aShape(ctx, () => { ctx.moveTo(0, -6); ctx.quadraticCurveTo(70, -40, 130, -30); ctx.lineTo(128, -18); ctx.quadraticCurveTo(70, -26, 0, 10); ctx.closePath(); }, bark, 5);
    for (const [lx, ly, a, L] of [[40, -24, 0.9, 52], [70, -34, -0.6, 56], [96, -30, 1.1, 50], [124, -26, -0.3, 58], [130, -22, 0.6, 50], [20, -8, 1.6, 46]]) {
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + 0.06 * Math.sin(t * 2 + lx)); aShape(ctx, () => ctx.ellipse(0, L * 0.5, 12, L * 0.55, 0, 0, ATAU), leaf, 4);
      ctx.strokeStyle = leafD; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, L * 0.9); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
    // a few leaves at the top of the trunk
    for (const [lx, ly, a] of [[86, -392, -0.5], [110, -404, 0.1], [130, -394, 0.6]]) { ctx.save(); ctx.translate(lx, ly); ctx.rotate(Math.PI + a + 0.05 * Math.sin(t * 1.8 + lx)); aShape(ctx, () => ctx.ellipse(0, 26, 11, 30, 0, 0, ATAU), leaf, 4); ctx.restore(); }
  }
  ctx.restore();
  // back feet
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 32, -8, 28, 15, 0, 0, ATAU), furD, 5);
  // body
  aShape(ctx, () => ctx.ellipse(-6, -72, 72, 74, 0, 0, ATAU), fur);
  aShape(ctx, () => ctx.ellipse(-8, -58, 42, 50, 0, 0, ATAU), light, 0.01);
  // left arm: rests on the tummy, lifts to wave
  ctx.save(); ctx.translate(-56, -112); ctx.rotate(-0.55 + w * (2.9 + 0.3 * Math.sin(t * 8)) * (1 - sleep));
  aShape(ctx, () => ctx.ellipse(0, 34, 22, 40, 0, 0, ATAU), fur, 5); aShape(ctx, () => ctx.ellipse(0, 66, 16, 12, 0, 0, ATAU), furD, 4); ctx.restore();
  // right arm wraps round the trunk (in front of it), paw with little claws
  ctx.save(); ctx.translate(46, -120); ctx.rotate(-1.15 - 0.05 * Math.sin(t * 2) + 0.1 * sleep);
  aShape(ctx, () => ctx.ellipse(0, 40, 23, 50, 0, 0, ATAU), fur, 5);
  aShape(ctx, () => ctx.ellipse(0, 86, 18, 14, 0, 0, ATAU), furD, 4);
  ctx.restore();
  // head (tilts and leans on the trunk when sleepy)
  ctx.save(); ctx.translate(-4, -150); ctx.rotate(0.03 * Math.sin(t * 1.6) + 0.2 * sleep); ctx.translate(0, -28);
  for (const d of [-1, 1]) {   // big fluffy round ears
    ctx.save(); ctx.translate(d * 80, -46); ctx.rotate(d * (0.08 * Math.sin(t * 2.4 + d) + 0.2 * w * Math.sin(t * 9 + d)));
    aShape(ctx, () => ctx.arc(0, 0, 46, 0, ATAU), fur, 6);
    ctx.fillStyle = light; for (const [fx, fy, fr] of [[d * -4, 4, 26], [d * 10, -10, 16], [d * 12, 14, 16], [d * -10, 20, 14]]) { ctx.beginPath(); ctx.arc(fx, fy, fr, 0, ATAU); ctx.fill(); }
    ctx.restore();
  }
  aShape(ctx, () => ctx.ellipse(0, 0, 86, 70, 0, 0, ATAU), fur);
  aShape(ctx, () => ctx.ellipse(0, 26, 46, 30, 0, 0, ATAU), light, 0.01);   // pale muzzle
  const sl = Math.max(sleep > 0.5 ? 1 : 0, st.blink || 0);
  aEyes(ctx, 40, -10, 12, { ...st, blink: sl });
  aCheeks(ctx, 58, 22, 12);
  aShape(ctx, () => ctx.ellipse(0, 6, 20, 25, 0, 0, ATAU), aMix('#3B3550', '#2C2742', n * 0.4), 4);   // the big nose
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-7, -4, 5, 8, -0.3, 0, ATAU); ctx.fill();
  aMouth(ctx, 0, 48, 8, st.open || 0);
  ctx.restore();
  ctx.restore();
}
// a cartoon snowflake: six arms with little side branches; hi = per-arm highlight 0..1 (gold), ink = outline
function pbArmPath(ctx, a, r) {
  const c = Math.cos(a), s = Math.sin(a);
  ctx.moveTo(0, 0); ctx.lineTo(c * r, s * r);
  for (const [d, b] of [[0.45, 0.3], [0.72, 0.22]]) { const px = c * r * d, py = s * r * d; for (const e of [-0.75, 0.75]) { ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + e) * r * b, py + Math.sin(a + e) * r * b); } }
}
function pbFlake(ctx, x, y, r, rot = 0, fill = '#FFFFFF', hi = null, ink = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const w = Math.max(1.5, r * 0.13);
  if (ink) { ctx.beginPath(); for (let k = 0; k < 6; k++) pbArmPath(ctx, k * Math.PI / 3 - Math.PI / 2, r); ctx.strokeStyle = A_INK; ctx.lineWidth = w + Math.max(2.5, r * 0.07); ctx.stroke(); }
  for (let k = 0; k < 6; k++) {
    const h = hi ? hi[k] || 0 : 0;
    ctx.beginPath(); pbArmPath(ctx, k * Math.PI / 3 - Math.PI / 2, r); ctx.strokeStyle = h > 0.01 ? aMix(fill.length === 7 ? fill : '#FFFFFF', '#FFD84A', h) : fill; ctx.lineWidth = w; ctx.stroke();
  }
  ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; k ? ctx.lineTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16) : ctx.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); } ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); if (ink) { ctx.lineWidth = Math.max(2, r * 0.05); ctx.strokeStyle = A_INK; ctx.stroke(); }
  ctx.restore();
}
function polarbear(ctx, x, y, s, st = {}) {   // fluffy white polar bear cub sitting, seen from the front: round ears, black nose, pink scarf; st.catchK tilts the head up, st.flake = snowflake on the nose
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, sleep = st.sleep || 0, ck = st.catchK || 0;
  ctx.save(); ctx.translate(x, y - hop * 40 * s); ctx.scale(s, s);
  const squash = 1 + 0.05 * Math.sin(hop * Math.PI); ctx.scale(1 / squash, squash);
  const fur = aMix('#FFFFFF', '#DCDFF3', n * 0.55), furS = aMix('#E3ECF8', '#B9BEE0', n * 0.5), muzzle = aMix('#FFF6E6', '#E6DFEA', n * 0.4);
  const pad = aMix('#4A4560', '#3A3554', n * 0.3), earIn = aMix('#F4C3D3', '#C9A9C9', n * 0.45), scarf = aMix('#FF7FA3', '#C46A9E', n * 0.45), scarfD = aMix('#E85C86', '#A3568A', n * 0.45);
  // back feet, soles to the viewer with little dark paw pads
  for (const d of [-1, 1]) {
    aShape(ctx, () => ctx.ellipse(d * 44, -20, 34, 24, d * 0.15, 0, ATAU), fur, 5);
    ctx.fillStyle = pad; ctx.beginPath(); ctx.ellipse(d * 44, -16, 14, 10, 0, 0, ATAU); ctx.fill();
    for (const j of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(d * 44 + j * 13, -33 + Math.abs(j) * 3, 5, 0, ATAU); ctx.fill(); }
  }
  // round body with a soft blue shade at the bottom
  const br = 1 + 0.015 * Math.sin(t * 2.2);
  aShape(ctx, () => ctx.ellipse(0, -84, 82 * br, 80, 0, 0, ATAU), fur);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -84, 79 * br, 77, 0, 0, ATAU); ctx.clip(); ctx.fillStyle = furS; ctx.beginPath(); ctx.ellipse(0, -10, 90, 34, 0, 0, ATAU); ctx.fill();
  ctx.fillStyle = muzzle; ctx.beginPath(); ctx.ellipse(0, -70, 44, 46, 0, 0, ATAU); ctx.fill(); ctx.restore();
  // fur tufts on the tummy
  ctx.strokeStyle = furS; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const [px, py] of [[-56, -110], [58, -104], [-62, -62], [62, -58]]) { ctx.beginPath(); ctx.arc(px, py, 9, 0.3, Math.PI - 0.3); ctx.stroke(); }
  // left arm rests on the tummy; right arm waves (or reaches up to catch)
  ctx.save(); ctx.translate(-66, -118); ctx.rotate(0.42 - 0.25 * ck); aShape(ctx, () => ctx.ellipse(0, 34, 24, 42, 0, 0, ATAU), fur, 5); ctx.fillStyle = pad; ctx.beginPath(); ctx.ellipse(0, 66, 10, 7, 0, 0, ATAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(66, -118); ctx.rotate(-0.42 - Math.max(1.7 * w + 0.3 * w * Math.sin(t * 8), 1.2 * ck) * (1 - sleep)); aShape(ctx, () => ctx.ellipse(0, 34, 24, 42, 0, 0, ATAU), fur, 5); ctx.fillStyle = pad; ctx.beginPath(); ctx.ellipse(0, 66, 10, 7, 0, 0, ATAU); ctx.fill(); ctx.restore();
  // head: tilts up to look at a snowflake (ck), droops when sleepy
  ctx.save(); ctx.translate(0, -146); ctx.rotate(0.03 * Math.sin(t * 1.5) - 0.12 * ck + 0.16 * sleep); ctx.translate(0, -38 - 8 * ck);
  // round ears
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 60, -50); ctx.rotate(d * (0.06 * Math.sin(t * 2.4 + d) + 0.18 * w * Math.sin(t * 9 + d))); aShape(ctx, () => ctx.arc(0, 0, 25, 0, ATAU), fur, 5); ctx.fillStyle = earIn; ctx.beginPath(); ctx.arc(0, 2, 13, 0, ATAU); ctx.fill(); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(0, 0, 80, 68, 0, 0, ATAU), fur);
  // a fluffy tuft on top
  ctx.fillStyle = fur; ctx.strokeStyle = A_INK; ctx.lineWidth = 5;
  for (const [px, py, r] of [[-14, -66, 12], [2, -72, 14], [18, -65, 11]]) { ctx.beginPath(); ctx.arc(px, py - 2 * Math.sin(t * 3), r, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.stroke(); }
  aShape(ctx, () => ctx.ellipse(0, 28, 40, 30, 0, 0, ATAU), muzzle, 0.01);
  const sl = Math.max(sleep > 0.5 ? 1 : 0, st.blink || 0);
  aEyes(ctx, 34, -10, 12, { ...st, blink: sl, look: (st.look || 0) * (1 - ck) });
  aCheeks(ctx, 54, 18, 12);
  aShape(ctx, () => { ctx.moveTo(-17, 8); ctx.quadraticCurveTo(0, 2, 17, 8); ctx.quadraticCurveTo(14, 24, 0, 28); ctx.quadraticCurveTo(-14, 24, -17, 8); }, aMix('#2A2438', '#221E33', n * 0.4), 4);   // black nose
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-6, 11, 5, 3, -0.2, 0, ATAU); ctx.fill();
  aMouth(ctx, 0, 46, 8, st.open || 0);
  // pink scarf round the neck, its end flutters
  aShape(ctx, () => ctx.roundRect(-72, 62, 144, 28, 14), scarf, 5);
  ctx.strokeStyle = scarfD; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const sx of [-42, -12, 18, 48]) { ctx.beginPath(); ctx.moveTo(sx, 67); ctx.lineTo(sx - 6, 85); ctx.stroke(); }
  ctx.save(); ctx.translate(42, 84); ctx.rotate(0.18 + 0.06 * Math.sin(t * 2.3) + 0.15 * w * Math.sin(t * 9)); aShape(ctx, () => ctx.roundRect(-14, -4, 28, 56, 10), scarf, 5); ctx.strokeStyle = scarfD; ctx.lineWidth = 5; for (const yy of [14, 32]) { ctx.beginPath(); ctx.moveTo(-11, yy); ctx.lineTo(11, yy); ctx.stroke(); } ctx.restore();
  // a snowflake resting on the nose
  if ((st.flake || 0) > 0.01) { ctx.save(); ctx.globalAlpha = st.flake; pbFlake(ctx, 4, 2, 15, t * 0.4, '#FFFFFF'); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}
function dolphin(ctx, x, y, s, st = {}) {   // smiling light-blue dolphin rising out of small waves, facing left: y = water line; st.jump lifts it right out, st.spout = water spout from the blowhole
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, jump = st.jump || 0, sleep = st.sleep || 0;
  const skin = aMix('#7CC8F2', '#6A8FD0', n * 0.5), skinD = aMix('#56A9DE', '#4E6FB4', n * 0.5), belly = aMix('#EAF8FF', '#CBD5F0', n * 0.45);
  const lift = hop * 40 + jump * 56, sway = 0.05 * Math.sin(t * 2.1) - 0.18 * jump * Math.sin(Math.PI * Math.min(1, jump)) + 0.06 * sleep;
  const water = aMix('#3FA9DD', '#22357A', n * 0.75), waterL = aMix('#8FD6F5', '#4A5FA8', n * 0.7);
  // a darker ring of water behind it
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.restore();
  ctx.save(); ctx.translate(x, y - lift * s); ctx.scale(s, s); ctx.rotate(sway);
  // back flipper (behind the body)
  ctx.save(); ctx.translate(46, -84); ctx.rotate(0.5 + 0.12 * Math.sin(t * 3)); aShape(ctx, () => ctx.ellipse(18, 22, 18, 40, -0.6, 0, ATAU), skinD, 5); ctx.restore();
  // dorsal fin on the back
  aShape(ctx, () => { ctx.moveTo(60, -150); ctx.quadraticCurveTo(104, -168, 130, -150); ctx.quadraticCurveTo(100, -132, 92, -96); ctx.lineTo(70, -100); ctx.closePath(); }, skinD, 5);
  // the long smiley snout (drawn before the head so the head covers its base)
  aShape(ctx, () => { ctx.moveTo(-50, -176); ctx.quadraticCurveTo(-96, -172, -118, -152); ctx.quadraticCurveTo(-120, -136, -100, -134); ctx.quadraticCurveTo(-72, -130, -46, -126); ctx.closePath(); }, skin, 5);
  // body: a plump bean leaning back, head round at the top
  const body = () => { ctx.moveTo(-64, 40); ctx.bezierCurveTo(-82, -50, -84, -150, -36, -202); ctx.bezierCurveTo(-4, -236, 62, -230, 78, -180); ctx.bezierCurveTo(96, -120, 88, -40, 70, 40); ctx.closePath(); };
  aShape(ctx, body, skin);
  ctx.save(); ctx.beginPath(); body(); ctx.clip();
  ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(-44, -56, 40, 92, 0.1, 0, ATAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(10, -200, 30, 12, -0.3, 0, ATAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); body(); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineJoin = 'round'; ctx.stroke();
  // paint over the seam where the snout meets the head, keep the snout's belly colour line
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(-56, -152, 14, 20, 0, 0, ATAU); ctx.fill();
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-58, -178); ctx.quadraticCurveTo(-66, -164, -60, -150); ctx.stroke();
  // blowhole
  ctx.fillStyle = A_INK; ctx.beginPath(); ctx.ellipse(16, -222, 9, 4, -0.1, 0, ATAU); ctx.fill();
  // face: eyes, cheeks, a big smile along the snout that opens with the voice
  ctx.save(); ctx.translate(-14, -178); aEyes(ctx, 22, 0, 12, { ...st, blink: Math.max(st.blink || 0, sleep > 0.5 ? 1 : 0) }); aCheeks(ctx, 34, 26, 10); ctx.restore();
  const o = st.open || 0;
  if (o < 0.08) { ctx.beginPath(); ctx.moveTo(-112, -146); ctx.quadraticCurveTo(-80, -130, -50, -140); ctx.lineWidth = 5; ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.stroke(); }
  else aShape(ctx, () => { ctx.moveTo(-110, -146); ctx.quadraticCurveTo(-80, -142, -50, -144); ctx.quadraticCurveTo(-70, -142 + 30 * o, -96, -140 + 18 * o); ctx.closePath(); }, '#7A1F3D', 4);
  // front flipper waves
  ctx.save(); ctx.translate(-50, -88); ctx.rotate(0.55 - 1.1 * w * (0.55 + 0.45 * Math.sin(t * 10)) - 0.3 * jump); aShape(ctx, () => ctx.ellipse(-8, 28, 17, 40, 0.5, 0, ATAU), skinD, 5); ctx.restore();
  // water spout from the blowhole
  const sp = st.spout || 0;
  if (sp > 0.01) {
    ctx.save(); ctx.translate(16, -228); ctx.globalAlpha = Math.min(1, sp * 1.5);
    const h = 90 * sp;
    aShape(ctx, () => { ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-4, -h * 0.6, -10, -h); ctx.lineTo(10, -h); ctx.quadraticCurveTo(4, -h * 0.6, 8, 0); ctx.closePath(); }, waterL, 3.5);
    for (const [dx, dy, r] of [[-26, -h - 6, 14], [0, -h - 16, 17], [26, -h - 6, 14], [-40, -h + 16, 9], [40, -h + 16, 9]]) aShape(ctx, () => ctx.arc(dx * (0.6 + 0.4 * sp), dy, r * sp, 0, ATAU), waterL, 3.5);
    ctx.restore();
  }
  ctx.restore();
  // small waves in front of its tummy (they stay at the water line), splash drops when it hops
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const crest = () => { ctx.moveTo(-150, 14); for (let i = 0; i < 7; i++) { const xx = -150 + i * 300 / 7, yy = (i === 6 ? 14 : -2 + 6 * Math.sin(t * 3 + (i + 1) * 1.3)); ctx.quadraticCurveTo(xx + 150 / 7, -16 + 5 * Math.sin(t * 3 + i * 1.3), xx + 300 / 7, yy); } };
  const wg = ctx.createLinearGradient(0, -10, 0, 70); wg.addColorStop(0, water); wg.addColorStop(0.55, water); wg.addColorStop(1, 'rgba(63,169,221,0)');
  ctx.beginPath(); crest(); ctx.quadraticCurveTo(0, 90, -150, 14); ctx.closePath(); ctx.fillStyle = wg; ctx.fill();
  ctx.beginPath(); crest(); ctx.lineWidth = 5; ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); crest(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke();
  ctx.strokeStyle = waterL; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const xx = -90 + i * 60 + 10 * Math.sin(t * 1.5 + i); ctx.beginPath(); ctx.moveTo(xx, 22 + (i % 2) * 8); ctx.lineTo(xx + 30, 22 + (i % 2) * 8); ctx.stroke(); }
  const spl = Math.max(hop, jump);
  if (spl > 0.05) for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1, k = (i >> 1) / 3, dx = side * (105 + 30 * k + 35 * spl), dy = -10 - (20 + 50 * (1 - k)) * spl;
    aShape(ctx, () => ctx.arc(dx, dy, 6 + 5 * (1 - k) * spl, 0, ATAU), waterL, 3);
  }
  ctx.restore();
}
function sqAcorn(ctx, x, y, r, rot = 0, n = 0) {   // a little acorn: brown nut, darker cap with a stalk; r ~ nut half-width
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  aShape(ctx, () => { ctx.moveTo(-r, -r * 0.2); ctx.quadraticCurveTo(-r * 1.05, r * 1.1, 0, r * 1.45); ctx.quadraticCurveTo(r * 1.05, r * 1.1, r, -r * 0.2); ctx.closePath(); }, aMix('#D9944A', '#A07A70', n * 0.4), Math.max(2, r * 0.22));
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, r * 0.35, r * 0.18, r * 0.42, 0.3, 0, ATAU); ctx.fill();
  aShape(ctx, () => { ctx.moveTo(-r * 1.2, -r * 0.1); ctx.quadraticCurveTo(-r * 1.15, -r * 0.95, 0, -r * 0.98); ctx.quadraticCurveTo(r * 1.15, -r * 0.95, r * 1.2, -r * 0.1); ctx.closePath(); }, aMix('#8A5A34', '#5E4A5A', n * 0.4), Math.max(2, r * 0.22));
  ctx.strokeStyle = A_INK; ctx.lineWidth = Math.max(2, r * 0.22); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -r * 0.95); ctx.quadraticCurveTo(r * 0.1, -r * 1.35, r * 0.35, -r * 1.45); ctx.stroke();
  ctx.restore();
}
function squirrel(ctx, x, y, s, st = {}) {   // red-brown squirrel sitting up, big fluffy curled tail behind on the right, tufted ears; st.acorn (0..1) = holds an acorn, st.dig (0..1) = leans down digging
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, dig = st.dig || 0;
  ctx.save(); ctx.translate(x, y - hop * 50 * s); ctx.scale(s, s);
  const fur = aMix('#C9673A', '#9A6070', n * 0.45), furL = aMix('#E58F5A', '#B27C88', n * 0.45), cream = aMix('#FFEBD2', '#E2D6E6', n * 0.4), dark = aMix('#7A3E24', '#4E3A52', n * 0.4);
  // big fluffy tail behind, rising up the right side and curling over at the top; swishes
  ctx.save(); ctx.translate(46, -22); ctx.rotate(0.06 * Math.sin(t * 2.1) + 0.32 * w * Math.sin(t * 7.5) - 0.12 * dig);
  const tail = () => {
    ctx.moveTo(-6, 8); ctx.bezierCurveTo(70, 20, 130, -40, 118, -130); ctx.bezierCurveTo(110, -200, 60, -250, 6, -236);
    ctx.bezierCurveTo(-34, -226, -40, -186, -14, -172); ctx.bezierCurveTo(6, -160, 28, -186, 20, -200);
    ctx.bezierCurveTo(56, -190, 70, -130, 50, -88); ctx.bezierCurveTo(36, -56, 10, -40, -14, -34); ctx.closePath();
  };
  aShape(ctx, tail, fur, 6);
  ctx.save(); ctx.beginPath(); tail(); ctx.clip();
  ctx.strokeStyle = furL; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(30, -10); ctx.bezierCurveTo(100, -40, 104, -150, 70, -196); ctx.bezierCurveTo(50, -222, 14, -224, 0, -206); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); tail(); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
  // the rest leans forward a little when digging
  ctx.save(); ctx.translate(0, -10); ctx.rotate(-0.22 * dig); ctx.translate(0, 10);
  aShape(ctx, () => ctx.ellipse(0, -62, 56, 64, 0, 0, ATAU), fur);                                  // body
  aShape(ctx, () => ctx.ellipse(0, -52, 34, 46, 0, 0, ATAU), cream, 0.01);                          // cream tummy
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 32, -8, 26, 13, 0, 0, ATAU), dark, 5);   // big feet
  const ac = st.acorn || 0;
  const scrab = dig * Math.sin(t * 18) * 6, hold = ac > 0.02;
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * (hold ? 26 : 18), (hold ? -66 : -86) + d * scrab, 13, 16, d * (hold ? 0.9 : 0.5), 0, ATAU), fur, 4);   // little front paws at the chest
  if (hold) { ctx.save(); ctx.translate(0, -80); ctx.scale(ac, ac); sqAcorn(ctx, 0, 0, 20, 0.1 * Math.sin(t * 3), n); ctx.restore(); }
  // ears with little tufts
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 40, -214); ctx.rotate(d * (0.22 + 0.04 * Math.sin(t * 3 + d) + 0.1 * w * Math.sin(t * 11 + d)));
    aShape(ctx, () => { ctx.moveTo(-20, 22); ctx.quadraticCurveTo(-14, -22, 2, -40); ctx.quadraticCurveTo(18, -14, 20, 22); ctx.closePath(); }, fur, 5);
    ctx.fillStyle = '#FFC9B0'; ctx.beginPath(); ctx.moveTo(-9, 16); ctx.quadraticCurveTo(-6, -10, 2, -22); ctx.quadraticCurveTo(10, -6, 10, 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(2, -38); ctx.lineTo(2 + k * 8, -54 - (k === 0 ? 4 : 0)); ctx.stroke(); }
    ctx.restore(); }
  // round head with puffy cheeks
  aShape(ctx, () => ctx.ellipse(0, -166, 68, 58, 0, 0, ATAU), fur);
  aShape(ctx, () => { ctx.ellipse(-26, -140, 30, 22, 0, 0, ATAU); ctx.moveTo(56, -140); ctx.ellipse(26, -140, 30, 22, 0, 0, ATAU); }, cream, 0.01);   // cream cheeks + muzzle
  aEyes(ctx, 30, -176, 14, st);
  aCheeks(ctx, 50, -148, 10);
  aShape(ctx, () => ctx.ellipse(0, -152, 10, 7, 0, 0, ATAU), '#5A3A46', 2);                         // nose
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-3, -154, 2.5, 0, ATAU); ctx.fill();
  aMouth(ctx, 0, -136, 8, st.open || 0);
  if ((st.open || 0) < 0.08) { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = A_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-7, -132, 14, 10, 3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -132); ctx.lineTo(0, -122); ctx.stroke(); }   // two little teeth
  ctx.restore();
  ctx.restore();
}
function bflyWingU(ctx) {   // right upper wing, root at (0, 0): a big rounded sail reaching up and out
  ctx.moveTo(4, 6); ctx.bezierCurveTo(10, -60, 60, -132, 128, -138); ctx.bezierCurveTo(176, -142, 196, -104, 182, -70);
  ctx.bezierCurveTo(170, -36, 120, -4, 4, 6); ctx.closePath();
}
function bflyWingL(ctx) {   // right lower wing, root at (0, 0): a smaller round paddle below
  ctx.moveTo(4, -4); ctx.bezierCurveTo(70, -10, 138, 14, 132, 62); ctx.bezierCurveTo(126, 104, 70, 112, 40, 86);
  ctx.bezierCurveTo(18, 66, 6, 30, 4, -4); ctx.closePath();
}
function butterfly(ctx, x, y, s, st = {}) {   // orange-and-blue butterfly hovering, seen from the front: small round body, big friendly face, curly antennae; st.land (0..1) sets it down on a flower, st.sleep folds the wings up
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, sleep = st.sleep || 0, land = Math.max(st.land || 0, sleep);
  const bob = (1 - land) * 12 * Math.sin(t * 2.4);
  ctx.save(); ctx.translate(x, y - ((1 - land) * 46 + bob + hop * 40) * s); ctx.scale(s, s);
  const orange = aMix('#FFA43A', '#D99A6A', n * 0.45), orangeD = aMix('#F27A1F', '#B9785F', n * 0.45);
  const blue = aMix('#4FA6F2', '#5A7FC8', n * 0.4), blueD = aMix('#2F7FD6', '#43609E', n * 0.4);
  const body = aMix('#6A58B8', '#54498E', n * 0.4), head = aMix('#9583DE', '#7E72B8', n * 0.4), yel = aMix('#FFE27A', '#D9C78A', n * 0.4);
  // soft shadow on the ground while hovering
  if (land < 0.95) { ctx.save(); ctx.globalAlpha = 0.16 * (1 - land); ctx.fillStyle = '#2E2A4F'; ctx.beginPath(); ctx.ellipse(0, 46 + bob, 90 - bob, 12, 0, 0, ATAU); ctx.fill(); ctx.restore(); }
  // wing flap: front view, so a flap narrows the wings; folded upright when asleep
  const flapSpeed = 4.5 + 2 * w, amp = 0.15 + 0.25 * w;
  const open = (1 - amp) + amp * (0.5 + 0.5 * Math.cos(t * flapSpeed));
  const kx = lerpA(open, 0.52, sleep), lift = 0.14 * sleep;
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 8, -112); ctx.scale(d * kx, 1);
    // lower wing
    ctx.save(); ctx.rotate(-lift * 0.6);
    aShape(ctx, () => bflyWingL(ctx), blue, 6);
    ctx.save(); ctx.beginPath(); bflyWingL(ctx); ctx.clip();
    ctx.fillStyle = blueD; ctx.beginPath(); ctx.ellipse(110, 80, 70, 52, 0.5, 0, ATAU); ctx.fill();
    ctx.restore();
    aShape(ctx, () => ctx.arc(72, 44, 15, 0, ATAU), yel, 4);
    ctx.restore();
    // upper wing
    ctx.save(); ctx.rotate(-lift);
    aShape(ctx, () => bflyWingU(ctx), orange, 6);
    ctx.save(); ctx.beginPath(); bflyWingU(ctx); ctx.clip();
    ctx.fillStyle = orangeD; ctx.beginPath(); ctx.ellipse(40, -20, 46, 34, -0.6, 0, ATAU); ctx.fill();
    ctx.fillStyle = blue; ctx.beginPath(); ctx.moveTo(60, -170); ctx.bezierCurveTo(150, -175, 230, -120, 200, -40); ctx.lineTo(160, -54); ctx.bezierCurveTo(176, -100, 150, -124, 104, -128); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath(); bflyWingU(ctx); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; for (const [px, py, r] of [[138, -112, 8], [166, -86, 6.5], [112, -122, 6]]) { ctx.beginPath(); ctx.arc(px, py, r, 0, ATAU); ctx.fill(); }
    ctx.restore();
    ctx.restore();
  }
  // little legs holding on when landed
  if (land > 0.05) { ctx.save(); ctx.globalAlpha = land; ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 10, -30); ctx.quadraticCurveTo(d * 22, -14, d * 20, 0); ctx.stroke(); } ctx.restore(); }
  // small round body
  aShape(ctx, () => ctx.ellipse(0, -72, 30, 54, 0, 0, ATAU), body);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -72, 30, 54, 0, 0, ATAU); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 6; for (const yy of [-84, -62, -40]) { ctx.beginPath(); ctx.moveTo(-30, yy); ctx.quadraticCurveTo(0, yy + 9, 30, yy); ctx.stroke(); } ctx.restore();
  // curly antennae
  for (const d of [-1, 1]) {
    const sw = 0.1 * Math.sin(t * 2.6 + d) + 0.18 * w * Math.sin(t * 11 + d) - 0.12 * sleep;
    ctx.save(); ctx.translate(d * 20, -206); ctx.rotate(d * (0.3 + sw));
    ctx.strokeStyle = A_INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(d * 4, -34, d * 16, -54); ctx.stroke();
    aShape(ctx, () => ctx.arc(d * 18, -60, 10, 0, ATAU), orangeD, 4); ctx.restore();
  }
  // big round head
  aShape(ctx, () => ctx.ellipse(0, -160, 56, 52, 0, 0, ATAU), head);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-22, -190, 14, 8, -0.4, 0, ATAU); ctx.fill();
  aEyes(ctx, 22, -164, 12.5, st);
  aCheeks(ctx, 38, -140, 10);
  aMouth(ctx, 0, -134, 8, st.open || 0);
  ctx.restore();
}
function turtleShellPath(ctx) { ctx.moveTo(-150, -46); ctx.bezierCurveTo(-150, -150, -80, -192, 6, -192); ctx.bezierCurveTo(92, -192, 152, -140, 150, -46); ctx.closePath(); }
function turtle(ctx, x, y, s, st = {}) {   // little green turtle walking left (towards Kara): round dome shell with hexagon pattern, head on a neck; st.step = walk phase, st.walk (0..1) leg swing, st.dx shifts it, st.hide (0..1) tucks head and legs into the shell, st.sleep
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, hide = clamp(st.hide || 0), sleep = st.sleep || 0, walk = st.walk || 0, ph = st.step || 0;
  ctx.save(); ctx.translate(x + (st.dx || 0) * s, y - hop * 26 * s); ctx.scale(s, s);
  const skin = aMix('#A6DB74', '#6F9F8C', n * 0.45), skinD = aMix('#86C25E', '#587F7A', n * 0.45), belly = aMix('#F4E7A6', '#D9D3DF', n * 0.4);
  const shell = aMix('#4FA65C', '#3F6F78', n * 0.45), scute = aMix('#7DC867', '#5C8C88', n * 0.45), line = aMix('#2F7A45', '#2E4E62', n * 0.45), rim = aMix('#F2D27A', '#C9BCA8', n * 0.4);
  // legs: far pair (darker, behind), then near pair; they swing while walking and pull up into the shell when hiding
  const leg = (lx, phase, col, lw) => {
    const sw = walk * Math.sin(ph * Math.PI * 2 + phase), lift = walk * Math.max(0, Math.sin(ph * Math.PI * 2 + phase + Math.PI / 2)) * 14;
    const hx = lx - 12 * sw, top = -62, bot = -lift - hide * 40;
    if (bot - top < 6) return;
    aShape(ctx, () => ctx.roundRect(hx - 21, top, 42, bot - top, 18), col, lw);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(hx - 4 + k * 10, bot - 4, 3.2, 0, ATAU); ctx.fill(); }
  };
  leg(-62, Math.PI, skinD, 5); leg(98, 0, skinD, 5); leg(-96, 0, skin, 6); leg(68, Math.PI, skin, 6);
  // tail
  aShape(ctx, () => { ctx.moveTo(140, -70); ctx.quadraticCurveTo(178, -62, 190 - hide * 30, -48 + 6 * Math.sin(t * 3)); ctx.quadraticCurveTo(160, -44, 136, -48); ctx.closePath(); }, skin, 5);
  // neck + head (drawn before the shell, so tucking in slides it under the shell)
  const out = 1 - hide, nod = 0.05 * Math.sin(t * 2.1) + 0.1 * w * Math.sin(t * 9);
  const hx = lerpA(-82, -192, out) - 6 * walk * Math.sin(ph * Math.PI * 4), hy = lerpA(-96, -132, out) + 18 * sleep;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = A_INK; ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(-96, -84); ctx.quadraticCurveTo(lerpA(-110, -150, out), -86, hx + 18, hy + 12); ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = 50; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(nod - 0.1 * sleep); ctx.scale(lerpA(0.82, 1, out), lerpA(0.82, 1, out));
  aShape(ctx, () => ctx.ellipse(0, 0, 58, 50, 0, 0, ATAU), skin);
  aShape(ctx, () => ctx.ellipse(-8, 22, 34, 18, 0, 0, ATAU), belly, 0.01);
  ctx.fillStyle = 'rgba(47,122,69,0.35)'; for (const [sx, sy, sr] of [[20, -30, 7], [34, -14, 5], [6, -38, 4.5]]) { ctx.beginPath(); ctx.arc(sx, sy, sr, 0, ATAU); ctx.fill(); }
  aEyes(ctx, 22, -8, 13, st);
  aCheeks(ctx, 40, 14, 10);
  aMouth(ctx, -6, 28, 8, st.open || 0);
  ctx.restore();
  // the shell: dome with hexagon scutes and a yellow rim
  const wob = 0.025 * Math.sin(t * 2) + 0.05 * w * Math.sin(t * 9) - 0.04 * walk * Math.sin(ph * Math.PI * 4);
  ctx.save(); ctx.translate(0, -46); ctx.rotate(wob); ctx.translate(0, 46 + hide * 6);
  aShape(ctx, () => turtleShellPath(ctx), shell, 6);
  ctx.save(); ctx.beginPath(); turtleShellPath(ctx); ctx.clip();
  const hex = (cx, cy, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.82; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = scute; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = line; ctx.stroke(); };
  for (const [cx, cy, r] of [[2, -128, 42], [-78, -100, 36], [82, -100, 36], [-40, -168, 30], [46, -168, 30], [-120, -62, 30], [124, -62, 30], [2, -62, 34]]) hex(cx, cy, r);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(-48, -156, 40, 16, -0.45, 0, ATAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); turtleShellPath(ctx); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.stroke();
  aShape(ctx, () => ctx.roundRect(-162, -60, 324, 26, 13), rim, 5);
  ctx.strokeStyle = 'rgba(160,120,50,0.45)'; ctx.lineWidth = 3; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 34, -57); ctx.lineTo(i * 34, -37); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
function lerpA(a, b, k) { return a + (b - a) * k; }
function kittyTailPath(ctx, sl) {   // tail curls up behind when awake, wraps round the front paws when asleep
  const P0 = [[56, -26], [122, -20], [146, -92], [112, -142], [100, -162], [78, -152], [88, -132]];
  const P1 = [[56, -16], [112, 6], [64, 22], [-6, 16], [-40, 12], [-62, 4], [-70, -6]];
  const p = P0.map((a, i) => [lerpA(a[0], P1[i][0], sl), lerpA(a[1], P1[i][1], sl)]);
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]); ctx.bezierCurveTo(p[4][0], p[4][1], p[5][0], p[5][1], p[6][0], p[6][1]);
}
function kitty(ctx, x, y, s, st = {}) {   // little ginger kitten in a blue starry nightcap; st.sleep (0..1) closes the eyes, tilts the head and wraps the tail round; st.yawn opens a big yawn; st.drowsy half-closes the eyes
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, sl = clamp(st.sleep || 0), yawn = clamp(st.yawn || 0);
  ctx.save(); ctx.translate(x, y - hop * 44 * s); ctx.scale(s, s);
  const fur = aMix('#F7A95E', '#C99A92', n * 0.45), furD = aMix('#E07B33', '#A0757E', n * 0.45), cream = aMix('#FFF1DC', '#E2DAEA', n * 0.4);
  const cap = aMix('#5C7CF0', '#5160D0', n * 0.3), capD = aMix('#3F5BD0', '#3C47A8', n * 0.3), band = aMix('#FFFFFF', '#E6E4F6', n * 0.3);
  const tail = () => {
    ctx.save(); ctx.translate(0, 0); if (sl < 0.5) { ctx.translate(56, -26); ctx.rotate((0.12 * Math.sin(t * 2.3) + 0.45 * w * Math.sin(t * 8.5)) * (1 - sl)); ctx.translate(-56, 26); }
    ctx.lineCap = 'round'; kittyTailPath(ctx, sl); ctx.lineWidth = 36; ctx.strokeStyle = A_INK; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = fur; ctx.stroke();
    ctx.setLineDash([10, 22]); ctx.lineWidth = 24; ctx.strokeStyle = furD; ctx.lineCap = 'butt'; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  };
  if (sl < 0.5) tail();
  aShape(ctx, () => ctx.ellipse(0, -68, 70, 72, 0, 0, ATAU), fur);                    // body
  ctx.strokeStyle = furD; ctx.lineWidth = 8; ctx.lineCap = 'round';                     // side stripes
  for (const d of [-1, 1]) for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(d * 66, -96 + k * 30); ctx.quadraticCurveTo(d * 52, -92 + k * 30, d * 46, -80 + k * 30); ctx.stroke(); }
  aShape(ctx, () => ctx.ellipse(0, -54, 40, 50, 0, 0, ATAU), cream, 0.01);            // chest
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 30, -6, 27, 15, 0, 0, ATAU), cream, 5);   // paws
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3; for (const d of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 30 + k * 8, -12); ctx.lineTo(d * 30 + k * 8, -2); ctx.stroke(); }
  if (sl >= 0.5) tail();
  // head (tilts and sinks a little when sleepy)
  ctx.save(); ctx.translate(0, -166 + 10 * sl); ctx.rotate(-0.2 * sl + 0.04 * Math.sin(t * 1.7) + 0.06 * w * Math.sin(t * 7));
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 52, -36); ctx.rotate(d * (0.28 + 0.05 * Math.sin(t * 3 + d)) + d * 0.15 * sl); aShape(ctx, () => { ctx.moveTo(-27, 26); ctx.lineTo(0, -40); ctx.lineTo(27, 26); ctx.closePath(); }, fur, 5); ctx.fillStyle = '#FFA9BF'; ctx.beginPath(); ctx.moveTo(-13, 18); ctx.lineTo(0, -20); ctx.lineTo(13, 18); ctx.closePath(); ctx.fill(); ctx.restore(); }
  aShape(ctx, () => { ctx.moveTo(-84, 0); ctx.lineTo(-98, 16); ctx.lineTo(-78, 20); ctx.lineTo(-90, 34); ctx.lineTo(-62, 40); ctx.lineTo(62, 40); ctx.lineTo(90, 34); ctx.lineTo(78, 20); ctx.lineTo(98, 16); ctx.lineTo(84, 0); ctx.closePath(); }, fur, 5);   // cheek fluff
  aShape(ctx, () => ctx.ellipse(0, 0, 84, 68, 0, 0, ATAU), fur);
  ctx.strokeStyle = furD; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const dx of [-22, 0, 22]) { ctx.beginPath(); ctx.moveTo(dx, -40); ctx.lineTo(dx * 0.75, -20); ctx.stroke(); }
  aShape(ctx, () => ctx.ellipse(0, 30, 38, 25, 0, 0, ATAU), cream, 0.01);             // muzzle
  aEyes(ctx, 33, -4, 16, { blink: Math.max(st.blink || 0, sl > 0.45 ? 1 : 0.55 * (st.drowsy || 0), yawn > 0.5 ? 1 : 0), look: st.look });
  aCheeks(ctx, 56, 22, 12);
  aShape(ctx, () => { ctx.moveTo(-10, 14); ctx.lineTo(10, 14); ctx.lineTo(0, 25); ctx.closePath(); }, '#FF8FAE', 3);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3;
  for (const d of [-1, 1]) for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(d * 32, 30 + k * 6); ctx.lineTo(d * 84, 24 + k * 12); ctx.stroke(); }
  aMouth(ctx, 0, 38, 9, Math.max(st.open || 0, yawn * 1.1));
  // the nightcap: soft cone flopping to the right with a pompom, little yellow stars
  const sw = 0.06 * Math.sin(t * 2.1) + 0.1 * w * Math.sin(t * 6), tx = 128 + 40 * sw * 6, ty = -64 + 30 * sw * 4;
  aShape(ctx, () => { ctx.moveTo(-64, -44); ctx.quadraticCurveTo(-48, -128, 22, -136); ctx.quadraticCurveTo(108, -140, tx, ty); ctx.quadraticCurveTo(80, -92, 66, -44); ctx.closePath(); }, cap, 5);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-64, -44); ctx.quadraticCurveTo(-48, -128, 22, -136); ctx.quadraticCurveTo(108, -140, tx, ty); ctx.quadraticCurveTo(80, -92, 66, -44); ctx.closePath(); ctx.clip();
  ctx.fillStyle = capD; ctx.beginPath(); ctx.ellipse(40, -80, 60, 22, -0.4, 0, ATAU); ctx.fill();
  for (const [sx, sy, sr] of [[-30, -84, 9], [14, -112, 7], [52, -96, 8], [92, -100, 6], [-4, -64, 6]]) star5(ctx, sx, sy, sr, '#FFE36B', 0.3);
  ctx.restore();
  aShape(ctx, () => ctx.roundRect(-74, -58, 148, 26, 13), band, 5);
  aShape(ctx, () => ctx.arc(tx, ty + 4, 17, 0, ATAU), band, 5);
  ctx.restore();
  ctx.restore();
}
// ---------------------------------------------------------------- elephant calf
// trunk control points (elephant units, feet at 0): rest = curled towards Kara, up = raised high (trumpet / shower),
// down = dipped to the right into the waterhole, reach = stretched out to the left (sniff a flower, lift food)
const EL_POSE = {
  rest: [[0, -162], [2, -100], [-26, -58], [-62, -84]],
  up: [[0, -162], [-54, -136], [-156, -178], [-112, -306]],
  down: [[0, -162], [26, -100], [78, -40], [122, -6]],
  reach: [[0, -162], [-22, -112], [-92, -118], [-150, -146]],
};
function elBez(P, u) { const v = 1 - u; return [v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]; }
function elTrunkPts(st) {   // blended control points for the current pose
  const up = st.tu || 0, dn = st.td || 0, re = st.tr || 0, rest = Math.max(0, 1 - up - dn - re), t = st.t || 0, wv = st.twave || 0;
  const P = [0, 1, 2, 3].map((i) => [0, 1].map((j) => rest * EL_POSE.rest[i][j] + up * EL_POSE.up[i][j] + dn * EL_POSE.down[i][j] + re * EL_POSE.reach[i][j]));
  const sw = 0.04 * Math.sin(t * 1.7) * (1 - (st.sleep || 0));
  P[2][0] += wv * 34 * Math.sin(t * 9) + sw * 120; P[3][0] += wv * 58 * Math.sin(t * 9 - 0.6) + sw * 200; P[3][1] += wv * 14 * Math.cos(t * 9);
  return P;
}
function elTrunkTip(st) {   // tip position and direction (elephant units)
  const P = elTrunkPts(st), a = elBez(P, 0.97), b = elBez(P, 1);
  return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0])];
}
function elApple(ctx, x, y, r) {
  aShape(ctx, () => ctx.arc(x, y, r, 0, ATAU), '#FF5E5E', 4);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.35, r * 0.22, r * 0.14, -0.6, 0, ATAU); ctx.fill();
  ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - r * 0.85); ctx.lineTo(x + 2, y - r * 1.3); ctx.stroke();
  aShape(ctx, () => ctx.ellipse(x + r * 0.4, y - r * 1.15, r * 0.36, r * 0.18, -0.5, 0, ATAU), '#6CCB5F', 3);
}
function elephant(ctx, x, y, s, st = {}) {   // round grey elephant calf sitting, seen from the front: big flappy ears, a long curly trunk (st.tu up, st.td down, st.tr reach, st.twave wave), st.spray = shower from the trunk, st.fruit = apple held in the trunk
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, sleep = st.sleep || 0;
  ctx.save(); ctx.translate(x, y - hop * 40 * s); ctx.scale(s, s);
  const squash = 1 + 0.05 * Math.sin(hop * Math.PI); ctx.scale(1 / squash, squash);
  const skin = aMix('#AEB9D6', '#8A93BE', n * 0.55), skinD = aMix('#97A3C6', '#737CA8', n * 0.55), skinL = aMix('#C9D1E8', '#A2A9CC', n * 0.5);
  const earIn = aMix('#F6B9CD', '#C59CC0', n * 0.5), nail = aMix('#FFF4DE', '#DCD6E6', n * 0.4);
  // little tail with a tuft, peeking out on the right
  ctx.save(); ctx.translate(70, -40); ctx.rotate(0.5 + 0.25 * Math.sin(t * 3.1) * (1 - sleep));
  ctx.strokeStyle = A_INK; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, 6, 40, 26); ctx.stroke();
  ctx.strokeStyle = skinD; ctx.lineWidth = 5; ctx.stroke();
  aShape(ctx, () => ctx.ellipse(44, 34, 8, 12, -0.5, 0, ATAU), aMix('#5E6488', '#4A4F74', n * 0.4), 3);
  ctx.restore();
  // back feet, soles to the viewer with toenails
  for (const d of [-1, 1]) {
    aShape(ctx, () => ctx.ellipse(d * 60, -24, 36, 26, d * 0.12, 0, ATAU), skin, 5);
    ctx.fillStyle = skinL; ctx.beginPath(); ctx.ellipse(d * 60, -20, 22, 15, 0, 0, ATAU); ctx.fill();
    for (const j of [-1, 0, 1]) aShape(ctx, () => ctx.ellipse(d * 60 + j * 15, -42 + Math.abs(j) * 4, 7, 5, 0, 0, ATAU), nail, 3);
  }
  // round body
  const br = 1 + 0.015 * Math.sin(t * 2.2);
  aShape(ctx, () => ctx.ellipse(0, -86, 86 * br, 80, 0, 0, ATAU), skin);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -86, 83 * br, 77, 0, 0, ATAU); ctx.clip();
  ctx.fillStyle = skinD; ctx.beginPath(); ctx.ellipse(0, -8, 96, 34, 0, 0, ATAU); ctx.fill();
  ctx.fillStyle = skinL; ctx.beginPath(); ctx.ellipse(0, -76, 46, 50, 0, 0, ATAU); ctx.fill(); ctx.restore();
  // front legs: two stout columns with toenails
  for (const d of [-1, 1]) {
    aShape(ctx, () => ctx.roundRect(d * 30 - 21, -88, 42, 90, [14, 14, 16, 16]), skin, 5);
    for (const j of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 30 + j * 10, -6, 7, 6, 0, Math.PI, ATAU), nail, 3);
  }
  // head
  ctx.save(); ctx.translate(0, -176); ctx.rotate(0.03 * Math.sin(t * 1.5) + 0.12 * sleep);
  // big ears flap with st.wave (and gently all the time)
  for (const d of [-1, 1]) {
    const fl = 1 - 0.18 * (0.5 + 0.5 * Math.sin(t * (w > 0.2 ? 9 : 2.2) + d)) * (0.3 + w) * (1 - sleep);
    ctx.save(); ctx.translate(d * 58, -4); ctx.scale(fl, 1); ctx.rotate(d * 0.12);
    aShape(ctx, () => { ctx.moveTo(0, -58); ctx.bezierCurveTo(d * 70, -86, d * 112, -36, d * 96, 22); ctx.bezierCurveTo(d * 86, 62, d * 40, 76, d * 6, 46); ctx.closePath(); }, skin, 5);
    ctx.fillStyle = earIn; ctx.beginPath(); ctx.moveTo(d * 10, -38); ctx.bezierCurveTo(d * 62, -60, d * 92, -26, d * 80, 18); ctx.bezierCurveTo(d * 72, 46, d * 40, 56, d * 14, 34); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  aShape(ctx, () => ctx.ellipse(0, 0, 72, 64, 0, 0, ATAU), skin);
  // a little tuft of hair on top
  ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [dx, a] of [[-8, -0.35], [0, 0], [8, 0.35]]) { ctx.beginPath(); ctx.moveTo(dx, -62); ctx.quadraticCurveTo(dx + Math.sin(a) * 18 + 3 * Math.sin(t * 3 + dx), -78, dx + Math.sin(a) * 26, -84); ctx.stroke(); }
  const sl = Math.max(sleep > 0.5 ? 1 : 0, st.blink || 0);
  aEyes(ctx, 32, -14, 11, { ...st, blink: sl });
  aCheeks(ctx, 50, 14, 12);
  aMouth(ctx, 30, 28, 9, st.open || 0);
  ctx.restore();
  // the trunk: a tapering tube along a bezier, drawn over the face
  const Pt = elTrunkPts(st), N = 26, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, [px, py] = elBez(Pt, u), [qx, qy] = elBez(Pt, Math.min(1, u + 0.01)), [ox, oy] = elBez(Pt, Math.max(0, u - 0.01));
    const a = Math.atan2(qy - oy, qx - ox), hw = lerpEl(19, 11, u);
    L.push([px + Math.cos(a + Math.PI / 2) * hw, py + Math.sin(a + Math.PI / 2) * hw]); R.push([px - Math.cos(a + Math.PI / 2) * hw, py - Math.sin(a + Math.PI / 2) * hw]);
  }
  const [tx, ty, ta] = elTrunkTip(st);
  aShape(ctx, () => { L.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.arc(tx, ty, 11, ta + Math.PI / 2, ta - Math.PI / 2, true); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); }, skin, 5);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(Pt[0][0], Pt[0][1] + 1, 17, 9, 0, 0, ATAU); ctx.fill();   // blend the top of the trunk into the face
  ctx.strokeStyle = skinD; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const u of [0.32, 0.46, 0.6, 0.74, 0.86]) { const i = Math.round(u * N), [ax, ay] = L[i], [bx, by] = R[i]; ctx.beginPath(); ctx.moveTo(lerpEl(ax, bx, 0.18), lerpEl(ay, by, 0.18)); ctx.quadraticCurveTo((ax + bx) / 2 + 3, (ay + by) / 2 + 3, lerpEl(ax, bx, 0.82), lerpEl(ay, by, 0.82)); ctx.stroke(); }
  // the tip: two little nostrils
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(ta); ctx.fillStyle = aMix('#5E6488', '#4A4F74', n * 0.4);
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(2, d * 4.5, 3, 2.6, 0, 0, ATAU); ctx.fill(); }
  ctx.restore();
  // an apple held in the curl of the trunk
  if ((st.fruit || 0) > 0.01) { ctx.save(); ctx.translate(tx + Math.cos(ta) * 14, ty + Math.sin(ta) * 14 - 6); ctx.scale(st.fruit, st.fruit); elApple(ctx, 0, 0, 20); ctx.restore(); }
  // shower: water drops spray up out of the trunk and rain down over the head
  const sp = st.spray || 0;
  if (sp > 0.01) {
    ctx.save(); ctx.globalAlpha = Math.min(1, sp * 1.4);
    for (let i = 0; i < 18; i++) {
      const p = ((t * 1.15 + i / 18) % 1), h1 = ((i * 0.6180339) % 1), vx = 60 + 130 * h1, vy = 170 + 60 * ((i * 0.381966) % 1);
      const dx = tx + vx * p, dy = ty - vy * p + 360 * p * p, r = 9 + 5 * h1;
      if (p < 0.04) continue;
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(Math.atan2(-vy + 720 * p, vx) - Math.PI / 2);
      aShape(ctx, () => { ctx.moveTo(0, -r * 1.7); ctx.quadraticCurveTo(r, 0, 0, r); ctx.quadraticCurveTo(-r, 0, 0, -r * 1.7); }, aMix('#8FDCFF', '#7FA8E8', n * 0.5), 2.5);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}
function rbNestHat(ctx, w, t) {   // a little twig nest worn upside-up as a hat (the robin's guess), centred at (0, 0), ~w wide
  aShape(ctx, () => { ctx.moveTo(-w * 0.5, -w * 0.06); ctx.quadraticCurveTo(-w * 0.46, w * 0.2, 0, w * 0.22); ctx.quadraticCurveTo(w * 0.46, w * 0.2, w * 0.5, -w * 0.06); ctx.quadraticCurveTo(0, -w * 0.16, -w * 0.5, -w * 0.06); ctx.closePath(); }, '#B07A48', 4);
  ctx.strokeStyle = '#7A4E32'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const x0 = -w * 0.42 + i * w * 0.15; ctx.beginPath(); ctx.moveTo(x0, -w * 0.02 + (i % 2) * 6); ctx.lineTo(x0 + w * 0.2, w * 0.12 - (i % 2) * 8); ctx.stroke(); }
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(w * 0.36, -w * 0.08); ctx.lineTo(w * 0.56, -w * 0.24 + 3 * Math.sin(t * 7)); ctx.stroke();
}
function robin(ctx, x, y, s, st = {}) {   // small round brown robin with an orange-red breast, seen from the front; st.dx/dy move it, st.sit (0..1) settles it into a nest (legs tucked), st.hat = wears a nest hat, st.sleep
  x += st.dx || 0; y += st.dy || 0;
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0, sit = st.sit || 0, sl = st.sleep || 0;
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 44 * s); ctx.scale(s, s); ctx.rotate((st.roll || 0) + 0.1 * sl);
  const body = aMix('#9A6440', '#6E5468', n * 0.45), dark = aMix('#74482E', '#4E3E5A', n * 0.45), breast = aMix('#F26A3A', '#C0607A', n * 0.4), cream = aMix('#FFF1DC', '#E6DCEB', n * 0.35);
  // thin legs + three-toed feet (tucked away when it sits in the nest)
  if (sit < 0.5) {
    ctx.strokeStyle = A_INK; ctx.lineCap = 'round';
    for (const d of [-1, 1]) {
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(d * 24, -34); ctx.lineTo(d * 26, -2); ctx.stroke();
      ctx.lineWidth = 7; for (const a of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.moveTo(d * 26, -2); ctx.lineTo(d * 26 + Math.sin(a) * 18 - d * 4, 2 + Math.cos(a) * 2); ctx.stroke(); }
      ctx.strokeStyle = '#E8955A'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(d * 24, -32); ctx.lineTo(d * 26, -3); ctx.stroke(); ctx.strokeStyle = A_INK;
    }
  }
  ctx.translate(0, sit * 8); ctx.scale(1 + 0.04 * sit, 1 - 0.05 * sit);
  // tail feathers fanned out behind, low on the right
  ctx.save(); ctx.translate(58, -58); ctx.rotate(0.5 + 0.08 * Math.sin(t * 2.4) + 0.25 * w * Math.sin(t * 9));
  aShape(ctx, () => { ctx.moveTo(-10, -14); ctx.lineTo(70, -30); ctx.quadraticCurveTo(84, -10, 74, 12); ctx.lineTo(-10, 16); ctx.closePath(); }, dark, 5);
  ctx.strokeStyle = 'rgba(46,51,96,0.45)'; ctx.lineWidth = 3; for (const k of [-8, 4]) { ctx.beginPath(); ctx.moveTo(14, k * 0.4); ctx.lineTo(70, k * 1.5); ctx.stroke(); }
  ctx.restore();
  // wings: rest on the sides, flap on wave
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 84, -122); ctx.rotate(d * (0.12 + 0.95 * w * Math.abs(Math.sin(t * 10 + d)))); aShape(ctx, () => ctx.ellipse(d * 12, 36, 30, 60, d * 0.22, 0, ATAU), dark, 5); ctx.strokeStyle = 'rgba(46,51,96,0.4)'; ctx.lineWidth = 3; for (const k of [0, 16]) { ctx.beginPath(); ctx.moveTo(d * (4 + k * 0.3), 52 + k); ctx.quadraticCurveTo(d * 16, 70 + k, d * 26, 64 + k); ctx.stroke(); } ctx.restore(); }
  // round body + head in one plump ball
  aShape(ctx, () => ctx.ellipse(0, -118, 96, 110, 0, 0, ATAU), body);
  // orange-red breast up to the face, cream tummy below
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -118, 93, 107, 0, 0, ATAU); ctx.clip();
  ctx.fillStyle = breast; ctx.beginPath(); ctx.ellipse(0, -96, 74, 80, 0, 0, ATAU); ctx.fill();
  ctx.fillStyle = cream; ctx.beginPath(); ctx.ellipse(0, -14, 56, 36, 0, 0, ATAU); ctx.fill();
  ctx.strokeStyle = 'rgba(160,60,30,0.35)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const fx = -36 + i * 18, fy = -92 + (i % 2) * 18; ctx.beginPath(); ctx.arc(fx, fy, 8, 0.25, Math.PI - 0.25); ctx.stroke(); }
  ctx.restore();
  // feather tuft on top
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [dx, h, c] of [[-10, 26, -0.3], [4, 34, 0], [16, 24, 0.35]]) { ctx.beginPath(); ctx.moveTo(dx * 0.5, -226); ctx.quadraticCurveTo(dx + c * 20, -226 - h * 0.6, dx + c * 26 + 4, -226 - h); ctx.stroke(); }
  if (st.hat) { ctx.save(); ctx.translate(0, -232); ctx.rotate(-0.12 + 0.1 * Math.sin(t * 6)); rbNestHat(ctx, 190, t); ctx.restore(); }
  // face
  if (sl > 0.5) { const b = st.blink; st.blink = 1; aEyes(ctx, 36, -170, 15, st); st.blink = b; } else aEyes(ctx, 36, -170, 15, st);
  aCheeks(ctx, 60, -138, 12);
  const o = st.open || 0;
  if (o > 0.08) aShape(ctx, () => { ctx.moveTo(-11, -148); ctx.lineTo(11, -148); ctx.lineTo(0, -136 + 22 * o); ctx.closePath(); }, '#7A1F3D', 3);   // open beak inside
  aShape(ctx, () => { ctx.moveTo(-10, -146 + 14 * o); ctx.lineTo(10, -146 + 14 * o); ctx.lineTo(0, -132 + 16 * o); ctx.closePath(); }, '#F2A12E', 4);   // lower beak drops with the voice
  aShape(ctx, () => { ctx.moveTo(-15, -160); ctx.lineTo(15, -160); ctx.lineTo(0, -141); ctx.closePath(); }, '#FFC23D', 4);   // upper beak
  ctx.restore();
}
function moPaw(ctx, d, pink) {   // one big pink digging paw (spade hand with five claws), drawn at the wrist (0, 0), palm facing out
  aShape(ctx, () => { ctx.moveTo(-d * 4, -18); ctx.quadraticCurveTo(d * 46, -40, d * 62, -6); ctx.quadraticCurveTo(d * 66, 26, d * 40, 40); ctx.quadraticCurveTo(d * 10, 46, -d * 6, 22); ctx.closePath(); }, pink, 5);
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {   // claws round the outer edge
    const a = -0.95 + i * 0.45, bx = d * (34 + 28 * Math.cos(a)), by = 8 + 30 * Math.sin(a);
    ctx.strokeStyle = A_INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + d * 14 * Math.cos(a), by + 14 * Math.sin(a)); ctx.stroke();
    ctx.strokeStyle = '#FFF4E8'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(160,60,90,0.35)'; ctx.lineWidth = 3;
  for (const k2 of [-0.4, 0.1, 0.6]) { ctx.beginPath(); ctx.moveTo(d * 18, 8 + k2 * 20); ctx.lineTo(d * 44, 8 + k2 * 34); ctx.stroke(); }
}
function mole(ctx, x, y, s, st = {}) {   // small dark-grey velvety mole seen from the front: round body, pink nose on a little snout, big pink digging paws; st.dig (0..1) scoops the paws, st.dx/dy move it, st.sc scales it, st.clip(ctx) clips it (screen coords), st.sleep curls it up
  x += st.dx || 0; y += st.dy || 0; s *= st.sc || 1;
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0, sl = st.sleep || 0, dig = st.dig || 0;
  ctx.save(); if (st.clip) { ctx.beginPath(); st.clip(ctx); ctx.clip(); }
  ctx.translate(x, y - (st.hop || 0) * 40 * s); ctx.scale(s, s); ctx.rotate((st.roll || 0) + 0.1 * sl);
  const fur = aMix('#5E6278', '#4A4868', n * 0.45), furD = aMix('#454859', '#38364F', n * 0.45), belly = aMix('#8A8EA3', '#6E6C8C', n * 0.4);
  const pink = aMix('#FFA9BE', '#D98FAE', n * 0.4), pinkD = aMix('#F07C9A', '#C0708F', n * 0.4);
  // little pink feet with claws
  for (const d of [-1, 1]) { aShape(ctx, () => ctx.ellipse(d * 40, -8, 28, 13, d * 0.12, 0, ATAU), pink, 5); ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(d * 40 + k * 12, 2); ctx.lineTo(d * 40 + k * 13, 8); ctx.stroke(); } }
  // round velvety body + head in one plump pear shape
  const body = () => { ctx.moveTo(0, -214); ctx.bezierCurveTo(70, -214, 104, -150, 104, -84); ctx.bezierCurveTo(104, -30, 62, -6, 0, -6); ctx.bezierCurveTo(-62, -6, -104, -30, -104, -84); ctx.bezierCurveTo(-104, -150, -70, -214, 0, -214); ctx.closePath(); };
  aShape(ctx, body, fur);
  ctx.save(); ctx.beginPath(); body(); ctx.clip();
  ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0, -48, 64, 56, 0, 0, ATAU); ctx.fill();   // lighter tummy
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3; ctx.lineCap = 'round';           // velvet sheen
  for (let i = 0; i < 6; i++) { const a = -2.5 + i * 0.22; ctx.beginPath(); ctx.arc(0, -120, 84, a, a + 0.12); ctx.stroke(); }
  ctx.restore();
  // fluffy tuft on top
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [dx, h, c] of [[-12, 20, -0.35], [2, 28, 0], [14, 19, 0.4]]) { ctx.beginPath(); ctx.moveTo(dx * 0.5, -212); ctx.quadraticCurveTo(dx + c * 18, -212 - h * 0.6, dx + c * 24 + 3, -212 - h); ctx.stroke(); }
  // big pink paws: held up at the chest; they scoop in turn when digging, wave a little when singing
  for (const d of [-1, 1]) {
    const sc = dig * Math.sin(t * 12 + (d > 0 ? Math.PI : 0)), wv = (1 - dig) * w * 0.35 * Math.sin(t * 7 + d);
    ctx.save(); ctx.translate(d * 78, -92 + 18 * sl); ctx.rotate(d * (0.15 + 0.5 * sc + wv) - d * 0.7 * sl);
    ctx.scale(1 - 0.2 * sl, 1 - 0.2 * sl); moPaw(ctx, d, pink); ctx.restore();
  }
  // face: tiny happy eyes, rosy cheeks, a short snout with a round pink nose
  const es = st.blink; if (sl > 0.5) st.blink = 1;
  aEyes(ctx, 34, -166, 10, st); st.blink = es;
  aCheeks(ctx, 56, -136, 12);
  aShape(ctx, () => ctx.ellipse(0, -132, 30, 24, 0, 0, ATAU), furD, 5);   // snout
  const nz = 1 + 0.06 * Math.sin(t * 5);
  aShape(ctx, () => ctx.ellipse(0, -142, 19 * nz, 14 * nz, 0, 0, ATAU), pinkD, 4);   // pink nose
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-6, -147, 6, 4, -0.3, 0, ATAU); ctx.fill();
  ctx.strokeStyle = 'rgba(46,51,96,0.6)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';   // whiskers
  for (const d of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 24, -130 + k * 4); ctx.lineTo(d * 62, -134 + k * 12); ctx.stroke(); }
  aMouth(ctx, 0, -101, 7, st.open || 0);
  ctx.restore();
}
const LB_SPOTS = [[-56, -118, 18], [56, -118, 18], [-80, -72, 20], [80, -72, 20], [-46, -30, 18], [46, -30, 18], [0, -78, 15]];   // ladybug spots (animal units): counting order 1..7
function ladybug(ctx, x, y, s, st = {}) {   // round shiny red ladybug with seven black spots, seen from the front: dark head with big ringed eyes, curly antennae, six little legs; st.fly (0..1) opens the wing cases and flaps the wings, st.spots = how many spots show (counting), st.spotGlow(i) glows spot i, st.dx/dy move it, st.sc scales it, st.sleep
  x += st.dx || 0; y += st.dy || 0; s *= st.sc || 1;
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0, sl = st.sleep || 0, fly = st.fly || 0;
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 40 * s); ctx.scale(s, s); ctx.rotate((st.roll || 0) + 0.12 * sl);
  const red = aMix('#EE3B3B', '#B04466', n * 0.45), redD = aMix('#C42A33', '#8E3A5E', n * 0.45), blk = aMix('#2A2638', '#262340', n * 0.3);
  // six little legs under the shell (they patter when it walks or dances)
  ctx.lineCap = 'round';
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
    const bx = d * (34 + i * 26), wig = (w * 0.6 + (st.walk || 0)) * 6 * Math.sin(t * 12 + i * 2 + (d > 0 ? 1 : 0)) * (1 - fly);
    ctx.strokeStyle = A_INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(bx * 0.8, -20); ctx.quadraticCurveTo(bx * 1.05, -8 + wig * 0.3, bx * 1.12 + d * 6, 2 + wig * 0.4 - fly * 14); ctx.stroke();
    ctx.strokeStyle = blk; ctx.lineWidth = 5; ctx.stroke();
  }
  // see-through flying wings behind the shell
  if (fly > 0.02) {
    const fl = Math.sin(t * 40) * 0.35;
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(d * 20, -140); ctx.rotate(d * (0.35 + fl) * fly); ctx.globalAlpha = 0.85 * Math.min(1, fly * 2);
      aShape(ctx, () => ctx.ellipse(d * 92, 40, 104, 46, d * 0.55, 0, ATAU), 'rgba(225,240,255,0.85)', 4);
      ctx.strokeStyle = 'rgba(120,140,190,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(d * 10, 0); ctx.quadraticCurveTo(d * 80, 20, d * 170, 90); ctx.stroke();
      ctx.restore();
    }
  }
  if (fly > 0.02) aShape(ctx, () => ctx.ellipse(0, -92, 74, 88, 0, 0, ATAU), blk);   // dark body under the open wing cases
  // the shell: two shiny red wing cases that swing open when it flies
  const nSp = st.spots ?? 7, sg = st.spotGlow;
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 14, -178); ctx.rotate(-d * 0.6 * fly); ctx.translate(-d * 14, 178);
    const half = () => { ctx.moveTo(0, -192); ctx.ellipse(0, -96, 106, 96, 0, -Math.PI / 2, Math.PI / 2, d < 0); ctx.closePath(); };
    aShape(ctx, half, red);
    ctx.save(); ctx.beginPath(); half(); ctx.clip();
    ctx.fillStyle = redD; ctx.beginPath(); ctx.ellipse(d * 30, -40, 110, 60, 0, 0, ATAU); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;   // soft shade underneath
    LB_SPOTS.forEach(([sx, sy, r], i) => {
      if (i === 6 || Math.sign(sx) !== d) return;
      const k = clamp(nSp - i); if (k <= 0) return;
      const gl = sg ? sg(i) : 0;
      if (gl > 0.01) { ctx.save(); ctx.translate(sx, sy); aGlow(ctx, r * 1.2, '255,230,120', 0.9 * gl); ctx.restore(); }
      ctx.fillStyle = blk; ctx.beginPath(); ctx.arc(sx, sy, r * E.outBack(k) * (1 + 0.18 * gl), 0, ATAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(sx - r * 0.3, sy - r * 0.35, r * 0.3, r * 0.2, -0.5, 0, ATAU); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(d * 52, -158, 22, 11, d * 0.6, 0, ATAU); ctx.fill();   // shine
    ctx.restore();
    ctx.restore();
  }
  // the seventh spot sits on the seam in the middle (hidden while the wing cases are open)
  if (fly < 0.3 && nSp > 6) {
    const [sx, sy, r] = LB_SPOTS[6], k = clamp(nSp - 6), gl = sg ? sg(6) : 0;
    if (gl > 0.01) { ctx.save(); ctx.translate(sx, sy); aGlow(ctx, r * 1.2, '255,230,120', 0.9 * gl); ctx.restore(); }
    ctx.fillStyle = blk; ctx.beginPath(); ctx.arc(sx, sy, r * E.outBack(k) * (1 + 0.18 * gl), 0, ATAU); ctx.fill();
  }
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(0, -2); ctx.globalAlpha = 1 - fly; ctx.stroke(); ctx.globalAlpha = 1;   // the seam
  // antennae with little round tips
  for (const d of [-1, 1]) {
    const sw = 0.1 * Math.sin(t * 3 + d) + 0.22 * w * Math.sin(t * 11 + d) - 0.35 * sl;
    ctx.save(); ctx.translate(d * 20, -236); ctx.rotate(d * (0.32 + sw));
    ctx.strokeStyle = A_INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(d * 4, -26, d * 18, -44); ctx.stroke();
    aShape(ctx, () => ctx.arc(d * 20, -48, 10, 0, ATAU), blk, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(d * 17, -51, 3.5, 0, ATAU); ctx.fill();
    ctx.restore();
  }
  // round dark head with two white patches (like a real ladybug), big ringed eyes, pink cheeks
  ctx.save(); ctx.translate(0, -186); ctx.rotate(0.06 * Math.sin(t * 1.6) * (1 - sl) + 0.1 * (st.look || 0) * (1 - sl));
  aShape(ctx, () => ctx.ellipse(0, 0, 66, 58, 0, 0, ATAU), blk);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 63, 55, 0, 0, ATAU); ctx.clip();
  ctx.fillStyle = aMix('#FFF6EA', '#DCD6EE', n * 0.35); for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 62, 26, 26, 30, d * 0.4, 0, ATAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(-20, -30, 26, 12, -0.3, 0, ATAU); ctx.fill();
  ctx.restore();
  const es = st.blink; if (sl > 0.5) st.blink = 1;
  if ((st.blink || 0) > 0.6) {   // closed eyes: light arcs so they read on the dark head
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 24, -2, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 6; ctx.strokeStyle = '#FFE9F0'; ctx.lineCap = 'round'; ctx.stroke(); }
  } else aEyes(ctx, 24, -6, 12, st, '#FFFFFF');
  st.blink = es;
  aCheeks(ctx, 44, 22, 10, 'rgba(255,120,160,0.75)');
  const o = st.open || 0;
  if (o < 0.08) { ctx.beginPath(); ctx.arc(0, 18, 11, 0.35, Math.PI - 0.35); ctx.lineWidth = 5; ctx.strokeStyle = '#FF9FBF'; ctx.lineCap = 'round'; ctx.stroke(); }
  else {
    const h = 8 * (0.5 + 1.3 * o);
    ctx.beginPath(); ctx.ellipse(0, 24 + h * 0.3, 9, h, 0, 0, ATAU); ctx.fillStyle = '#7A1F3D'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#FF9FBF'; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 24 + h * 0.3, 9, h, 0, 0, ATAU); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, 24 + h, 7, h * 0.5, 0, 0, ATAU); ctx.fillStyle = '#FF7FA3'; ctx.fill(); ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}
// ---- giraffe: gentle young giraffe with soft brown patches, small horns (ossicones), long eyelashes
const GI_PATCH_B = [[-40, -14, 17, 13, 0.3], [-6, -30, 15, 11, -0.2], [30, -10, 18, 13, 0.5], [-28, 18, 14, 10, -0.4], [8, 8, 16, 12, 0.1], [44, 22, 12, 9, 0.2], [-56, 10, 10, 9, 0]];
function giNeck(st) {   // neck length and angle (giraffe units) for the current state: st.stretch (0..1) reaches up, st.lean tips it right (+) / left (-), st.lie lowers it
  const sk = st.stretch || 0, lie = st.lie || 0, sl = st.sleep || 0;
  const L = lerpEl(lerpEl(150, 300, sk), lerpEl(118, 96, sl), lie), a = lerpEl((st.lean || 0) * 0.42 + 0.06 * Math.sin((st.t || 0) * 1.3) * (1 - lie), lerpEl(-0.32, -1.3, sl), lie);
  const by = lerpEl(-176, -84, lie) + 26 * sl * lie;
  return { L, a, bx: 0, by, hx: Math.sin(a) * L, hy: by - Math.cos(a) * L };
}
function giHead(st) { const N = giNeck(st); return [N.hx + Math.sin(N.a) * 34, N.hy - Math.cos(N.a) * 34]; }   // head centre (giraffe units, before s)
function giLeaf(ctx, x, y, r, rot, col = '#7CCB5A') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  aShape(ctx, () => { ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.8, r, 0); ctx.quadraticCurveTo(0, r * 0.8, -r, 0); }, col, 3);
  ctx.strokeStyle = 'rgba(46,51,96,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke();
  ctx.restore();
}
function giraffe(ctx, x, y, s, st = {}) {   // young giraffe seen from the front: four long legs, round body, long neck (st.stretch reaches up, st.lean tips it), head with ossicones, big ears and long eyelashes; st.munch chews, st.leaf = leaf in the mouth, st.lie (0..1) folds the legs and lies down, st.sleep
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, lie = st.lie || 0, sleep = st.sleep || 0;
  ctx.save(); ctx.translate(x, y - hop * 30 * s); ctx.scale(s, s);
  const coat = aMix('#F8C95E', '#B69A86', n * 0.55), coatD = aMix('#E9B24A', '#9C8478', n * 0.55), patch = aMix('#C7783A', '#7E6070', n * 0.5);
  const cream = aMix('#FFEBC0', '#D8CCC8', n * 0.45), hoof = aMix('#6B4A3A', '#4A3E58', n * 0.4), earIn = aMix('#FFB7C5', '#C99CB8', n * 0.5);
  const legH = lerpEl(104, 18, lie), bodyY = -legH - 46;
  // tail with a dark tuft, swishing on the right
  ctx.save(); ctx.translate(58, bodyY - 6); ctx.rotate(0.35 + 0.22 * Math.sin(t * 2.6) * (1 - sleep));
  ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(22, 20, 22, 56); ctx.stroke();
  ctx.strokeStyle = coatD; ctx.lineWidth = 4; ctx.stroke();
  aShape(ctx, () => ctx.ellipse(22, 64, 8, 13, 0, 0, ATAU), hoof, 3); ctx.restore();
  // legs: back pair (darker, behind) then front pair; when lying the legs fold into little knees beside the body
  const leg = (lx, top, h, col, w) => {
    if (h > 26) {
      aShape(ctx, () => ctx.roundRect(lx - w / 2, top, w, h, [8, 8, 6, 6]), col, 5);
      ctx.fillStyle = patch; ctx.beginPath(); ctx.ellipse(lx, top + h * 0.38, w * 0.26, 6, 0, 0, ATAU); ctx.fill();   // knee spot
      aShape(ctx, () => ctx.roundRect(lx - w / 2 - 1, top + h - 14, w + 2, 16, [3, 3, 7, 7]), hoof, 4);
    }
  };
  if (lie < 0.6) { for (const d of [-1, 1]) leg(d * 50, bodyY + 20, -4 - (bodyY + 20) - 8, coatD, 24); for (const d of [-1, 1]) leg(d * 24, bodyY + 24, -(bodyY + 24), coat, 26); }
  else for (const d of [-1, 1]) {   // folded legs: a knee and a hoof peeking out on each side
    aShape(ctx, () => ctx.ellipse(d * 64, -16, 30, 15, d * 0.15, 0, ATAU), coatD, 5);
    aShape(ctx, () => ctx.roundRect(d * 84 - 9, -27, 18, 22, 6), hoof, 4);
  }
  // the neck: a tapering tube from the body to the head, with patches and a little mane
  const N = giNeck(st), ca = Math.cos(N.a), sa = Math.sin(N.a), px = ca, py = sa;   // (px, py) = sideways unit vector
  const w0 = 26, w1 = 17, B = [N.bx, N.by + 14], Tp = [N.hx, N.hy];
  const neckPath = () => { ctx.moveTo(B[0] - px * w0, B[1] - py * w0); ctx.lineTo(Tp[0] - px * w1, Tp[1] - py * w1); ctx.lineTo(Tp[0] + px * w1, Tp[1] + py * w1); ctx.lineTo(B[0] + px * w0, B[1] + py * w0); ctx.closePath(); };
  // mane along the left edge
  ctx.save(); ctx.strokeStyle = A_INK; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(B[0] - px * (w0 - 2) + sa * 12, B[1] - py * (w0 - 2) - ca * 12); ctx.lineTo(Tp[0] - px * (w1 - 2), Tp[1] - py * (w1 - 2)); ctx.stroke();
  ctx.strokeStyle = patch; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
  aShape(ctx, neckPath, coat, 5);
  ctx.save(); ctx.beginPath(); neckPath(); ctx.clip(); ctx.fillStyle = cream; ctx.beginPath(); ctx.moveTo(B[0] - px * 9, B[1] - py * 9); ctx.lineTo(Tp[0] - px * 5, Tp[1] - py * 5); ctx.lineTo(Tp[0] + px * 5, Tp[1] + py * 5); ctx.lineTo(B[0] + px * 9, B[1] + py * 9); ctx.fill();
  ctx.fillStyle = patch; const np = Math.max(2, Math.round(N.L / 46));
  for (let i = 0; i < np; i++) { const u = (i + 0.5) / np, cx = lerpEl(B[0], Tp[0], u), cy = lerpEl(B[1], Tp[1], u), side = i % 2 ? 1 : -1, w = lerpEl(w0, w1, u); ctx.beginPath(); ctx.ellipse(cx + px * side * w * 0.62, cy + py * side * w * 0.62, w * 0.42, 12, N.a + 0.3 * side, 0, ATAU); ctx.fill(); }
  ctx.restore();
  // round body with patches
  const br = 1 + 0.015 * Math.sin(t * 2);
  aShape(ctx, () => ctx.ellipse(0, bodyY, 76 * br, 52, 0, 0, ATAU), coat);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, bodyY, 73 * br, 49, 0, 0, ATAU); ctx.clip();
  ctx.fillStyle = cream; ctx.beginPath(); ctx.ellipse(0, bodyY + 30, 44, 26, 0, 0, ATAU); ctx.fill();
  ctx.fillStyle = patch; for (const [px, py, rx, ry, a] of GI_PATCH_B) { if (Math.abs(px) < 30 && py > 10) continue; ctx.beginPath(); ctx.ellipse(px * 1.2, bodyY + py, rx, ry, a, 0, ATAU); ctx.fill(); }
  ctx.restore();
  // the head
  const chew = st.munch ? Math.max(0, Math.sin(t * 11)) * st.munch : 0;
  ctx.save(); ctx.translate(N.hx + sa * 30, N.hy - ca * 30); ctx.rotate(N.a * 0.5 + 0.05 * Math.sin(t * 1.6) * (1 - lie) + 0.18 * sleep);
  // ossicones (little horns) with dark round tips
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 15, -40); ctx.rotate(d * 0.16);
    aShape(ctx, () => ctx.roundRect(-6, -26, 12, 30, 5), coatD, 4);
    aShape(ctx, () => ctx.arc(0, -28, 9, 0, ATAU), patch, 4); ctx.restore();
  }
  // ears, out to the sides, flicking now and then
  for (const d of [-1, 1]) {
    const fl = 0.12 * Math.max(0, Math.sin(t * 1.7 + d * 2)) ** 8 * (1 - sleep);
    ctx.save(); ctx.translate(d * 36, -24); ctx.rotate(d * (1.15 + fl + 0.25 * sleep));
    aShape(ctx, () => ctx.ellipse(0, -18, 11, 22, 0, 0, ATAU), coat, 4);
    ctx.fillStyle = earIn; ctx.beginPath(); ctx.ellipse(0, -16, 5.5, 14, 0, 0, ATAU); ctx.fill(); ctx.restore();
  }
  aShape(ctx, () => ctx.ellipse(0, -6, 40, 42, 0, 0, ATAU), coat);
  ctx.fillStyle = patch; ctx.beginPath(); ctx.ellipse(-22, -26, 8, 6, 0.4, 0, ATAU); ctx.ellipse(24, -22, 7, 5, -0.3, 0, ATAU); ctx.fill();
  // muzzle (chews with st.munch)
  aShape(ctx, () => ctx.ellipse(0, 24 + chew * 3, 32, 22 + chew * 3, 0, 0, ATAU), cream, 5);
  ctx.fillStyle = hoof; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 11, 17, 4, 3, d * 0.3, 0, ATAU); ctx.fill(); }
  aMouth(ctx, 0, 32 + chew * 4, 8, Math.max(st.open || 0, chew * 0.45));
  if ((st.leaf || 0) > 0.01) { ctx.save(); ctx.translate(16, 38 + chew * 4); ctx.scale(st.leaf, st.leaf); giLeaf(ctx, 14, 0, 16, 0.4 + 0.2 * Math.sin(t * 11)); ctx.restore(); }
  // eyes with long lashes
  const sl = Math.max(sleep > 0.5 ? 1 : 0, st.blink || 0);
  aEyes(ctx, 19, -8, 9, { ...st, blink: sl });
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const d of [-1, 1]) for (const k of [0, 1, 2]) {
    const ex = d * 19, a0 = -Math.PI / 2 + d * (0.35 + k * 0.38), r0 = sl > 0.6 ? 7 : 10.5, oy = sl > 0.6 ? -6 : -9;
    ctx.beginPath(); ctx.moveTo(ex + Math.cos(a0) * r0 * 0.9, oy + 9 - 9 + Math.sin(a0) * r0 * 0.9 + (sl > 0.6 ? 9 : 0)); ctx.lineTo(ex + Math.cos(a0) * (r0 + 7) , oy + Math.sin(a0) * (r0 + 7) + (sl > 0.6 ? 9 : 0)); ctx.stroke();
  }
  aCheeks(ctx, 28, 8, 8);
  ctx.restore();
  ctx.restore();
}
function lerpEl(a, b, k) { return a + (b - a) * k; }
function whFluke(ctx, col, sw) {   // humpback tail flukes, notch at (0, 0), lobes spread up and out
  aShape(ctx, () => { ctx.moveTo(0, 6); ctx.bezierCurveTo(-18, -8, -52, -30, -78, -26); ctx.bezierCurveTo(-66, -10, -40, 10, -8, 18); ctx.quadraticCurveTo(0, 22, 8, 18); ctx.bezierCurveTo(40, 10, 66, -10, 78, -26); ctx.bezierCurveTo(52, -30, 18, -8, 0, 6); ctx.closePath(); }, col, sw);
}
function whale(ctx, x, y, s, st = {}) {   // small round blue baby humpback whale in the sea, facing left, seen 3/4 from the front: y = water line; long white flippers, throat grooves, little head bumps, tail flukes up behind; st.spout = water spout, st.rock tilts it on the waves, st.mama = bigger grown-up colours, st.flip faces right, st.sleep
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0, sleep = st.sleep || 0, hop = st.hop || 0, mama = st.mama ? 1 : 0;
  const skin = aMix(mama ? '#4F86CF' : '#6FB0EE', mama ? '#3D5FA8' : '#5878C8', n * 0.55), skinD = aMix(mama ? '#3A6CB4' : '#4E92DA', mama ? '#2E4A8E' : '#4060AE', n * 0.55);
  const belly = aMix('#E4F4FF', '#BFCBEE', n * 0.5), fin = aMix('#D6EEFF', '#A9B9E6', n * 0.5);
  const water = aMix('#3FA9DD', '#22357A', n * 0.75), waterL = aMix('#8FD6F5', '#4A5FA8', n * 0.7);
  const rock = (st.rock || 0) + 0.04 * Math.sin(t * 1.6) + 0.05 * sleep;
  ctx.save(); ctx.translate(x + (st.dx || 0) * s, y - hop * 26 * s); ctx.scale(s * (st.flip ? -1 : 1), s); ctx.rotate(rock);
  // tail stock rising out of the water behind, flukes swishing up
  const sw = 0.18 * Math.sin(t * 1.8 + 0.6) * (1 - 0.6 * sleep);
  aShape(ctx, () => { ctx.moveTo(118, 8); ctx.quadraticCurveTo(206, 6, 238, -62); ctx.lineTo(258, -52); ctx.quadraticCurveTo(232, 28, 124, 38); ctx.closePath(); }, skinD, 5);
  ctx.save(); ctx.translate(248, -60); ctx.rotate(-0.35 + sw); whFluke(ctx, skinD, 5); ctx.restore();
  // far flipper (behind the body)
  ctx.save(); ctx.translate(96, -46); ctx.rotate(-0.5 - 0.25 * w * Math.sin(t * 6 + 1)); aShape(ctx, () => ctx.ellipse(34, 8, 46, 15, 0.35, 0, ATAU), fin, 5); ctx.restore();
  // body: a big round head-and-back rising out of the water
  const body = () => { ctx.moveTo(-156, 30); ctx.bezierCurveTo(-176, -70, -128, -204, -12, -208); ctx.bezierCurveTo(96, -212, 156, -126, 150, -30); ctx.lineTo(148, 30); ctx.closePath(); };
  aShape(ctx, body, skin);
  ctx.save(); ctx.beginPath(); body(); ctx.clip();
  // pale throat with grooves
  ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(-44, 2, 118, 64, -0.05, 0, ATAU); ctx.fill();
  ctx.strokeStyle = aMix('#A9CBEB', '#8090C8', n * 0.5); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-138 + i * 6, -14 + i * 13); ctx.quadraticCurveTo(-40, -4 + i * 15, 48 - i * 8, -18 + i * 13); ctx.stroke(); }
  // shine on the head
  ctx.fillStyle = 'rgba(255,255,255,0.33)'; ctx.beginPath(); ctx.ellipse(-30, -182, 46, 14, -0.12, 0, ATAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); body(); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.lineJoin = 'round'; ctx.stroke();
  // little knobbly bumps on the head (humpbacks have them)
  for (const [bx, by, br] of [[-108, -150, 7], [-84, -176, 8], [-54, -192, 7], [-120, -122, 6], [-26, -200, 6]]) aShape(ctx, () => ctx.arc(bx, by, br, 0, ATAU), skinD, 3);
  // blowhole
  ctx.fillStyle = A_INK; ctx.beginPath(); ctx.ellipse(10, -204, 9, 4, 0.05, 0, ATAU); ctx.fill();
  // face
  const sl = Math.max(sleep > 0.5 ? 1 : 0, st.blink || 0);
  ctx.save(); ctx.translate(-62, -116); aEyes(ctx, 34, 0, mama ? 12 : 14, { ...st, blink: sl });
  if (mama) { ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { const a = -2.2 + k * 0.4 + (d > 0 ? 0 : 0); ctx.beginPath(); ctx.moveTo(d * 34 + Math.cos(a) * 14 * d, Math.sin(a) * 14 - 2); ctx.lineTo(d * 34 + Math.cos(a) * 22 * d, Math.sin(a) * 22 - 4); ctx.stroke(); } }
  aCheeks(ctx, 54, 26, 12); ctx.restore();
  aMouth(ctx, -62, -76, mama ? 18 : 20, st.open || 0);
  // near flipper: long and pale, waves hello
  ctx.save(); ctx.translate(-118, -34); ctx.rotate(0.55 - 1.0 * w * (0.6 + 0.4 * Math.sin(t * 9)) + 0.08 * Math.sin(t * 2)); aShape(ctx, () => ctx.ellipse(-30, 30, 17, 54, 0.6, 0, ATAU), fin, 5);
  ctx.fillStyle = aMix('#B9DBF5', '#8E9FD6', n * 0.5); for (const [px, py] of [[-46, 52], [-30, 30], [-16, 10]]) { ctx.beginPath(); ctx.arc(px, py, 4, 0, ATAU); ctx.fill(); }
  ctx.restore();
  // water spout from the blowhole
  const sp = st.spout || 0;
  if (sp > 0.01) {
    ctx.save(); ctx.translate(10, -210); ctx.globalAlpha = Math.min(1, sp * 1.5);
    const h = 100 * sp;
    aShape(ctx, () => { ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-4, -h * 0.6, -10, -h); ctx.lineTo(10, -h); ctx.quadraticCurveTo(4, -h * 0.6, 8, 0); ctx.closePath(); }, waterL, 3.5);
    for (const [dx, dy, r] of [[-28, -h - 6, 15], [0, -h - 18, 18], [28, -h - 6, 15], [-44, -h + 18, 10], [44, -h + 18, 10]]) aShape(ctx, () => ctx.arc(dx * (0.6 + 0.4 * sp), dy, Math.max(0.5, r * sp), 0, ATAU), waterL, 3.5);
    ctx.restore();
  }
  ctx.restore();
  // waves in front at the water line (they stay level)
  ctx.save(); ctx.translate(x + (st.dx || 0) * s, y); ctx.scale(s, s);
  const crest = () => { ctx.moveTo(-190, 16); for (let i = 0; i < 9; i++) { const xx = -190 + i * 420 / 9, yy = (i === 8 ? 16 : -2 + 6 * Math.sin(t * 2.4 + (i + 1) * 1.3)); ctx.quadraticCurveTo(xx + 210 / 9, -16 + 5 * Math.sin(t * 2.4 + i * 1.3), xx + 420 / 9, yy); } };
  const wg = ctx.createLinearGradient(0, -10, 0, 80); wg.addColorStop(0, water); wg.addColorStop(0.55, water); wg.addColorStop(1, 'rgba(63,169,221,0)');
  ctx.beginPath(); crest(); ctx.quadraticCurveTo(20, 100, -190, 16); ctx.closePath(); ctx.fillStyle = wg; ctx.fill();
  ctx.beginPath(); crest(); ctx.lineWidth = 5; ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); crest(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke();
  ctx.strokeStyle = waterL; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const xx = -130 + i * 70 + 10 * Math.sin(t * 1.3 + i); ctx.beginPath(); ctx.moveTo(xx, 24 + (i % 2) * 8); ctx.lineTo(xx + 30, 24 + (i % 2) * 8); ctx.stroke(); }
  ctx.restore();
}
function roSickle(ctx, len, bend, col, w) {   // one long arched tail feather, root at (0, 0), curling up and over to the right
  aShape(ctx, () => { ctx.moveTo(-w * 0.5, 0); ctx.bezierCurveTo(-w * 0.6, -len * 0.7, len * 0.35 * bend, -len * 1.05, len * 0.62 * bend, -len * 0.55); ctx.bezierCurveTo(len * 0.7 * bend, -len * 0.4, len * 0.62 * bend, -len * 0.28, len * 0.55 * bend - w * 0.2, -len * 0.42); ctx.bezierCurveTo(len * 0.3 * bend, -len * 0.82, w * 0.4, -len * 0.62, w * 0.5, 0); ctx.closePath(); }, col, 4.5);
}
function roClock(ctx, r, k, ang, t, n) {   // the body clock on the rooster's tummy: a glowing round face, a little sun at twelve, spinning hands
  if (k <= 0.01) return;
  ctx.save(); ctx.scale(k, k);
  aGlow(ctx, r * 1.1, '255,214,110', 0.6 * Math.min(1, k));
  aShape(ctx, () => ctx.arc(0, 0, r, 0, ATAU), aMix('#FFF6D8', '#E8E2FF', n * 0.4), 5);
  ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.lineWidth = 3.5;
  for (let i = 1; i < 12; i++) { if (i % 3) continue; const a = i * ATAU / 12; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.72, -Math.cos(a) * r * 0.72); ctx.lineTo(Math.sin(a) * r * 0.86, -Math.cos(a) * r * 0.86); ctx.stroke(); }
  // a tiny sun in place of the twelve
  ctx.save(); ctx.translate(0, -r * 0.66); ctx.fillStyle = '#FFB830'; ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, ATAU); ctx.fill();
  ctx.strokeStyle = '#FFB830'; ctx.lineWidth = 2.5; for (let i = 0; i < 8; i++) { const a = i * ATAU / 8 + t; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.19, Math.sin(a) * r * 0.19); ctx.lineTo(Math.cos(a) * r * 0.27, Math.sin(a) * r * 0.27); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang / 12) * r * 0.42, -Math.cos(ang / 12) * r * 0.42); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang) * r * 0.62, -Math.cos(ang) * r * 0.62); ctx.stroke();
  ctx.fillStyle = '#E8383D'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, ATAU); ctx.fill();
  ctx.restore();
}
function rooster(ctx, x, y, s, st = {}) {   // little cheerful rooster seen from the front: golden body, red comb and wattles, rainbow sickle tail; st.crow (0..1) puffs up and crows (head back, wings up), st.clock = body clock on the tummy (st.clockA = hand angle), st.sit (0..1) perches with tucked legs, st.dx/dy move it, st.sleep
  x += st.dx || 0; y += st.dy || 0; s *= st.sc || 1;
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0, sit = st.sit || 0, sl = st.sleep || 0, cr = st.crow || 0;
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 44 * s); ctx.scale(s, s); ctx.rotate((st.roll || 0) + 0.08 * sl);
  const body = aMix('#F7B24A', '#9C7A8E', n * 0.45), chest = aMix('#FFD98A', '#C8B4C8', n * 0.42), wing = aMix('#D9742E', '#7A5470', n * 0.45), hack = aMix('#F0882C', '#8E5E78', n * 0.45);
  const red = aMix('#E8383D', '#A8406A', n * 0.4), leg = aMix('#FFB21E', '#C49060', n * 0.4);
  // sturdy legs + three toes forward and one back (tucked when perched)
  if (sit < 0.5) {
    ctx.lineCap = 'round';
    for (const d of [-1, 1]) {
      ctx.strokeStyle = A_INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(d * 24, -40); ctx.lineTo(d * 26, -2); ctx.stroke();
      ctx.lineWidth = 9; for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(d * 26, -2); ctx.lineTo(d * 26 + Math.sin(a) * 22 - d * 3, 2 + Math.cos(a) * 2); ctx.stroke(); }
      ctx.strokeStyle = leg; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(d * 24, -38); ctx.lineTo(d * 26, -3); ctx.stroke();
      ctx.lineWidth = 4; for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(d * 26, -2); ctx.lineTo(d * 26 + Math.sin(a) * 21 - d * 3, 2 + Math.cos(a) * 2); ctx.stroke(); }
    }
  }
  ctx.translate(0, sit * 10); ctx.scale(1 + 0.05 * sit + 0.04 * cr, 1 - 0.06 * sit + 0.03 * cr);
  // rainbow sickle tail, rising behind the body on the right; it fans up when crowing
  ctx.save(); ctx.translate(46, -110); ctx.rotate(-0.12 + 0.06 * Math.sin(t * 2.1) - 0.22 * cr + 0.1 * sl);
  const TAILC = [['#2E9C6E', 142, 1.0], ['#3FB7C8', 128, 1.12], ['#4A72D8', 118, 1.25], ['#F2913A', 104, 1.35], ['#FFC53D', 90, 1.45]];
  TAILC.forEach(([c, len, b], i) => { ctx.save(); ctx.rotate(-0.55 + i * 0.26 + 0.05 * Math.sin(t * 2.4 + i) + 0.15 * w * Math.sin(t * 8 + i)); roSickle(ctx, len, b, aMix(c, '#5A4E78', n * 0.45), 24); ctx.restore(); });
  ctx.restore();
  // wings at the sides: they spread up and out to crow and flap on wave
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 74, -122); ctx.rotate(d * (0.1 + 1.05 * cr + 0.9 * w * Math.abs(Math.sin(t * 10 + d))));
    aShape(ctx, () => ctx.ellipse(d * 12, 38, 30, 60, d * 0.2, 0, ATAU), wing, 5);
    ctx.strokeStyle = 'rgba(46,51,96,0.4)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const k of [0, 16, 32]) { ctx.beginPath(); ctx.moveTo(d * (2 + k * 0.2), 46 + k); ctx.quadraticCurveTo(d * 16, 62 + k, d * 30, 54 + k); ctx.stroke(); }
    ctx.restore();
  }
  // plump body with a light chest
  aShape(ctx, () => ctx.ellipse(0, -100, 84, 92, 0, 0, ATAU), body);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -100, 81, 89, 0, 0, ATAU); ctx.clip();
  ctx.fillStyle = chest; ctx.beginPath(); ctx.ellipse(0, -60, 58, 66, 0, 0, ATAU); ctx.fill();
  ctx.strokeStyle = 'rgba(200,120,40,0.35)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const fx = -36 + i * 18, fy = -36 + (i % 2) * 18; ctx.beginPath(); ctx.arc(fx, fy, 8, 0.25, Math.PI - 0.25); ctx.stroke(); }
  ctx.restore();
  if (st.clock) { ctx.save(); ctx.translate(0, -72); roClock(ctx, 38, st.clock, st.clockA || 0, t, n); ctx.restore(); }
  // head: tips back a little when crowing
  ctx.save(); ctx.translate(0, -150); ctx.rotate(0.06 * Math.sin(t * 1.7) * (1 - cr) * (1 - sl)); ctx.translate(0, -14 * cr + 6 * sl); ctx.scale(1, 1 - 0.04 * cr);
  // hackle collar: a ring of soft rounded neck feathers peeking out round the head
  aShape(ctx, () => { const N = 14; for (let i = 0; i <= N; i++) { const a = Math.PI * 0.92 - (i / N) * Math.PI * 1.84 + Math.PI / 2, r0 = 58, cx = Math.sin(a) * r0, cy = -34 + Math.cos(a) * r0 * 0.9; if (i === 0) ctx.moveTo(cx, cy); else { const am = a + Math.PI * 1.84 / N / 2; ctx.quadraticCurveTo(Math.sin(am) * (r0 + 20), -34 + Math.cos(am) * (r0 + 20) * 0.9, cx, cy); } } ctx.closePath(); }, hack, 4.5);
  aShape(ctx, () => ctx.arc(0, -40, 56, 0, ATAU), body);
  // red comb with five round lobes on top
  ctx.save(); ctx.translate(0, -92); ctx.rotate(0.05 * Math.sin(t * 3) + 0.12 * cr * Math.sin(t * 14));
  aShape(ctx, () => { ctx.moveTo(-34, 8); for (const [cx, cy, r] of [[-26, -6, 13], [-13, -22, 15], [2, -30, 16], [17, -22, 14], [29, -6, 12]]) ctx.arc(cx, cy, r, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(34, 10); ctx.closePath(); }, red, 5);
  ctx.restore();
  // face
  const ey = -46;
  if (sl > 0.5 || cr > 0.55) {   // closed: asleep, or happy squint while crowing
    ctx.strokeStyle = A_INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const d of [-1, 1]) { ctx.beginPath(); if (sl > 0.5) ctx.arc(d * 23, ey + 2, 10, Math.PI * 0.15, Math.PI * 0.85); else ctx.arc(d * 23, ey + 6, 10, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  } else aEyes(ctx, 23, ey, 12, st);
  aCheeks(ctx, 38, -22, 10);
  const o = Math.max(st.open || 0, cr);
  // wattles under the beak
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 7, -10 + 12 * o, 7, 11, d * 0.2, 0, ATAU), red, 3.5);
  if (o > 0.08) aShape(ctx, () => { ctx.moveTo(-15, -30); ctx.lineTo(15, -30); ctx.lineTo(0, -16 + 26 * o); ctx.closePath(); }, '#7A1F3D', 3);   // open beak inside
  aShape(ctx, () => { ctx.moveTo(-13, -29 + 15 * o); ctx.quadraticCurveTo(0, -27 + 15 * o, 13, -29 + 15 * o); ctx.quadraticCurveTo(4, -16 + 20 * o, 0, -14 + 20 * o); ctx.quadraticCurveTo(-4, -16 + 20 * o, -13, -29 + 15 * o); ctx.closePath(); }, aMix('#F2A12E', '#C08A50', n * 0.4), 4);   // lower beak drops with the voice
  aShape(ctx, () => { ctx.moveTo(-18, -40); ctx.quadraticCurveTo(0, -46, 18, -40); ctx.quadraticCurveTo(6, -26, 0, -20); ctx.quadraticCurveTo(-6, -26, -18, -40); ctx.closePath(); }, aMix('#FFC23D', '#D0A060', n * 0.4), 4);   // upper beak
  ctx.restore();
  ctx.restore();
}
function prog01(x, a, b) { return Math.min(1, Math.max(0, (x - a) / (b - a))); }
function btWing(ctx, d, col, bone, fold) {   // one soft bat wing, root at the shoulder (0, 0): a rounded sail with three finger bones and a scalloped lower edge; fold (0..1) tucks it in
  const sx = 1 - 0.62 * fold;
  ctx.save(); ctx.scale(d * sx, 1);
  const P = [[0, -6], [62, -58], [150, -66], [176, -30], [150, 22], [104, 44], [56, 46], [14, 34]];
  aShape(ctx, () => {
    ctx.moveTo(0, -10); ctx.quadraticCurveTo(54, -78, 150, -68); ctx.quadraticCurveTo(178, -58, 178, -30);
    ctx.quadraticCurveTo(160, -8, 152, 24); ctx.quadraticCurveTo(130, 14, 106, 44); ctx.quadraticCurveTo(84, 26, 58, 48); ctx.quadraticCurveTo(36, 28, 10, 36); ctx.closePath();
  }, col, 5);
  ctx.strokeStyle = bone; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const [bx, by] of [[176, -30], [152, 24], [106, 44], [58, 48]]) { ctx.beginPath(); ctx.moveTo(8, -6); ctx.quadraticCurveTo(bx * 0.5, by * 0.5 - 22, bx, by); ctx.stroke(); }
  aShape(ctx, () => ctx.arc(150, -68, 7, 0, ATAU), bone, 3);   // little thumb claw at the top of the wing
  ctx.restore();
}
function batLamp(ctx, t, beam) {   // a tiny head-lamp on a strap (the bat's guess), centred at (0, 0)
  if (beam > 0.01) { ctx.save(); ctx.globalAlpha *= beam; const g = ctx.createLinearGradient(0, 0, -260, 40); g.addColorStop(0, 'rgba(255,245,170,0.85)'); g.addColorStop(1, 'rgba(255,245,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(-260, -70); ctx.lineTo(-260, 110); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(0, 4, 72, 12, 0, 0, ATAU), '#4A7BD8', 4);
  aShape(ctx, () => ctx.roundRect(-22, -20, 44, 36, 10), '#FFD84A', 4);
  aShape(ctx, () => ctx.arc(0, -2, 11, 0, ATAU), '#FFFBE0', 3);
}
function bat(ctx, x, y, s, st = {}) {   // tiny friendly brown bat seen from the front: round fuzzy body, big round ears, soft purple wings; (x, y) = feet. st.fly (0..1) spreads + flaps the wings, st.flap = flap phase speed, st.hang (0..1) turns it upside down (hanging by the feet from a branch), st.wrap (0..1) wraps the wings round it, st.squeak (0..1) opens the mouth for a squeak, st.earGlow lights the ears (hearing the echo), st.lamp / st.glasses (the guess), st.dx/dy move it, st.sc scales it, st.sleep
  x += st.dx || 0; y += st.dy || 0; s *= st.sc || 1;
  const t = st.t || 0, n = st.night || 0, fly = st.fly || 0, hang = st.hang || 0, wrap = st.wrap || 0, sl = st.sleep || 0, sq = st.squeak || 0;
  const fur = aMix('#9A6A4A', '#7A6078', n * 0.4), dark = aMix('#6E4A36', '#54465E', n * 0.4), belly = aMix('#E8C39A', '#BFA8B8', n * 0.4);
  const wing = aMix('#7E5A8C', '#5C4C7E', n * 0.35), bone = aMix('#5A3A66', '#3E3460', n * 0.3), pink = aMix('#FF9FB8', '#D98AAE', n * 0.35);
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 40 * s); ctx.rotate(Math.PI * hang + (st.roll || 0)); ctx.scale(s, s);
  // little hooked feet (the bat holds the branch with them when it hangs)
  ctx.strokeStyle = A_INK; ctx.lineCap = 'round'; ctx.lineWidth = 7;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 18, -26); ctx.lineTo(d * 16, -4); ctx.stroke(); ctx.lineWidth = 5; for (const k of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(d * 16 + k, -4); ctx.quadraticCurveTo(d * 16 + k, 4, d * 16 + k - d * 5, 4); ctx.stroke(); } ctx.lineWidth = 7; }
  // wings behind: flap while flying, rest half open, fold when wrapped
  const fl = fly * Math.sin(t * (st.flap || 9));
  for (const d of [-1, 1]) {
    ctx.save(); ctx.globalAlpha *= 1 - prog01(wrap, 0.45, 0.8); ctx.translate(d * 52, -118); ctx.rotate(d * (-0.15 * fly + (0.55 * fl) + 0.5 * (1 - fly) * (1 - wrap) + 0.9 * wrap)); ctx.scale(1, 1 - 0.22 * Math.max(0, fl));
    btWing(ctx, d, wing, bone, Math.max(0.35 * (1 - fly), wrap));
    ctx.restore();
  }
  // round fuzzy body with a light tummy
  aShape(ctx, () => ctx.ellipse(0, -82, 64, 62, 0, 0, ATAU), fur);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -82, 61, 59, 0, 0, ATAU); ctx.clip();
  ctx.fillStyle = belly; ctx.beginPath(); ctx.moveTo(-40, -110); for (let i = 0; i <= 8; i++) ctx.lineTo(-40 + i * 10, -110 + (i % 2 ? -8 : 0)); ctx.lineTo(40, -60); ctx.quadraticCurveTo(0, -10, -40, -60); ctx.closePath(); ctx.fill();
  ctx.restore();
  // big round ears (pink inside); they perk up and glow when the echo comes back
  const eg = st.earGlow || 0;
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 44, -196); ctx.rotate(d * (0.32 - 0.12 * eg) + 0.05 * Math.sin(t * 2.3 + d) * (1 - sl));
    if (eg > 0.01) aGlow(ctx, 46, '255,236,140', 0.7 * eg);
    aShape(ctx, () => ctx.ellipse(0, -30, 34, 54, 0, 0, ATAU), fur);
    aShape(ctx, () => ctx.ellipse(0, -24, 20, 38, 0, 0, ATAU), aMix(n > 0.5 && eg < 0.01 ? '#D98AAE' : '#FF9FB8', '#FFE98A', eg * 0.6), 3.5);
    ctx.restore();
  }
  // head
  aShape(ctx, () => ctx.ellipse(0, -168, 72, 62, 0, 0, ATAU), fur);
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-14, -228); ctx.quadraticCurveTo(0, -246, 6, -229); ctx.quadraticCurveTo(14, -240, 18, -226); ctx.closePath(); ctx.fill();   // fluffy tuft
  // face: eyes, cheeks, a small pink snout, mouth with two tiny white fangs
  if (sl > 0.5) { const b = st.blink; st.blink = 1; aEyes(ctx, 28, -176, 13, st); st.blink = b; } else aEyes(ctx, 28, -176, 13, st);
  if (st.glasses) { ctx.save(); ctx.strokeStyle = A_INK; ctx.lineWidth = 5; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 28, -176, 22, 0, ATAU); ctx.fillStyle = 'rgba(200,235,255,0.35)'; ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-7, -178); ctx.quadraticCurveTo(0, -184, 7, -178); ctx.stroke(); ctx.restore(); }
  aCheeks(ctx, 48, -148, 11);
  aShape(ctx, () => ctx.ellipse(0, -158, 13, 9, 0, 0, ATAU), pink, 3.5);
  ctx.fillStyle = A_INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 5, -159, 2.6, 0, ATAU); ctx.fill(); }
  const o = Math.max(st.open || 0, sq);
  aMouth(ctx, 0, -138, 10, o);
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = A_INK; ctx.lineWidth = 2.5;
  for (const d of [-1, 1]) { const fy = o > 0.08 ? -138 + 10 * 0.2 : -141; ctx.beginPath(); ctx.moveTo(d * 9 - 3, fy); ctx.lineTo(d * 9 + 3, fy); ctx.lineTo(d * 9, fy + 7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (st.lamp) { ctx.save(); ctx.translate(0, -212); ctx.scale(st.lamp, st.lamp); batLamp(ctx, t, st.beam || 0); ctx.restore(); }
  // wrapped wings: two soft panels close over the tummy like a blanket (face stays out)
  if (wrap > 0.01) {
    for (const d of [-1, 1]) {
      ctx.save(); ctx.globalAlpha *= clamp((wrap - 0.1) / 0.5);
      const cx = d * lerpA(110, 4, E.inOutSine(wrap));
      aShape(ctx, () => { ctx.moveTo(d * 70, -150); ctx.quadraticCurveTo(cx + d * 30, -150, cx, -132); ctx.quadraticCurveTo(cx - d * 8, -70, cx + d * 6, -18); ctx.quadraticCurveTo(d * 40, -2, d * 66, -30); ctx.quadraticCurveTo(d * 82, -90, d * 70, -150); ctx.closePath(); }, wing, 5);
      ctx.strokeStyle = bone; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(d * 64, -140); ctx.quadraticCurveTo(d * 40, -80, cx + d * 10, -30); ctx.stroke();
      aShape(ctx, () => ctx.arc(d * 66, -150, 6, 0, ATAU), bone, 3);
      ctx.restore();
    }
  }
  ctx.restore();
}

function shCurls(ctx, list, col, a) {   // little spiral curls drawn on the wool
  if (a <= 0.02) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [cx, cy, r] of list) { ctx.beginPath(); ctx.arc(cx, cy, r, 0.4, Math.PI * 1.75); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + r * 0.25, cy - r * 0.05, r * 0.42, Math.PI * 1.6, Math.PI * 0.7); ctx.stroke(); }
  ctx.restore();
}
function sheep(ctx, x, y, s, st = {}) {   // round fluffy sheep seen from the front: a big cloud of curly cream wool, sideways ears, peach face under a woolly fringe, blue ribbon with a little gold bell; st.shorn (0..1) = after the gentle haircut (slim pink-cream body, short fleece), st.lie (0..1) folds the legs and lies down, st.hug (0..1) squeezes happily, st.dx/dy move it, st.sleep
  const t = st.t || 0, n = st.night || 0, hop = st.hop || 0, w = st.wave || 0, sh = Math.min(1, Math.max(0, st.shorn || 0)), lie = Math.min(1, Math.max(0, st.lie || 0)), hug = st.hug || 0;
  ctx.save(); ctx.translate(x + (st.dx || 0) * 1, y + (st.dy || 0) - hop * 44 * s); ctx.scale(s * (st.sc || 1), s * (st.sc || 1));
  const squash = 1 + 0.05 * Math.sin(hop * Math.PI) - 0.04 * hug; ctx.scale(1 / squash + 0.04 * hug, squash);
  const wool = aMix('#FFF9EE', '#D9D8EE', n * 0.55), woolS = aMix('#EADFCB', '#B9B6D6', n * 0.5);
  const skin = aMix('#FBE0D4', '#D7C6D6', n * 0.45), skinS = aMix('#EBC4B6', '#B9A6C0', n * 0.45);
  const face = aMix('#F6DCC8', '#D8C6D2', n * 0.4), leg = aMix('#6B5E74', '#4A4062', n * 0.4), pink = '#FFA4BE';
  const puffs = (list, fill, lw) => {
    ctx.fillStyle = A_INK; for (const [px, py, r] of list) { if (r < 2) continue; ctx.beginPath(); ctx.arc(px, py, r + lw / 2, 0, ATAU); ctx.fill(); }
    ctx.fillStyle = fill; for (const [px, py, r] of list) { if (r < 2) continue; ctx.beginPath(); ctx.arc(px, py, Math.max(0.5, r - lw / 2), 0, ATAU); ctx.fill(); }
  };
  const by = -120 + 52 * lie;   // body centre drops when it lies down
  // four short legs with dark hooves; they fold away when it lies down
  for (const [dx, h] of [[-20, 50], [20, 50], [-54, 56], [54, 56]]) {
    const hh = h * (1 - lie);
    if (hh < 6) continue;
    aShape(ctx, () => ctx.roundRect(dx - 11, -hh - 2, 22, hh - 2, 9), leg, 5);
    aShape(ctx, () => ctx.ellipse(dx, -6, 14, 8, 0, 0, ATAU), aMix('#3E3550', '#2E2846', n * 0.4), 4);
  }
  // the shorn body underneath: a slim pink-cream oval with short fleece stipple (hidden under the wool when fluffy)
  const br = 1 + 0.018 * Math.sin(t * 2.2);
  if (sh > 0.02) {
    aShape(ctx, () => ctx.ellipse(0, by + 6, 84 * br, 54, 0, 0, ATAU), skin, 6);
    ctx.save(); ctx.globalAlpha *= prog01(sh, 0.4, 1); ctx.fillStyle = skinS;
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, rr = 70 * Math.sqrt((i + 0.5) / 26); ctx.beginPath(); ctx.arc(Math.cos(a) * rr * 1.05, by + 6 + Math.sin(a) * rr * 0.62, 3.2, 0, ATAU); ctx.fill(); }
    ctx.restore();
  }
  // the woolly coat: a cloud of curly puffs that breathes; it shrinks away with the haircut
  const k = 1 - sh;
  if (k > 0.02) {
    const body = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * ATAU, o = ((i * 7) % 16) / 16, ki = 1 - Math.min(1, Math.max(0, (sh - o * 0.6) / 0.4)); body.push([Math.cos(a) * (98 - 12 * sh) * br, by + Math.sin(a) * (52 - 6 * sh), (34 + 6 * ((i * 5) % 3) / 2) * ki]); }
    body.push([0, by, 74 * Math.max(0, 1 - sh * 1.4)]);
    puffs(body, wool, 12);
    shCurls(ctx, [[-62, by + 22, 11], [-18, by + 34, 10], [30, by + 28, 11], [70, by + 6, 10], [-80, by - 14, 9], [52, by - 26, 9], [-34, by - 10, 9], [10, by + 4, 8]].map(([a, b, r]) => [a * (1 - 0.1 * sh), b, r * k]), woolS, prog01(k, 0.3, 1));
  }
  // a little tail puff on the right
  puffs([[96 - 10 * sh, by - 34, 16 * (1 - 0.35 * sh)]], sh > 0.5 ? skin : wool, 9);
  // head group (tilts a little; leans when asleep)
  ctx.save();
  const hx = 0, hy = by - 52;
  ctx.translate(hx, hy); ctx.rotate(0.05 * Math.sin(t * 1.3) + 0.12 * (st.sleep || 0) + 0.06 * hug * Math.sin(t * 9)); ctx.translate(-hx, -hy);
  // sideways ears that flick on wave
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 50, hy - 6); ctx.rotate(d * (0.18 + 0.08 * Math.sin(t * 2.4 + d) + 0.4 * w * Math.sin(t * 11 + d) + 0.3 * (st.sleep || 0)));
    aShape(ctx, () => ctx.ellipse(d * 34, 4, 36, 16, 0, 0, ATAU), face, 5);
    ctx.fillStyle = pink; ctx.beginPath(); ctx.ellipse(d * 36, 5, 22, 7, 0, 0, ATAU); ctx.fill(); ctx.restore();
  }
  // face: a soft peach oval, a little longer than round
  aShape(ctx, () => ctx.ellipse(hx, hy, 56, 60, 0, 0, ATAU), face);
  // blue ribbon with a little gold bell under the chin
  ctx.save(); ctx.translate(hx, hy + 56);
  aShape(ctx, () => { ctx.moveTo(-40, -6); ctx.quadraticCurveTo(0, 12, 40, -6); ctx.lineTo(38, 6); ctx.quadraticCurveTo(0, 24, -38, 6); ctx.closePath(); }, aMix('#5DA9FF', '#4C6FC8', n * 0.4), 4);
  const bs = 0.12 * Math.sin(t * 3.4) + 0.3 * hug * Math.sin(t * 12) + 0.2 * hop;
  ctx.translate(0, 14); ctx.rotate(bs);
  aShape(ctx, () => { ctx.moveTo(-13, 18); ctx.quadraticCurveTo(-14, 0, 0, -2); ctx.quadraticCurveTo(14, 0, 13, 18); ctx.closePath(); }, aMix('#FFD23F', '#E8C15A', n * 0.3), 4);
  ctx.fillStyle = A_INK; ctx.beginPath(); ctx.arc(0, 18, 4, 0, ATAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-5, 7, 3, 0, ATAU); ctx.fill();
  ctx.restore();
  aEyes(ctx, 22, hy + 4, 12, st);
  aCheeks(ctx, 38, hy + 26, 10);
  // little muzzle: pink nose + mouth
  aShape(ctx, () => { ctx.moveTo(-9, hy + 22); ctx.quadraticCurveTo(0, hy + 17, 9, hy + 22); ctx.quadraticCurveTo(4, hy + 31, 0, hy + 32); ctx.quadraticCurveTo(-4, hy + 31, -9, hy + 22); }, '#FF8FAE', 3);
  aMouth(ctx, hx, hy + 44, 7, st.open || 0);
  // woolly fringe on top of the head (stays fluffy after the haircut), bouncing a little
  const tb = 3 * Math.sin(t * 3) + 7 * w * Math.max(0, Math.sin(t * 9)) + 10 * hop;
  puffs([[-40, hy - 46, 20], [-18, hy - 60 - tb * 0.6, 24], [10, hy - 64 - tb, 26], [36, hy - 50 - tb * 0.5, 21], [-28, hy - 34, 16], [2, hy - 38, 18], [28, hy - 34, 15]], wool, 10);
  shCurls(ctx, [[-16, hy - 60 - tb * 0.6, 9], [12, hy - 66 - tb, 10], [36, hy - 50 - tb * 0.5, 8]], woolS, 1);
  ctx.restore();
  ctx.restore();
}
function bdTail(ctx, col, bar, n) {   // the cocked-up wren tail: one long rounded feather fan, root at (0, 0), pointing up
  aShape(ctx, () => { ctx.moveTo(-16, 6); ctx.bezierCurveTo(-30, -50, -26, -110, -6, -136); ctx.quadraticCurveTo(14, -150, 30, -132); ctx.bezierCurveTo(40, -100, 30, -40, 16, 8); ctx.closePath(); }, col, 5);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-16, 6); ctx.bezierCurveTo(-30, -50, -26, -110, -6, -136); ctx.quadraticCurveTo(14, -150, 30, -132); ctx.bezierCurveTo(40, -100, 30, -40, 16, 8); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = bar; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const yy = -26 - i * 23; ctx.beginPath(); ctx.moveTo(-30, yy + 6); ctx.quadraticCurveTo(4, yy - 6, 40, yy + 4); ctx.stroke(); }
  ctx.restore();
}
function bird(ctx, x, y, s, st = {}) {   // little round songbird (wren-like) seen from the front: soft brown back and cap, cream face and speckled cream tummy, cream eyebrow stripes, one curly head feather, barred tail cocked up behind; st.dx/dy move it, st.sc scales it, st.sit (0..1) settles it into the nest (legs tucked), st.wave flaps the wings, st.sleep tucks the head
  x += (st.dx || 0); y += (st.dy || 0); s *= (st.sc || 1);
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0, sit = st.sit || 0, sl = st.sleep || 0;
  ctx.save(); ctx.translate(x, y - (st.hop || 0) * 44 * s); ctx.scale(s, s); ctx.rotate((st.roll || 0) + 0.12 * sl);
  const body = aMix('#B07A50', '#6E5A78', n * 0.45), dark = aMix('#7E5234', '#4C3E62', n * 0.45), cap = aMix('#8C5A38', '#54446A', n * 0.45);
  const cream = aMix('#FFF0D4', '#E4DCEC', n * 0.35), speck = aMix('#B9825A', '#7C6A8E', n * 0.4);
  // thin legs, toes curled round the perch (tucked away when it sits in the nest)
  if (sit < 0.5) {
    ctx.strokeStyle = A_INK; ctx.lineCap = 'round';
    for (const d of [-1, 1]) {
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(d * 22, -30); ctx.lineTo(d * 24, -2); ctx.stroke();
      ctx.lineWidth = 7; for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(d * 24, -2); ctx.lineTo(d * 24 + Math.sin(a) * 17, 3 + Math.cos(a) * 3); ctx.stroke(); }
      ctx.strokeStyle = aMix('#F0A070', '#B88A9A', n * 0.4); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(d * 22, -28); ctx.lineTo(d * 24, -3); ctx.stroke(); ctx.strokeStyle = A_INK;
    }
  }
  ctx.translate(0, sit * 8); ctx.scale(1 + 0.04 * sit, 1 - 0.05 * sit);
  // cocked-up barred tail behind, on the right; wags a little
  ctx.save(); ctx.translate(56, -92); ctx.rotate(0.42 + 0.07 * Math.sin(t * 2.6) + 0.18 * w * Math.sin(t * 9) - 0.25 * sl); bdTail(ctx, body, dark, n); ctx.restore();
  // wings on the sides, cream wing-bar dots; flap on wave
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 80, -126); ctx.rotate(d * (0.14 + 0.95 * w * Math.abs(Math.sin(t * 10 + d))));
    aShape(ctx, () => ctx.ellipse(d * 12, 38, 30, 60, d * 0.2, 0, ATAU), body, 5);
    ctx.save(); ctx.beginPath(); ctx.ellipse(d * 12, 38, 28, 58, d * 0.2, 0, ATAU); ctx.clip();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(d * 18, 84, 30, 26, 0, 0, ATAU); ctx.fill();
    ctx.fillStyle = cream; for (const [px, py] of [[2, 26], [14, 22], [8, 44], [20, 40]]) { ctx.beginPath(); ctx.arc(d * px, py, 4.5, 0, ATAU); ctx.fill(); }
    ctx.restore(); ctx.restore();
  }
  // one plump ball for body + head
  aShape(ctx, () => ctx.ellipse(0, -116, 92, 106, 0, 0, ATAU), body);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -116, 89, 103, 0, 0, ATAU); ctx.clip();
  // darker brown cap with a soft scalloped edge
  ctx.fillStyle = cap; ctx.beginPath(); ctx.moveTo(-100, -186); for (let i = 0; i <= 8; i++) { const xx = -100 + i * 25; ctx.quadraticCurveTo(xx - 12.5, -196 + (i % 2 ? 4 : 0), xx, -186); } ctx.lineTo(100, -240); ctx.lineTo(-100, -240); ctx.closePath(); ctx.fill();
  // cream face and tummy
  ctx.fillStyle = cream; ctx.beginPath(); ctx.ellipse(0, -92, 72, 92, 0, 0, ATAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -160, 62, 36, 0, 0, ATAU); ctx.fill();
  // little speckles on the chest, a soft V
  ctx.fillStyle = speck;
  for (const [px, py, r] of [[-30, -104, 5], [30, -104, 5], [-14, -94, 4.5], [14, -94, 4.5], [-40, -84, 4.5], [40, -84, 4.5], [0, -84, 4], [-24, -74, 4], [24, -74, 4], [-8, -62, 3.5], [10, -64, 3.5]]) { ctx.beginPath(); ctx.ellipse(px, py, r, r * 1.3, 0, 0, ATAU); ctx.fill(); }
  ctx.restore();
  // cream eyebrow stripes over the eyes (the wren's mark)
  ctx.strokeStyle = aMix('#FFF6E4', '#EEE8F4', n * 0.3); ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 18, -186); ctx.quadraticCurveTo(d * 40, -194, d * 62, -182); ctx.stroke(); }
  // one curly head feather
  ctx.strokeStyle = A_INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.save(); ctx.translate(4, -220); ctx.rotate(0.12 * Math.sin(t * 2.2) - 0.3 * sl);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-6, -26, 14, -44, 28, -34); ctx.bezierCurveTo(38, -26, 30, -12, 20, -16); ctx.bezierCurveTo(12, -20, 16, -30, 22, -28); ctx.stroke();
  ctx.strokeStyle = cap; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -2); ctx.bezierCurveTo(-6, -26, 14, -44, 28, -34); ctx.stroke();
  ctx.restore();
  // face
  if (sl > 0.5) { const b = st.blink; st.blink = 1; aEyes(ctx, 34, -164, 15, st); st.blink = b; } else aEyes(ctx, 34, -164, 15, st);
  aCheeks(ctx, 58, -134, 12);
  const o = st.open || 0;
  if (o > 0.08) aShape(ctx, () => { ctx.moveTo(-10, -142); ctx.lineTo(10, -142); ctx.lineTo(0, -131 + 20 * o); ctx.closePath(); }, '#7A1F3D', 3);   // open beak inside
  aShape(ctx, () => { ctx.moveTo(-9, -140 + 13 * o); ctx.lineTo(9, -140 + 13 * o); ctx.lineTo(0, -127 + 15 * o); ctx.closePath(); }, aMix('#E8963A', '#B8806A', n * 0.4), 4);   // lower beak drops with the voice
  aShape(ctx, () => { ctx.moveTo(-13, -154); ctx.lineTo(13, -154); ctx.lineTo(0, -136); ctx.closePath(); }, aMix('#FFB648', '#D0A07A', n * 0.4), 4);   // upper beak
  ctx.restore();
}
function rcTailPts(sl) {   // quadratic control points of the striped tail: up and curling behind on the right when awake, wrapped round the front when asleep
  const A = [[44, -40], [124, -34], [156, -116], [118, -200]], B = [[46, -26], [70, 12], [-10, 18], [-92, -4]], k = Math.min(1, Math.max(0, sl));
  return A.map((p, i) => [p[0] + (B[i][0] - p[0]) * k, p[1] + (B[i][1] - p[1]) * k]);
}
function rcTail(ctx, t, sl, fur, dark, wag) {   // one big bushy tail shape along the curve, with dark rings and a dark tip
  const [P0, P1, P2, P3] = rcTailPts(sl), N = 32;
  const q = (u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0], a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1]]; };
  const wid = (u) => 18 + 14 * Math.sin(Math.PI * Math.min(1, 0.2 + u * 0.85));
  const L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, [x, y] = q(u), [x2, y2] = q(Math.min(1, u + 0.01)), [x1, y1] = q(Math.max(0, u - 0.01));
    let nx = -(y2 - y1), ny = x2 - x1; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const r = wid(u); L.push([x + nx * r, y + ny * r]); R.push([x - nx * r, y - ny * r]);
  }
  const [ex, ey] = q(1), [ex0, ey0] = q(0.97), ang = Math.atan2(ey - ey0, ex - ex0), rEnd = wid(1);
  const path = () => {
    ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]);
    ctx.arc(ex, ey, rEnd, ang + Math.PI / 2, ang - Math.PI / 2, true);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath();
  };
  ctx.save(); ctx.translate(P0[0], P0[1]); ctx.rotate(wag); ctx.translate(-P0[0], -P0[1]);
  ctx.beginPath(); path(); ctx.fillStyle = fur; ctx.fill();
  ctx.save(); ctx.beginPath(); path(); ctx.clip(); ctx.fillStyle = dark;
  for (const [u0, u1] of [[0.2, 0.32], [0.46, 0.58], [0.72, 0.84]]) {
    const i0 = Math.round(u0 * N), i1 = Math.round(u1 * N); ctx.beginPath();
    for (let i = i0; i <= i1; i++) { const a = L[i], b = [a[0] + (a[0] - R[i][0]) * 0.2, a[1] + (a[1] - R[i][1]) * 0.2]; i === i0 ? ctx.moveTo(b[0], b[1]) : ctx.lineTo(b[0], b[1]); }
    for (let i = i1; i >= i0; i--) { const a = R[i], b = [a[0] + (a[0] - L[i][0]) * 0.2, a[1] + (a[1] - L[i][1]) * 0.2]; ctx.lineTo(b[0], b[1]); }
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(ex, ey, rEnd * 1.6, 0, ATAU); ctx.fill();   // dark tip
  ctx.restore();
  ctx.beginPath(); path(); ctx.lineWidth = 5; ctx.strokeStyle = A_INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
function rcPaw(ctx, x, y, a, col, shine) {   // one little dark paw (hand) with four tiny fingers, palm towards us
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  for (const [fx, fy] of [[-11, -14], [-4, -18], [4, -18], [11, -14]]) aShape(ctx, () => ctx.ellipse(fx, fy, 4.5, 7, 0, 0, ATAU), col, 3);
  aShape(ctx, () => ctx.ellipse(0, -2, 15, 14, 0, 0, ATAU), col, 4);
  if (shine > 0.02) { ctx.save(); ctx.globalAlpha *= shine; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-5, -6, 4, 2.5, -0.5, 0, ATAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function raccoon(ctx, x, y, s, st = {}) {   // little grey raccoon seen from the front: round grey body with a pale tummy, black bandit eye-mask with white eyebrows and muzzle, pointy ears, a big bushy ringed tail; st.scrub (0..1) brings the paws together and rubs them (washing), st.paws = [[lx,ly],[rx,ry]] moves the paws, st.shine makes the paws sparkle, st.wave waves the right paw, st.dx/dy move it, st.sc scales it, st.sleep curls it up with the tail wrapped round the front
  x += (st.dx || 0); y += (st.dy || 0); s *= (st.sc || 1);
  const t = st.t || 0, n = st.night || 0, w = st.wave || 0, sl = Math.min(1, Math.max(0, st.sleep || 0)), sc = Math.min(1, Math.max(0, st.scrub || 0)), hop = st.hop || 0;
  ctx.save(); ctx.translate(x, y - hop * 44 * s); ctx.scale(s, s); ctx.rotate(st.roll || 0);
  const squash = 1 + 0.05 * Math.sin(hop * Math.PI); ctx.scale(1 / squash, squash);
  const fur = aMix('#A3A3B8', '#7C7A9E', n * 0.45), furD = aMix('#85849C', '#63608A', n * 0.45), dark = aMix('#4A4660', '#3A3658', n * 0.35);
  const pale = aMix('#E6E3EE', '#C6C2DC', n * 0.4), white = aMix('#FFFFFF', '#E6E2F4', n * 0.35), mask = aMix('#3A3650', '#2E2A48', n * 0.3), paw = aMix('#4E4A62', '#3A3656', n * 0.3);
  const low = 26 * sl;   // the body settles down when it curls up to sleep
  // tail behind (awake)
  const wag = 0.08 * Math.sin(t * 2.4) + 0.2 * w * Math.sin(t * 8) * (1 - sl);
  if (sl < 0.5) rcTail(ctx, t, sl, fur, dark, wag);
  // feet
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 30 - 6 * d * sl, -8, 24, 13, 0, 0, ATAU), paw, 5);
  // round body with a pale tummy
  const br = 1 + 0.02 * Math.sin(t * 2.1);
  aShape(ctx, () => ctx.ellipse(0, -76 + low * 0.5, 74 * br, 74 - low * 0.4, 0, 0, ATAU), fur);
  ctx.fillStyle = pale; ctx.beginPath(); ctx.ellipse(0, -66 + low * 0.5, 46 * br, 52 - low * 0.3, 0, 0, ATAU); ctx.fill();
  // arms + paws: at the sides, rubbing together in front of the tummy (scrub), or the right one waving
  const rub = t * 11, pv = st.paws;
  for (const d of [-1, 1]) {
    const sx = d * 50, sy = -112 + low;
    let px = lerpA(d * 62, d * 16, sc), py = lerpA(-58 + low, -96 + low, sc);
    px += sc * 11 * Math.cos(rub + (d > 0 ? Math.PI : 0)); py += sc * 7 * Math.sin(rub + (d > 0 ? Math.PI : 0));
    if (d > 0 && w > 0.02) { px = lerpA(px, 92, w); py = lerpA(py, -190 + 10 * Math.sin(t * 10), w); }
    const sh2 = Math.min(1, st.show || 0); if (sh2 > 0.01) { px = lerpA(px, d * 104, sh2); py = lerpA(py, -196 + low + 6 * Math.sin(t * 8 + d), sh2); }
    if (pv) { px = pv[d < 0 ? 0 : 1][0]; py = pv[d < 0 ? 0 : 1][1]; }
    if (sl > 0.5) { px = d * 24; py = -36; }
    ctx.lineCap = 'round'; ctx.strokeStyle = A_INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(d * 64, (sy + py) / 2 + 6, px, py + 6); ctx.stroke();
    ctx.strokeStyle = furD; ctx.lineWidth = 23; ctx.stroke();
    rcPaw(ctx, px, py + 8, d * 0.25 * (1 - sc) * (1 - Math.min(1, st.show || 0)) + (d > 0 ? -0.5 * w : 0), paw, st.shine || 0);
  }
  // head group (tilts a little; leans when asleep)
  const hy = -176 + low * 1.5;
  ctx.save(); ctx.translate(0, hy); ctx.rotate(0.05 * Math.sin(t * 1.3) + 0.22 * sl); ctx.translate(0, -hy);
  // pointy ears: dark back, pale rim and pink inside
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 50, hy - 44); ctx.rotate(d * (0.28 + 0.06 * Math.sin(t * 2.6 + d) + 0.3 * w * Math.max(0, Math.sin(t * 9 + d))));
    aShape(ctx, () => { ctx.moveTo(-24, 14); ctx.quadraticCurveTo(-18, -34, 0, -40); ctx.quadraticCurveTo(18, -34, 24, 14); ctx.closePath(); }, white, 5);
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-16, 12); ctx.quadraticCurveTo(-12, -24, 0, -29); ctx.quadraticCurveTo(12, -24, 16, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFA4BE'; ctx.beginPath(); ctx.moveTo(-8, 12); ctx.quadraticCurveTo(-6, -12, 0, -16); ctx.quadraticCurveTo(6, -12, 8, 12); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // wide round head with fluffy cheek tufts
  aShape(ctx, () => {
    ctx.moveTo(-70, hy + 8); ctx.quadraticCurveTo(-74, hy - 56, 0, hy - 62); ctx.quadraticCurveTo(74, hy - 56, 70, hy + 8);
    ctx.lineTo(86, hy + 20); ctx.lineTo(66, hy + 28); ctx.quadraticCurveTo(40, hy + 58, 0, hy + 58); ctx.quadraticCurveTo(-40, hy + 58, -66, hy + 28); ctx.lineTo(-86, hy + 20); ctx.closePath();
  }, fur);
  // white face: brows above the mask and the muzzle round
  ctx.fillStyle = white;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 26, hy - 30, 24, 11, d * 0.25, 0, ATAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, hy + 26, 42, 30, 0, 0, ATAU); ctx.fill();
  // the black bandit mask: two soft lobes round the eyes joined over the nose
  ctx.fillStyle = mask; ctx.beginPath();
  ctx.moveTo(-64, hy + 6); ctx.bezierCurveTo(-66, hy - 20, -40, hy - 22, -22, hy - 14); ctx.quadraticCurveTo(0, hy - 4, 22, hy - 14);
  ctx.bezierCurveTo(40, hy - 22, 66, hy - 20, 64, hy + 6); ctx.bezierCurveTo(60, hy + 24, 36, hy + 22, 20, hy + 10); ctx.quadraticCurveTo(0, hy + 2, -20, hy + 10); ctx.bezierCurveTo(-36, hy + 22, -60, hy + 24, -64, hy + 6); ctx.closePath(); ctx.fill();
  // a pale stripe down the forehead between the brows
  ctx.fillStyle = pale; ctx.beginPath(); ctx.ellipse(0, hy - 32, 7, 20, 0, 0, ATAU); ctx.fill();
  // eyes (with a light ring so they read on the mask)
  const sleepEyes = sl > 0.5;
  if (sleepEyes) { const b = st.blink; st.blink = 1; aEyes(ctx, 34, hy + 2, 12, st); st.blink = b; }
  else aEyes(ctx, 34, hy + 2, 13, st, (st.blink || 0) > 0.6 ? null : aMix('#6E6890', '#5A5480', n * 0.3));
  if (sleepEyes) { ctx.strokeStyle = white; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 34, hy + 4, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); } }
  aCheeks(ctx, 46, hy + 30, 10);
  // nose + mouth + whiskers
  aShape(ctx, () => { ctx.moveTo(-13, hy + 16); ctx.quadraticCurveTo(0, hy + 10, 13, hy + 16); ctx.quadraticCurveTo(6, hy + 28, 0, hy + 29); ctx.quadraticCurveTo(-6, hy + 28, -13, hy + 16); }, '#2A2638', 3);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-4, hy + 15, 3.5, 2, 0, 0, ATAU); ctx.fill();
  aMouth(ctx, 0, hy + 42, 8, st.open || 0);
  ctx.strokeStyle = 'rgba(46,51,96,0.55)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (const d of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 30, hy + 30 + k * 3); ctx.lineTo(d * 58, hy + 26 + k * 8); ctx.stroke(); }
  ctx.restore();
  // tail wrapped round the front (asleep)
  if (sl >= 0.5) rcTail(ctx, t, sl, fur, dark, 0.03 * Math.sin(t * 1.2));
  ctx.restore();
}
const ANIMALS = { owl, bunny, firefly, bear, frog, kitten, penguin, mouse, duck, fox, hedgehog, bee, lamb, snail, koala, polarbear, dolphin, squirrel, butterfly, turtle, kitty, elephant, robin, mole, ladybug, giraffe, whale, rooster, bat, sheep, bird, raccoon };
