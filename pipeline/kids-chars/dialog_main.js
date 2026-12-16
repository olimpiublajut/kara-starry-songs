
// ================================================================ animal dialogue songs (engine)
// Kara talks with an animal friend. Vivid sunset -> dusk -> night; the song's sky object appears;
// after the last word the camera tilts up into the starry sky and the end card settles there.
// Needs CFG (per song) defined before this block.
const POR = M.FORMAT.portrait;
const pick = (a, b) => (POR ? b : a);
const KX = pick(320, 250), KY = pick(1010, 1770), KS = pick(0.5, 0.42);
const LYR_Y = pick(150, 300), LYR_X = W / 2, LYR_MAXW = pick(1560, 960);
const COL = { kara: '#FFD166', animal: CFG.color, all: '#9BE7FF', outro: '#FFD166' };
const TAG = { kara: 'KARA', animal: CFG.tag, all: 'EVERYONE', outro: 'KARA' };
const who = (sec) => (sec.startsWith('kara') ? 'kara' : sec.startsWith('animal') ? 'animal' : sec.startsWith('outro') ? 'outro' : 'all');
const APOS = pick(CFG.pos16, CFG.pos9), ASC = pick(CFG.s16, CFG.s9);

function secT(name) { const ls = LINES.filter((L) => L.section === name); return ls.length ? { t0: ls[0].t0, t1: ls[ls.length - 1].t1, lines: ls } : null; }
const hexA = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixh = (a, b, t) => { const A = hexA(a), B = hexA(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
let SKY = [];
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
  const [t0, ...a] = SKY[i], [t1, ...b] = SKY[i + 1], k = E.inOutSine(clamp((t - t0) / Math.max(0.01, t1 - t0)));
  return a.map((c, j) => mixh(c, b[j], k));
}
let NIGHT0 = 60, NIGHT1 = 100;
const nightK = (t) => E.inOutSine(prog(t, NIGHT0, NIGHT1));
let PAN0 = 999;
const panK = (t) => E.inOutCubic(prog(t, PAN0, PAN0 + 4.5));

const BFLY = [[0.2, 0.3, '#FF8FB1'], [0.55, 0.22, '#FFD166'], [0.8, 0.35, '#9BE7FF']];
function dayLife(ctx, t) {   // butterflies and bobbing flowers while it is still day
  const a = 1 - nightK(t + 8); if (a <= 0.01 || CFG.noButterflies) return;
  BFLY.forEach(([x, y, c], i) => {
    const bx = (x * W + 140 * Math.sin(t * 0.5 + i * 2)) % W, by = y * H + 60 * Math.sin(t * 0.9 + i), flap = Math.abs(Math.sin(t * 10 + i));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(bx, by); ctx.fillStyle = c; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 14 * flap, -6, 16 * flap + 3, 12, d * 0.4, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = C.ink; ctx.fillRect(-2, -14, 4, 20); ctx.restore();
  });
}
const FIELD2 = Array.from({ length: 420 }, (_, i) => [hash01(i, 21) * W, hash01(i, 22) * H * 1.6 - H * 0.6, 1.2 + hash01(i, 23) * 4.2, hash01(i, 24) * TAU]);
function backdrop(ctx, t, u, pan) {
  const [a, b, c] = skyAt(t), n = nightK(t);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun sinks through the second dialogue
  const sy = lerp(pick(420, 880), pick(1150, 1900), E.inOutSine(prog(t, NIGHT0 - 15, NIGHT0 + 25))) + pan * H * 0.9, sx = pick(1500, 820);
  if (sy < H + 200) {
    const sg = ctx.createRadialGradient(sx, sy, 40, sx, sy, 330); sg.addColorStop(0, 'rgba(255,240,180,0.9)'); sg.addColorStop(0.35, 'rgba(255,210,120,0.45)'); sg.addColorStop(1, 'rgba(255,180,100,0)');
    ctx.fillStyle = sg; ctx.fillRect(sx - 340, sy - 340, 680, 680);
    ctx.beginPath(); ctx.arc(sx, sy, 100, 0, TAU); ctx.fillStyle = mixh('#FFE58A', '#FF9E5E', prog(t, NIGHT0 - 5, NIGHT0 + 20)); ctx.fill();
  }
  if (n > 0.01) for (const [x, y, r, ph] of FIELD2) {
    const yy = y + pan * H * 0.55; if (yy < -10 || yy > H + 10) continue;
    ctx.globalAlpha = n * (0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.1 + ph))); star5(ctx, x, yy, r, '#FFF4C7', ph);
  }
  ctx.globalAlpha = 1;
}
function ground(ctx, t, pan) {
  const n = nightK(t), top = pick(870, 1500), dy = pan * H * 0.9;
  if (dy > H) return;
  ctx.save(); ctx.translate(0, dy);
  ctx.fillStyle = mixh(CFG.ground || '#86CF7E', '#2C3C7E', n);
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, top + 40); ctx.bezierCurveTo(W * 0.3, top - 70, W * 0.65, top + 10, W, top - 20); ctx.lineTo(W, H + 400); ctx.lineTo(0, H + 400); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mixh(CFG.ground2 || '#6DBB68', '#243270', n);
  ctx.beginPath(); ctx.moveTo(0, H + 400); ctx.lineTo(0, top + 140); ctx.bezierCurveTo(W * 0.4, top + 60, W * 0.7, top + 150, W, top + 90); ctx.lineTo(W, H + 400); ctx.closePath(); ctx.fill();
  for (let i = 0; i < (CFG.noFlowers ? 0 : 14); i++) {
    const x = hash01(i, 31) * W, y = top + 70 + hash01(i, 32) * (H - top - 90), op = 1 - n * 0.8, bob = 4 * Math.sin(t * 3 + i);
    ctx.fillStyle = ['#FFF2A8', '#FFB3C7', '#FFFFFF'][i % 3];
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + i; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 9 * op, y + bob + Math.sin(a) * 9 * op, 6, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.arc(x, y + bob, 5, 0, TAU); ctx.fill();
  }
  if (CFG.groundExtra) CFG.groundExtra(ctx, t, n);
  ctx.restore();
}

