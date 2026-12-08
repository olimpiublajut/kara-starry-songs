
// ================================================================ song 4: "Little Moon, What Will You Be?" (lullaby)
// Kara asks, the Moon answers. The Moon's shape follows the words: thin -> full -> gone,
// then the chorus walks through the phases with a strip of eight little moons.
const POR = M.FORMAT.portrait;
const pick = (a, b) => (POR ? b : a);
const KX = pick(300, 250), KY = pick(1010, 1770), KS = pick(0.5, 0.42);
const LYR_Y = pick(150, 300), LYR_X = W / 2, LYR_MAXW = pick(1560, 960);
const COL = { kara: '#FFD166', moon: '#BFE3FF', all: '#D9C8FF', outro: '#FFD166' };
const TAG = { kara: 'KARA', moon: 'THE MOON', all: 'KARA & THE MOON', outro: 'KARA' };
const who = (sec) => (sec.startsWith('kara') ? 'kara' : sec.startsWith('moon') ? 'moon' : sec);
const MOONP = pick([1250, 470], [560, 820]), MOONR = pick(190, 200);
const STRIP = (i) => pick([800 + i * 140, 900], [120 + i * 120, 1165]), STRIPR = pick(44, 44);
const CLOUDS = [[0.2, 0.32, 1], [0.62, 0.2, 0.8], [0.88, 0.42, 1.1]];

function sec(name) { const ls = LINES.filter((L) => L.section === name); return ls.length ? { t0: ls[0].t0, t1: ls[ls.length - 1].t1, lines: ls } : null; }
function wIn(re, n = 0) { if (!T.all) return null; let k = 0; for (const L of T.all.lines) for (const w of L.words) if (re.test(w.w)) { if (k === n) return w.t0; k++; } return null; }
function phaseAt(t) {
  const k1 = T.kara1, m1 = T.moon1, k2 = T.kara2, m2 = T.moon2, ch = T.all;
  let p = lerp(0.02, 0.12, E.inOutSine(prog(t, 4, k1.t0)));
  p = lerp(p, 0.5, E.inOutSine(prog(t, m1.t0, m1.t1 + 0.5)));
  p = lerp(p, 0.97, E.inOutSine(prog(t, m2.t0, m2.t1 + 0.8)));
  if (ch) {
    const thin = wIn(/^thin/i), half = wIn(/^half/i), round = wIn(/^round/i);
    const grow = wIn(/^grow/i), anew = wIn(/^anew/i), month = wIn(/^month/i);
    if (thin && t > thin - 0.2) p = lerp(0.97, 1.12, E.outCubic(prog(t, thin - 0.2, thin + 0.2))) % 1;
    if (half && t > half - 0.2) p = lerp(0.12, 0.25, E.outCubic(prog(t, half - 0.2, half + 0.3)));
    if (round && t > round - 0.2) p = lerp(0.25, 0.5, E.outCubic(prog(t, round - 0.2, round + 0.4)));
    if (grow && anew && t > grow - 0.1) p = lerp(0.5, 1.5, E.inOutSine(prog(t, grow - 0.1, anew + 0.6))) % 1;
    if (anew && t > anew + 0.6) p = 0.5;
    if (month && t > month) p = 0.5;
  }
  return p;
}

