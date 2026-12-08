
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