const HITS = [];
M.film({
  fonts: [font(100, 700, DISPLAY), font(40, 800, UI)],
  samples: 4,
  async init() {
    const { lines } = await P.loadPerformance();
    LINES = lines;
    for (const s of ['kara1', 'animal1', 'kara2', 'animal2', 'all', 'outro']) T[s] = secT(s);
    T.end = lines[lines.length - 1].t1;
    NIGHT0 = T.kara2.t0 - 2; NIGHT1 = T.all.t0 - 1;
    SKY = [[0, '#FF8A5C', '#FFB27A', '#FFE0A3'], [NIGHT0 - 6, '#FF8A5C', '#FFB27A', '#FFE0A3'], [(NIGHT0 + NIGHT1) / 2, '#6E4BA8', '#E0708A', '#FFB27A'], [NIGHT1, '#141B5E', '#2B2F8F', '#4A3FA8'], [9999, '#0E1350', '#232A7E', '#3C3592']];
    PAN0 = T.end + 0.6;
    if (CFG.init) CFG.init(HITS);
    HITS.push([U(PAN0), 'tilt up to the stars', 'bell', { pitch: 'G5', gain: 0.07 }]);
    window.HITS = HITS;
  },
  hits: HITS,
  draw(ctx, u, t) {
    const pan = panK(t);
    backdrop(ctx, t, u, pan);
    if (CFG.sky) { ctx.save(); ctx.globalAlpha = 1 - 0.7 * prog(t, PAN0 + 2.6, PAN0 + 3.6); CFG.sky(ctx, t, u, pan); ctx.restore(); }   // the song's sky object; dims under the end card
    titleCard(ctx, t, u, CFG.title, Math.max(8, U(T.kara1.t0) - 5), pick(330, 560));
    dayLife(ctx, t);
    ground(ctx, t, pan);
    const sc = sectionAt(t), aSings = sc === 'animal' || sc === 'all';
    const dy = pan * H * 0.9;
    // the animal friend
    const env = aSings ? Math.min(1, P.envelope(t) * 1.25) : 0;
    const enter = springU(u, 4, SPRING.bouncy);
    if (dy < H) {
      const st = { t, open: env * (0.8 + 0.2 * Math.sin(t * 8)), blink: ((t + 0.4) % 3.4) < 0.13 ? 1 : 0, look: -0.7, night: nightK(t),
        hop: 0, wave: 0, glow: 0.6 + 0.4 * Math.sin(t * 3) };
      if (CFG.animate) CFG.animate(st, t, u, sc, env);
      const [ax, ay] = APOS;
      ANIMALS[CFG.animal](ctx, ax, ay + dy + (1 - enter) * 400 + 6 * Math.sin(t * 2.2), ASC, st);
    }
    if (CFG.fore) CFG.fore(ctx, t, u, pan);
    endCard(ctx, t, u, PAN0 + 3.2, CFG.bye || 'Goodnight!', pick(640, 1250));
    // Kara on her cloud
    if (dy < H) {
      ctx.save(); ctx.translate(0, dy);
      karaCloud(ctx, t);
      const look = CFG.lookAt ? CFG.lookAt(t, u) : [APOS[0], APOS[1] - 200];
      const closed = prog(t, T.end + 0.2, T.end + 0.9), yawn = T.outro ? bump(t, T.outro.t0 - 1.6, 0.8) : 0;
      const k = karaState(t, u, sc === 'kara' || sc === 'all' || sc === 'outro', look, { calm: prog(t, T.all.t1, T.end), closed, yawn, brow: sc === 'kara' ? 0.25 : 0 });
      kara(ctx, KX, KY - 24 * k.bob * KS / 0.6, KS, k);
      ctx.restore();
    }
    lyrics(ctx, t, u);
  },
});