const HITS = [];
M.film({
  fonts: [font(100, 700, DISPLAY), font(40, 800, UI)],
  samples: 4,
  async init() {
    const { lines } = await P.loadPerformance();
    LINES = lines;
    T.kara1 = sec('kara1'); T.moon1 = sec('moon1'); T.kara2 = sec('kara2'); T.moon2 = sec('moon2'); T.all = sec('all'); T.outro = sec('outro');
    T.end = lines[lines.length - 1].t1;
    if (T.all) for (let i = 0; i < 8; i++) HITS.push([U(T.all.t0) + 2 + i * 1, 'phase', 'bell', { pitch: ['C6', 'E6', 'G6', 'C7', 'G6', 'E6', 'C6', 'G5'][i], gain: 0.04 }]);
    window.HITS = HITS;
  },
  hits: HITS,
  draw(ctx, u, t) {
    spaceSky(ctx, t, '#0E1350', '#232A7E', '#3C3592', 0.9);
    // soft drifting night clouds
    CLOUDS.forEach(([x, y, s], i) => {
      const cx = ((x * W + t * (6 + 3 * i)) % (W + 400)) - 200, cy = y * H;
      ctx.globalAlpha = 0.18; ctx.fillStyle = '#C9C3FF';
      for (const [dx, dy, r] of [[-60, 10, 50], [0, -10, 70], [70, 8, 55], [130, 18, 38]]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    });
    titleCard(ctx, t, u, [['Little', 'Moon,'], ['What', 'Will', 'You', 'Be?']], Math.max(8, U(T.kara1.t0) - 5), pick(330, 520));
    const sc = sectionAt(t), moonSings = sc === 'moon' || sc === 'all';
    const env = moonSings ? Math.min(1, P.envelope(t) * 1.3) : 0;
    const p = phaseAt(t);
    const dance = (() => { const m = wordT(/^month/i); return m ? bump(t, m + 1.2, 1.6) : 0; })();
    const lantern = T.kara2 ? bump(t, (T.kara2.t0 + T.kara2.t1) / 2, (T.kara2.t1 - T.kara2.t0) / 2 + 0.8) : 0;
    const titleOut = clamp(prog(u, Math.max(8, U(T.kara1.t0) - 5), Math.max(8, U(T.kara1.t0) - 5) + 2));
    const appear = Math.max(titleOut, prog(t, T.kara1.t0 - 3, T.kara1.t0 - 1));
    if (lantern > 0.01) {   // "a lantern for the night": warm rays
      ctx.save(); ctx.translate(MOONP[0], MOONP[1]); ctx.rotate(t * 0.15); ctx.globalAlpha = 0.25 * lantern;
      for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(-14, MOONR * 1.15); ctx.lineTo(0, MOONR * 2.1); ctx.lineTo(14, MOONR * 1.15); ctx.closePath(); ctx.fillStyle = '#FFE9A8'; ctx.fill(); }
      ctx.restore();
    }
    const bob = 8 * Math.sin(t * 1.2);
    if (appear > 0.01) moon(ctx, MOONP[0], MOONP[1] + bob + (1 - appear) * 60, MOONR * (0.85 + 0.15 * appear), p, {
      open: env * (0.8 + 0.2 * Math.sin(t * 7)), blink: (t % 4.3) < 0.14 ? 1 : 0, look: -0.7, rot: 0.14 * dance * Math.sin(t * 4) + 0.03 * Math.sin(t * 0.9), alpha: appear * (1 - 0.8 * prog(t, T.end + 1.0, T.end + 1.8)),
      happy: T.outro && t > T.outro.t0 ? 1 : 0 });
    // the phase strip: eight little moons, one month
    if (T.all) {
      const s0 = wordT(/^change/i) ?? T.all.t0 + 3, out = T.outro ? prog(t, T.outro.t0 + 0.5, T.outro.t0 + 1.5) : 0;
      for (let i = 0; i < 8; i++) {
        const k = springU(u, U(s0) + i * 0.35, SPRING.bouncy) * (1 - out); if (k <= 0.01) continue;
        const [x, y] = STRIP(i), cur = Math.round(((p % 1) * 8)) % 8 === i;
        moon(ctx, x, y, STRIPR * k * (cur ? 1.25 : 1), i / 8 + 0.0001, { noFace: true, alpha: k });
        if (cur) { ctx.save(); ctx.globalAlpha = 0.9 * k; ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, STRIPR * 1.55, 0, TAU); ctx.stroke(); ctx.restore(); }
      }
      const lk = springU(u, U(s0) + 3.2, SPRING.gentle) * (1 - out);
      if (lk > 0.01) { ctx.save(); ctx.globalAlpha = lk; const [x0, y0] = STRIP(0), [x7] = STRIP(7); text(ctx, 'one month: new  →  full  →  new', (x0 + x7) / 2, y0 + pick(85, 85), font(34, 800, UI), C.cyan, 'center', 3); ctx.restore(); }
    }
    endCard(ctx, t, u, T.end + 1.5, 'Goodnight!');
    karaCloud(ctx, t);
    const closed = prog(t, T.end + 0.6, T.end + 1.4), yawn = T.outro ? bump(t, T.outro.t0 - 2.2, 0.9) : 0;
    const k = karaState(t, u, sc === 'kara' || sc === 'all' || sc === 'outro', [MOONP[0], MOONP[1]], { calm: 0.6, closed, yawn, drowsy: T.outro ? 0.35 * prog(t, T.outro.t0 - 4, T.outro.t0) : 0, brow: sc === 'kara' ? 0.25 : 0 });
    kara(ctx, KX, KY - 24 * k.bob * KS / 0.6, KS, k);
    if (t > T.end + 1.4) zzz(ctx, t, T.end + 1.4);
    lyrics(ctx, t, u);
  },
});
