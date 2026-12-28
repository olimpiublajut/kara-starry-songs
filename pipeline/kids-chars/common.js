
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
      const sc = 1 + Math.min(0.14, 44 / Math.max(1, wd.wid)) * bump(t, (w.t0 + w.t1) / 2, (w.t1 - w.t0) / 2 + 0.12) * pop;   // long words (cock-a-doodle-doo) grow less so they never touch their neighbours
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
