// Per-song configs for the animal dialogue songs. Each file assembly picks one by KEY.
function wordsIn(sec, re) { const S = T[sec]; if (!S) return []; const out = []; for (const L of S.lines) for (const w of L.words) if (re.test(w.w)) out.push(w); return out; }
function allWords(re) { const out = []; for (const L of LINES) for (const w of L.words) if (re.test(w.w)) out.push(w); return out; }
function hopOn(ws, t, dur = 0.45) { let h = 0; for (const w of ws) { const d = t - w.t0 + 0.05; if (d > 0 && d < dur) h = Math.max(h, Math.sin(Math.PI * d / dur)); } return h; }
const skyY = (y, pan) => y + pan * H * 0.12;
function label(ctx, u, u0, x, y, s, size, col, sub) {
  const k = springU(u, u0, SPRING.bouncy); if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); otext(ctx, s, 0, 0, size, col); ctx.restore();
  if (sub) { ctx.save(); ctx.globalAlpha = Math.min(1, k); text(ctx, sub, x, y + size * 0.62, font(34, 800, UI), C.cyan, 'center', 3); ctx.restore(); }
}
function bigStar(ctx, x, y, r, a, t) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * 4); g.addColorStop(0, 'rgba(255,245,200,0.9)'); g.addColorStop(1, 'rgba(255,245,200,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  star5(ctx, x, y, r * (1 + 0.08 * Math.sin(t * 4)), '#FFF6D5', 0); ctx.restore();
}
function starLines(ctx, pts, edges, p, a, lw = 5) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(160,210,255,0.9)'; ctx.lineWidth = lw; ctx.lineCap = 'round';
  edges.forEach(([i, j], n) => { const q = clamp(p * edges.length - n); if (q <= 0) return; ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(lerp(pts[i][0], pts[j][0], q), lerp(pts[i][1], pts[j][1], q)); ctx.stroke(); });
  ctx.restore();
}

let _aur = null; const AUR_CANVAS = () => { if (!_aur) { _aur = document.createElement('canvas'); _aur.width = W; _aur.height = H; } return _aur; };
const CFGS = {
  raccoon: {
    animal: 'raccoon', tag: 'LITTLE RACCOON', color: '#C8C2FF',
    groundExtra(ctx, t, n) { if (KEY === 'raccoon') { rcPump(ctx, t, n, rcFlow(t)); rcTubBack(ctx, t, n); rcStump(ctx, t, n); } }, get title() { return M.FORMAT.portrait ? [['Little', 'Raccoon'], ['Washes'], ['His', 'Paws']] : [['Little', 'Raccoon'], ['Washes His Paws']]; },
    pos16: [1250, 968], s16: 0.95, pos9: [600, 1640], s9: 0.8, bye: 'Chitter, chitter, goodnight!', noButterflies: false,
    animate(st, t, u, sc, env) {
      const g = RC_T(), [px, py, m] = rcPos(t), [ax, ay] = APOS;
      st.dx = px - ax; st.dy = py - ay;
      st.scrub = rcScrub(t);
      st.shine = Math.max(bump(t, g.tShine + 0.5, 1.0), ...g.cleans.map((w) => bump(t, w + 0.5, 0.9)), 0);
      st.show = st.shine;
      const hop = hopOn(allWords(/^(hooray|chitter|dub)/i), t, 0.42);
      st.hop = m > 0.02 && m < 0.98 ? 0 : 0.45 * hop * (1 - st.scrub);
      st.wave = Math.max(bump(t, g.tGood + 0.3, 0.6), ...g.hoorays.map((w) => bump(t, w + 0.3, 0.55)), 0) * (1 - st.scrub);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.8;
      else if (T.kara2 && t > T.kara2.t0 - 0.3 && t < T.kara2.t1 + 0.6) st.look = -0.9;
      else if (t > g.tDinner - 0.3 && t < g.tDinner + 1.8) st.look = -1;
      else st.look = -0.5;
      st.sleep = rcSleep(t);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; st.open = 0; st.scrub = 0; }
    },
    lookAt(t, u) {
      const G = RC_GEO(), g = RC_T(), [x, y] = rcPos(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      if (T.kara2 && t > g.K2.t0 - 0.3 && t < g.A2.t0 + 0.4) return [G.kbubble[0], G.kbubble[1]];
      return [x, y - 180 * ASC];
    },
    sky(ctx, t, u, pan) { rcSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { rcFore(ctx, t, u, pan); },
  },
  bird: {
    animal: 'bird', tag: 'LITTLE BIRD', color: '#A8EC8A', get title() { return M.FORMAT.portrait ? [['Little', 'Bird'], ['and the'], ['Wind']] : [['Little', 'Bird'], ['and the', 'Wind']]; },
    pos16: [1330, 713], s16: 0.86, pos9: [600, 1252], s9: 0.72, bye: 'Tweet, tweet, goodnight!', noButterflies: true,
    groundExtra(ctx, t, n) { bdGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const [ax, ay] = APOS, p = bdPos(t), enter = springU(u, 4, SPRING.bouncy);
      st.dx = p.x - ax; st.dy = p.y - ay - (1 - enter) * 400 - 6 * Math.sin(t * 2.2);   // the bird sits on the branch: no floating bob
      st.roll = p.roll; st.sit = p.sit;
      st.wave = p.fly > 0.02 ? 1 : Math.max(sc === 'animal' || sc === 'all' ? 0.22 : 0.04, 0.6 * hopOn(allWords(/^(whoosh|tweet)/i), t, 0.6));
      st.hop = p.fly > 0.02 || p.sit > 0.5 ? 0 : 0.4 * hopOn(allWords(/^(tweet|tweed)/i), t, 0.4);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.6;
      else if (T.kara2 && t > T.kara2.t0 - 0.3 && t < T.kara2.t1 + 0.6) st.look = -0.9;
      else st.look = -0.6;
      st.sleep = bdSleep(t);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; st.open = 0; }
    },
    lookAt(t, u) {
      const G = BD_GEO(), g = BD_T(), p = bdPos(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      if (T.kara2 && t > g.K2.t0 - 0.3 && t < g.A2.t0 + 0.4) return [G.kbubble[0], G.kbubble[1]];
      return [p.x, p.y - 180 * ASC];
    },
    sky(ctx, t, u, pan) { bdSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { bdFore(ctx, t, u, pan); },
  },
  sheep: {
    animal: 'sheep', tag: 'LITTLE SHEEP', color: '#FFA8D0', get title() { return M.FORMAT.portrait ? [['Little', 'Sheep'], ['and the'], ['Warm', 'Sweater']] : [['Little', 'Sheep'], ['and the', 'Warm Sweater']]; },
    pos16: [1290, 968], s16: 0.95, pos9: [760, 1640], s9: 0.8, bye: 'Baa, baa, goodnight!',
    groundExtra(ctx, t, n) { shGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = SH_T(), [px] = shPos(t), [ax] = APOS;
      st.dx = px - ax;
      st.shorn = shShorn(t);
      const hug = bump(t, g.tHug + 0.35, 0.6);
      st.hug = hug;
      st.wave = Math.max(sc === 'animal' || sc === 'all' ? 0.25 : 0.05, hug);
      st.hop = 0.5 * hopOn(allWords(/^(baa|tuck|woolly|thank)/i), t, 0.42) + (sc === 'all' ? 0.12 * Math.max(0, Math.sin(TAU * u)) : 0);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.8;
      else if (t > g.tClip - 0.4 && t < g.tClip + 2.2) st.look = 0.6;
      else if (t > g.tSpun - 0.3 && t < g.tKnit + 0.4) st.look = 0.9;
      else st.look = -0.6;
      st.sleep = shSleep(t); st.lie = prog(st.sleep, 0.05, 0.6);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; st.open = 0; }
    },
    lookAt(t, u) {
      const G = SH_GEO(), g = SH_T(), [x, y] = shPos(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      if (T.kara2 && t > g.tKnit - 0.5 && t < g.A2.t1 + 0.5 && !(t > g.tHug - 0.5 && t < g.tHug + 2)) return [G.kbubble[0], G.kbubble[1]];
      if (T.kara2 && t > g.tSpun - 0.3 && t < g.tKnit - 0.5) return [G.wheel[0], G.wheel[1] - 200];
      return [x, y - 190 * ASC];
    },
    sky(ctx, t, u, pan) { shSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { shFore(ctx, t, u, pan); },
  },
  bat: {
    animal: 'bat', tag: 'LITTLE BAT', color: '#C9A2FF', get title() { return M.FORMAT.portrait ? [['Little', 'Bat'], ['and the'], ['Echoes']] : [['Little', 'Bat'], ['and the', 'Echoes']]; },
    pos16: [1290, 820], s16: 0.88, pos9: [720, 1560], s9: 0.78, bye: 'Squeak, squeak, goodnight!', noButterflies: true,
    groundExtra(ctx, t, n) { btTree(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const [ax, ay] = APOS, p = btPos(t), enter = springU(u, 4, SPRING.bouncy);
      st.dx = p.x - ax; st.dy = p.y - ay - (1 - enter) * 400 - 6 * Math.sin(t * 2.2); st.sc = p.sc;
      st.hang = p.hang; st.fly = p.fly; st.flap = p.flap; st.roll = p.roll; st.wrap = p.wrap;
      st.squeak = btSqueakK(t); st.earGlow = btEarGlow(t);
      st.look = p.hang > 0.5 ? 0 : (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) ? -0.8 : -0.6;
      st.sleep = p.sleep;
      if (p.sleep > 0.5) { st.blink = 1; st.open = 0; st.squeak = 0; }
    },
    lookAt(t, u) {
      const G = BT_GEO(), p = btPos(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      return [p.x, p.y - (p.hang > 0.5 ? -120 : 160) * ASC * p.sc];
    },
    sky(ctx, t, u, pan) { btSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { btFore(ctx, t, u, pan); },
  },
  rooster: {
    animal: 'rooster', tag: 'LITTLE ROOSTER', color: '#FFA36B', get title() { return M.FORMAT.portrait ? [['Little', 'Rooster'], ['and the'], ['Morning', 'Sun']] : [['Little', 'Rooster'], ['and the', 'Morning Sun']]; },
    pos16: [1312, 975], s16: 0.95, pos9: [700, 1640], s9: 0.8, bye: 'Doodle-doo, goodnight!',
    groundExtra(ctx, t, n) { roGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = RO_T(), [px, py, k] = roPos(t), [ax, ay] = APOS, m = roMove(t);
      st.dx = px - ax; st.dy = py - ay; st.sc = k;
      st.crow = roCrowK(t);
      st.clock = roClockK(t, u); st.clockA = t * 5;
      const inFlight = m > 0.02 && m < 0.98;
      st.wave = inFlight ? 1 : Math.max(sc === 'animal' || sc === 'all' ? 0.2 : 0.04, 0.7 * hopOn(allWords(/^(party|play)/i), t, 0.8));
      st.hop = inFlight || st.crow > 0.3 ? 0 : 0.4 * hopOn(allWords(/^(proud|loud|cows?|everyone)/i), t, 0.4);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.8;
      else if (st.clock > 0.3) st.look = 0;
      else st.look = -0.6;
      st.sleep = roSleep(t); st.sit = prog(st.sleep, 0.2, 0.7);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; }
    },
    lookAt(t, u) {
      const G = RO_GEO(), g = RO_T(), [x, y, k] = roPos(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      if (T.kara2 && t > g.tCrow - 0.9 && t < g.A2.t0 + 0.5) return [G.kbubble[0], G.kbubble[1]];
      if (T.kara2 && t > g.tBody - 0.3 && t < g.tCrow) return [x, y - 80 * ASC];
      return [x, y - 190 * ASC * k];
    },
    sky(ctx, t, u, pan) { roSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { roFore(ctx, t, u, pan); },
  },
  whale: {
    animal: 'whale', tag: 'LITTLE WHALE', color: '#8FD3FF', get title() { return M.FORMAT.portrait ? [['Little', 'Whale\u2019s'], ['Song']] : [['Little', 'Whale\u2019s', 'Song']]; },
    pos16: [1380, 960], s16: 0.95, pos9: [760, 1700], s9: 0.78, bye: 'Ooo, ooo, goodnight!', noFlowers: true, noButterflies: true,
    ground: '#5EC0EA', ground2: '#3E9FD6',
    groundExtra(ctx, t, n) { whSea(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = WH_T();
      st.wave = Math.max(0.9 * hopOn(allWords(/^(family|mama)/i), t, 1.0), sc === 'animal' ? 0.25 : 0.05);
      st.hop = 0.3 * hopOn(allWords(/^(boat|far)$/i), t, 0.5);
      st.spout = bump(t, g.tSing + 0.3, 1.0) + bump(t, g.AL.t0 + 0.5, 1.0) + bump(t, g.tNote + 0.2, 0.7) * 0.6;
      st.rock = whRock(t);
      st.sleep = whSleep(t);
      st.look = -0.7;
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; st.spout = 0; }
    },
    lookAt(t, u) {
      const g = WH_T(), G = WH_GEO();
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      if (T.kara2 && t > g.tSing && t < g.A2.t1 + 2) { const [mx, my] = whMouth(true, t); return [mx, my - 40]; }
      if (T.all && t > T.all.t0 && t < T.all.t1 + 2) { const [mx, my] = whMouth(true, t); return [mx, my - 60]; }
      return M.FORMAT.portrait ? [760, 1500] : [1330, 800];
    },
    sky(ctx, t, u, pan) { whSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { whFore(ctx, t, u, pan); },
  },
  giraffe: {
    animal: 'giraffe', tag: 'LITTLE GIRAFFE', color: '#FFC24D', get title() { return M.FORMAT.portrait ? [['Little', 'Giraffe'], ['and the'], ['Tall', 'Trees']] : [['Little', 'Giraffe'], ['and the', 'Tall Trees']]; },
    pos16: [1335, 975], s16: 1.08, pos9: [700, 1640], s9: 0.8, bye: 'Munch, munch, goodnight!', ground: '#D3CE78', ground2: '#BDBC62', noFlowers: true,
    groundExtra(ctx, t, n) { giGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = GI_T(), s0 = giState(t);
      st.stretch = s0.stretch; st.lean = s0.lean; st.lie = s0.lie; st.sleep = s0.sleep;
      st.munch = giMunchK(t) * (1 - st.sleep);
      st.leaf = (1 - prog(t, g.tHigh2 + 0.6, g.tHigh2 + 1.0)) * prog(t, g.tYummy - 0.3, g.tYummy) * (1 - st.sleep);
      const yawn = Math.max(bump(t, g.tSleepy + 0.4, 0.7), T.outro ? 0.8 * bump(t, T.outro.t0 + 0.4, 0.6) : 0);
      if (yawn > 0.05) st.open = Math.max(st.open || 0, yawn);
      st.hop = st.lie > 0.05 ? 0 : 0.35 * hopOn(allWords(/^(tall|yumm)/i), t, 0.4);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.8;
      else if (st.stretch > 0.6 && st.lean > 0.3) st.look = 0.5;
      else st.look = -0.6;
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.munch = 0; }
    },
    lookAt(t, u) {
      const G = GI_GEO(), g = GI_T();
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      if (T.kara2 && t > g.tNeck2 - 0.3 && t < g.tSleepy) return giHeadXY(t);
      return giHeadXY(t);
    },
    sky(ctx, t, u, pan) { giSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { giFore(ctx, t, u, pan); },
  },
  ladybug: {
    animal: 'ladybug', tag: 'LITTLE LADYBUG', color: '#FF7A7A', title: [['Little', 'Ladybug'], ['and the', 'Spots']],
    get pos16() { return LB_SEAT(); }, s16: 0.78, get pos9() { return LB_SEAT(); }, s9: 0.69, bye: 'Spot by spot, goodnight!',
    groundExtra(ctx, t, n) { lbPlant(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = LB_T(), [x, y, k, fly] = lbPos(t), [ax, ay] = APOS;
      st.dx = x - ax; st.dy = y - ay; st.sc = k; st.fly = fly; st.spots = 7; st.spotGlow = (i) => lbGlow(i, t);
      st.hop = fly > 0.05 ? 0 : Math.max(0.45 * hopOn(g.counts.map(([t0]) => ({ t0 })), t, 0.4), 0.5 * hopOn(allWords(/^(hello|please|smile)/i), t, 0.45));
      st.wave = Math.max(sc === 'animal' || sc === 'all' ? 0.4 : 0.08, hopOn(allWords(/^hello/i), t, 1.4));
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.9;
      else if (t > g.bird0 && t < g.bird3) st.look = -0.7;
      else st.look = -0.3;
      st.sleep = prog(t, g.tNight, g.tNight + 1.6);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; }
    },
    lookAt(t, u) {
      const g = LB_T(), [x, y, k] = lbPos(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) { const [bx, by] = LB_P(...LB_BUBBLE); return [bx, by]; }
      if (t > g.bird0 + 0.6 && t < g.bird3 - 0.8) { const [bx, by] = lbBirdPos(t); return [bx, by]; }
      return [x, y - 150 * ASC * k];
    },
    sky(ctx, t, u, pan) { lbSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { lbFore(ctx, t, u, pan); },
  },
  mole: {
    animal: 'mole', tag: 'LITTLE MOLE', color: '#FF9FB0', get title() { return M.FORMAT.portrait ? [['Little', 'Mole'], ['and the World'], ['Underground']] : [['Little', 'Mole'], ['and the World', 'Underground']]; },
    pos16: [1290, 612], s16: 0.85, pos9: [519, 1330], s9: 0.75, bye: 'Down below, goodnight!',
    groundExtra(ctx, t, n) { moGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = MO_T(), [mx, my, msc, stage] = moMoleXY(t), [px, py] = MO_P(mx, my), [ax, ay] = APOS, k = MO_K(), dy = panK(t) * H * 0.9;
      st.dx = px - ax; st.dy = py - ay - 6 * Math.sin(t * 2.2); st.sc = msc;
      const digW = Math.max(hopOn(g.digs.map((x) => ({ t0: x })), t, 0.7), hopOn(g.digs2.map((x) => ({ t0: x })), t, 0.7));
      st.dig = Math.max(digW, stage === 1 ? 1 : 0, 0.9 * bump(t, g.tDive - 0.4, 0.5));
      st.hop = stage ? 0 : 0.35 * hopOn(allWords(/^(wiggl|grow|friend)/i), t, 0.4);
      st.wave = sc === 'animal' || sc === 'all' ? 0.6 : 0.1;
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.9;
      else if (T.kara2 && t > T.kara2.t0 && t < g.tDive && !stage) st.look = -0.3;
      if (stage === -1 || (stage === 1 && moDive(t) > 0.5)) { const [, hy] = MO_P(MO_HILL[0], MO_HILL[1] - 40); st.clip = (c) => c.rect(-W, -H, 3 * W, hy + dy + H); }
      else if (stage === 2) { const [cx, cy, rx, ry] = MO_CH, [sx, sy] = MO_P(cx, cy), [tx, ty] = MO_P(1462, 740); st.clip = (c) => { c.ellipse(sx, sy + dy, rx * k, ry * k, 0, 0, TAU); c.rect(tx, ty + dy, 90 * k, 140 * k); }; }
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; st.dig = 0; }
    },
    lookAt(t, u) {
      const g = MO_T(), [mx, my, msc] = moMoleXY(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return MO_P(MO_BUB[0], MO_BUB[1]);
      if (T.kara2 && t > T.kara2.t0 - 0.3 && t < g.tSeeds + 1.2) return MO_P(1240, 760);
      if (T.kara2 && t > g.tSeeds + 1.2 && t < T.kara2.t1 + 1) return MO_P(1500, 860);
      if (T.animal2 && t > g.tGrow - 0.2 && t < g.tGrow + 2.5) return MO_P(MO_SEED[0], 560);
      return MO_P(mx, my - 190 * msc);
    },
    sky(ctx, t, u, pan) { moSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { moFore(ctx, t, u, pan); },
  },
  robin: {
    animal: 'robin', tag: 'LITTLE ROBIN', color: '#FF9A6B', title: [['Little', 'Robin'], ['and the', 'Cozy Nest']],
    pos16: [1330, 713], s16: 0.9, pos9: [610, 1252], s9: 0.74, bye: 'Tweet, tweet, goodnight!',
    groundExtra(ctx, t, n) { rbGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = RB_T(), m = rbMove(t), [px, py] = rbPos(t), [ax, ay] = APOS;
      st.dx = px - ax; st.dy = py - ay;
      st.sit = prog(t, g.tMove + 0.75, g.tMove + 1.05);
      const inFlight = m > 0.02 && m < 0.98;
      st.hop = inFlight ? 0 : (st.sit > 0.5 ? 0.25 : 0.45) * hopOn(allWords(/^(tweet|twig)/i), t, 0.4);
      st.wave = inFlight ? 1 : Math.max(sc === 'animal' || sc === 'all' ? 0.3 : 0.06, 0.8 * bump(t, (g.tWind + g.tStorm) / 2 + 0.4, 1.2));
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.5;
      else if (t > g.tEggs - 0.3 && t < g.tEggs + 2.2) st.look = 0.8;
      else if (t > g.tTwigs - 0.2 && t < g.tBabies + 1.5) st.look = 0.7;
      else if (st.sit > 0.5) st.look = -0.6;
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; }
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, g = RB_T(), [nx, ny, ns] = RB_NEST(), [px, py] = rbPos(t);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) { const [bx, by] = RB_BUBBLE(); return [bx, by]; }
      if (T.kara2 && t > T.kara2.t0 - 0.3 && t < g.tBabies + 1.5) return [nx, ny - 60 * ns];
      return [px, py - 200 * ASC];
    },
    sky(ctx, t, u, pan) { rbSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { rbFore(ctx, t, u, pan); },
  },
  elephant: {
    animal: 'elephant', tag: 'LITTLE ELEPHANT', color: '#B8C4F0', get title() { return M.FORMAT.portrait ? [['Little', 'Elephant'], ['and the'], ['Wonderful', 'Trunk']] : [['Little', 'Elephant'], ['and the', 'Wonderful Trunk']]; },
    pos16: [1400, 948], s16: 1.12, pos9: [790, 1655], s9: 0.86, bye: 'Toot, toot, goodnight!', ground: '#CBD67A', ground2: '#B3C463', noFlowers: true,
    groundExtra(ctx, t, n) { elGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = EL_T(), p = elPose(t);
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      const aw = 1 - st.sleep;
      st.tu = p.tu * aw; st.td = p.td * aw; st.tr = p.tr * aw; st.twave = p.tw * aw; st.spray = p.sp * aw; st.fruit = p.fr * aw;
      st.hop = Math.max(0.5 * hopOn([{ t0: g.tHooray }, { t0: g.tOne }, { t0: g.tTwo }, { t0: g.tThree }], t, 0.45), 0.35 * hopOn(allWords(/^splash/i), t, 0.4));
      st.wave = Math.max(sc === 'animal' || sc === 'all' ? 0.35 : 0.08, 0.6 * p.sp);
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) st.look = -0.9;
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; }
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, G = EL_GEO();
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) return [G.bubble[0], G.bubble[1]];
      if (T.kara2 && T.animal2 && t > T.kara2.t0 && t < T.animal2.t1 + 0.5) return elTip(t);
      return P ? [790, 1440] : [1400, 690];
    },
    sky(ctx, t, u, pan) { elSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { elFore(ctx, t, u, pan); },
  },
  kitten2: {
    animal: 'kitty', tag: 'LITTLE KITTY', color: '#FFB870', title: [['Little', 'Kitty'], ['and the', 'Dreams']],
    pos16: [1420, 905], s16: 1.12, pos9: [800, 1610], s9: 0.92, bye: 'Purr, purr, goodnight!',
    groundExtra(ctx, t, n) { kdCushion(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = KD_T();
      st.hop = Math.max(0.45 * hopOn([{ t0: g.tString }, { t0: g.tSun }, { t0: g.tBird }], t, 0.45), 0.3 * hopOn(allWords(/^(purr)/i), t, 0.4));
      st.wave = sc === 'animal' || sc === 'all' ? 0.35 : 0.08;
      if (t > g.tString - 0.3 && t < g.tBird + 2.2) st.look = 0.55;
      st.drowsy = prog(t, g.a2, g.a2 + 8);
      st.yawn = Math.max(T.outro ? bump(t, T.outro.t0 - 3.2, 0.9) : 0, T.kara2 && T.animal2 ? bump(t, (T.kara2.t1 + T.animal2.t0) / 2 - 2, 1.0) : 0);
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; }
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, g = KD_T(), B = KD_BUB();
      if (T.animal1 && t > T.animal1.t0 - 0.3 && t < T.animal1.t1 + 0.8) { const [bx, by] = KD_FAIRY(); return [bx, by]; }
      if (t > g.tString - 0.2 && t < g.tBird + 2.5) { const i = t < g.tSun ? 0 : t < g.tBird ? 1 : 2; return [B[i][0], B[i][1]]; }
      if (t > g.tStar - 0.2 && t < g.tStar + 2.5) return [B[3][0], B[3][1]];
      return P ? [800, 1420] : [1420, 700];
    },
    sky(ctx, t, u, pan) { kdSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { kdFore(ctx, t, u, pan); },
  },
  turtle: {
    animal: 'turtle', tag: 'LITTLE TURTLE', color: '#A6E77A', title: [['Little', 'Turtle'], ['Slow and', 'Steady']],
    pos16: [1400, 935], s16: 1.0, pos9: [855, 1655], s9: 0.78, bye: 'Step by step, goodnight!',
    groundExtra(ctx, t, n) { tuGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = TU_T();
      st.walk = tuWalk(t); st.step = t * 1.35; st.dx = tuDx(t);
      st.hide = tuHide(t);
      st.hop = Math.max(0.5 * hopOn(allWords(/^(steady|me)\b/i), t, 0.45), 0.6 * bump(t, g.tOut + 0.35, 0.25));
      st.wave = sc === 'animal' || sc === 'all' ? 0.35 : 0.08;
      if (t > g.tSee - 0.3 && t < g.tSee + 6) st.look = t < g.tTree - 0.2 ? -0.9 : 0.6;
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.walk = 0; }
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, g = TU_T(), [ax, ay] = APOS;
      if (T.kara2 && t > g.tShell - 0.5 && t < g.tOut + 0.6) return [ax, ay - 110 * ASC];
      if (t > g.tFlower - 0.3 && t < g.tTree - 0.2) { const [fx, fy] = TU_FLOWER(); return [fx, fy - 60]; }
      if (t > g.tTree - 0.2 && t < g.tTree + 2) { const [tx, ty] = TU_TREE(); return [tx, ty]; }
      return P ? [855, 1450] : [1400, 690];
    },
    sky(ctx, t, u, pan) { tuSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { tuFore(ctx, t, u, pan); },
  },
  butterfly: {
    animal: 'butterfly', tag: 'LITTLE BUTTERFLY', color: '#FFB347', title: [['Little', 'Butterfly'], ['and the', 'Caterpillar']],
    pos16: [1640, 790], s16: 0.82, pos9: [850, 1585], s9: 0.74, bye: 'Flutter, flutter, goodnight!', noButterflies: true,
    groundExtra(ctx, t, n) { bfGarden(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = BF_T();
      st.wave = Math.max(0.9 * hopOn(allWords(/^(flutter|fly|flight)/i), t, 0.9), sc === 'animal' || sc === 'all' ? 0.45 : 0.12);
      st.hop = Math.max(0.4 * hopOn(allWords(/^(free|new|sky|bright)\b/i), t, 0.5), 0.6 * bump(t, g.tArrive + 0.15, 0.3));
      const o0 = T.outro ? T.outro.t0 : T.end;
      st.land = E.inOutSine(prog(t, o0 - 2.2, o0 - 0.2));
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.wave = 0; }
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, g = BF_T(), G = bfGeo();
      if (T.kara2 && t > g.tEgg - 0.5 && t < g.tChrys - 0.4) { const [x, y] = bfOnLeaf(G.leafA, 0.6, 0); return [x, y]; }
      if (T.kara2 && t >= g.tChrys - 0.4 && t < g.tFly) return [G.hang[0], G.hang[1] + 60];
      return P ? [850, 1400] : [1640, 600];
    },
    sky(ctx, t, u, pan) { bfSky(ctx, t, u, pan); },
    fore(ctx, t, u, pan) { bfFore(ctx, t, u, pan); },
  },
  squirrel: {
    animal: 'squirrel', tag: 'LITTLE SQUIRREL', color: '#FFB27A', title: [['Little', 'Squirrel'], ['and the', 'Hidden Nuts']],
    pos16: [1470, 900], s16: 1.1, pos9: [840, 1665], s9: 0.88, bye: 'Dig, dig, goodnight!', noFlowers: true,
    ground: '#B9C76A', ground2: '#A4B45C',
    groundExtra(ctx, t, n) { sqGround(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = SQ_T();
      st.wave = Math.max(0.9 * hopOn(allWords(/^(quick|seek|hide|twig)/i), t, 0.9), sc === 'animal' || sc === 'all' ? 0.3 : 0.08);
      st.hop = Math.max(0.4 * hopOn(allWords(/^(small|week|full|tummy)/i), t, 0.45), 0.5 * bump(t, g.tBack + 1.15, 0.3));
      st.dig = Math.max(hopOn(allWords(/^dig/i), t, 0.55), bump(t, g.tHere + 0.1, 0.5), bump(t, g.tBack - 0.2, 0.6));
      st.acorn = t < g.tHere + 0.05 ? 1 : prog(t, g.tBack + 0.85, g.tBack + 1.1);
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.dig = 0; }
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, g = SQ_T(), [bx, gy] = SQ_BED();
      if (T.kara2 && t > g.tStore - 0.6 && t < (T.animal2 ? T.animal2.t1 : g.tStore + 8) + 0.5) return [bx, gy + 40];
      if (t > g.tBack - 1.2 && t < g.tBack + 1.2) return [bx, gy + 40];
      if (T.kara2 && t > g.tWinter - 0.5 && t < g.tStore - 0.6) { const [tx, ty] = SQ_TREE(); return [tx, ty]; }
      return P ? [840, 1400] : [1470, 640];
    },
    sky(ctx, t, u, pan) {
      const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t), g = SQ_T(), a2 = a2T();
      sqTree(ctx, t, n, dy);
      if (!T.kara2) return;
      // the squirrel's guess: acorns playing hide and seek behind a big leaf (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [470, 1130] : [1500, 430], r = (P ? 130 : 120) * q;
          ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
          for (const [qx, qy, rr] of (P ? [[700, 1400, 13], [610, 1310, 20]] : [[1440, 640, 12], [1470, 565, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
          ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
          ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
          const cs = r / 120;
          ctx.save(); ctx.translate(bx, by); ctx.scale(cs, cs);
          // the seeker: an acorn with its eyes shut, counting
          ctx.save(); ctx.translate(-48, 8 + 3 * Math.sin(t * 3)); sqAcorn(ctx, 0, 0, 26, -0.08); ctx.translate(0, 12); cuteFace(ctx, 15, { blink: 1 }); ctx.restore();
          // the hider: peeks out from behind a big orange leaf
          const peek = 0.5 + 0.5 * Math.sin(t * 2.4);
          ctx.save(); ctx.translate(40 + 14 * peek, 14); ctx.rotate(0.25 * peek); sqAcorn(ctx, 0, 0, 24, 0); ctx.translate(0, 11); cuteFace(ctx, 14, { happy: 1 }); ctx.restore();
          ctx.save(); ctx.translate(30, 14); ctx.rotate(-0.3);
          aShape(ctx, () => { ctx.moveTo(0, -60); ctx.quadraticCurveTo(44, -30, 0, 58); ctx.quadraticCurveTo(-44, -30, 0, -60); }, '#F2A33A', 4);
          ctx.strokeStyle = 'rgba(46,51,96,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, 64); ctx.stroke();
          ctx.restore();
          otext(ctx, '1, 2, 3...', -48, -50, 26, '#FFD84A');
          ctx.restore();
          for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.62 + 0.12 * (j % 2)), by - r * (0.25 - 0.3 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
          ctx.restore();
        }
      }
      // words that explain it, in the clear space between Kara and the garden; gone before the last chorus
      if (t < a2) {
        const [lx, ly] = SQ_LABEL(), fs = P ? 72 : 64;
        ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = 1 - prog(t, a2 - 1.2, a2);
        const A2 = T.animal2 || { t0: g.tStore + 4, t1: g.tStore + 12 };
        const s1 = 1 - prog(t, g.tStore - 0.4, g.tStore + 0.1);
        if (s1 > 0.01) { ctx.save(); ctx.globalAlpha *= s1; label(ctx, u, U(g.tWinter) + 0.1, lx, ly, 'WINTER', fs, '#BFE9FF', 'food is hard to find'); ctx.restore(); }
        const s2 = 1 - prog(t, A2.t0 - 0.3, A2.t0 + 0.2);
        if (t > g.tStore - 0.2 && s2 > 0.01) { ctx.save(); ctx.globalAlpha *= s2; label(ctx, u, U(g.tStore) + 0.1, lx, ly, 'STORE NUTS!', fs, '#FFD84A', 'hide them for later'); ctx.restore(); }
        const s3 = 1 - prog(t, g.tSnow - 0.3, g.tSnow + 0.2);
        if (t > A2.t0 - 0.3 && s3 > 0.01) { ctx.save(); ctx.globalAlpha *= s3; label(ctx, u, U(A2.t0) + 0.1, lx, ly, 'AUTUMN: HIDE', fs, '#FFB27A', 'lots of nuts in lots of places'); ctx.restore(); }
        if (t > g.tSnow - 0.3) label(ctx, u, U(g.tSnow) + 0.1, lx, ly, 'WINTER: FIND', fs, '#FFFFFF', 'dig them up and eat them');
        ctx.restore();
      }
    },
    fore(ctx, t, u, pan) {
      const g = SQ_T(), amt = (0.55 * prog(t, g.tNear - 0.6, g.tNear + 1.6) + 0.45 * prog(t, g.tSnow - 0.6, g.tSnow + 1)) * (1 - 0.55 * prog(t, PAN0 + 2, PAN0 + 4));
      if (amt > 0.01) pbSnow(ctx, t, amt);
    },
  },
  dolphin: {
    animal: 'dolphin', tag: 'LITTLE DOLPHIN', color: '#9FE0FF', title: [['Little', 'Dolphin'], ['and the', 'Salty', 'Sea']],
    pos16: [1420, 910], s16: 1.12, pos9: [800, 1665], s9: 0.92, bye: 'Splash, splash, goodnight!', noFlowers: true, noButterflies: true,
    ground: '#5EC0EA', ground2: '#3E9FD6',
    groundExtra(ctx, t, n) { dolSea(ctx, t, n); },
    animate(st, t, u, sc, env) {
      const g = DOL_T();
      st.wave = Math.max(0.9 * hopOn(allWords(/^(swish|play)/i), t, 0.9), sc === 'animal' ? 0.3 : 0.06);
      st.hop = 0.5 * hopOn(allWords(/^(splash|splashing)/i), t, 0.5);
      st.jump = Math.max(0, ...allWords(/^away/i).map((w) => Math.sin(Math.PI * clamp((t - w.t0 + 0.1) / 1.2))));
      st.spout = bump(t, g.tSea + 0.6, 1.1) + (T.all ? bump(t, T.all.t0 + 0.4, 0.9) : 0);
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
      if (st.sleep > 0.5) { st.blink = 1; st.hop = 0; st.jump = 0; }
    },
    lookAt(t, u) {
      const g = DOL_T(), [ox, oy, sc] = DOL_HILL();
      if (T.kara2 && t > g.tRiver - 0.8 && t < g.tSea) return [ox - 20 * sc, oy - 250 * sc];
      if (T.kara2 && t >= g.tSea && t < T.kara2.t1 + 1) return [ox + 150 * sc, oy + 60];
      if (T.animal2 && t > T.animal2.t0 && t < T.animal2.t1 + 0.5) { const [cx, cy] = DOL_CLOUD(); return [cx, cy]; }
      return M.FORMAT.portrait ? [800, 1450] : [1400, 700];
    },
    sky(ctx, t, u, pan) {
      const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t);
      dolHill(ctx, t, n, dy);
      if (!T.kara2) return;
      const g = DOL_T(), a2 = a2T();
      // the dolphin's guess: a giant bag of chips salting the waves (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [700, 1090] : [1665, 430], r = (P ? 130 : 120) * q;
          ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
          for (const [qx, qy, rr] of (P ? [[760, 1400, 13], [735, 1300, 20]] : [[1460, 650, 12], [1530, 570, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
          ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
          ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
          const cs = r / 120;
          ctx.save(); ctx.translate(bx, by); ctx.scale(cs, cs);
          ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 112, 84, 0, 0, TAU); ctx.clip();
          // little waves at the bottom of the bubble
          ctx.fillStyle = '#5EC0EA'; ctx.beginPath(); ctx.moveTo(-130, 90); ctx.lineTo(-130, 36); for (let i = 0; i < 7; i++) { const xx = -130 + i * 40; ctx.quadraticCurveTo(xx + 20, 22 + 6 * Math.sin(t * 4 + i), xx + 40, 36); } ctx.lineTo(150, 90); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
          // salt grains and chips tumbling out of the bag into the waves
          for (let j = 0; j < 14; j++) { const ph = (t * 0.8 + j / 14) % 1, x = -6 + (j % 7) * 12 + 18 * ph + 5 * Math.sin(ph * 7 + j), y = -24 + ph * 66;
            ctx.save(); ctx.globalAlpha *= Math.sin(ph * Math.PI); ctx.translate(x, y); ctx.rotate(j + t * 2);
            if (j % 4 === 0) aShape(ctx, () => ctx.ellipse(0, 0, 9, 6, 0, 0, TAU), '#FFD45A', 2.5); else { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.fillRect(-4, -4, 8, 8); ctx.strokeRect(-4, -4, 8, 8); }
            ctx.restore(); }
          ctx.restore();
          // the chip bag, tipped over, shaking
          ctx.save(); ctx.translate(-34, -34); ctx.rotate(-2.2 + 0.12 * Math.sin(t * 9));
          aShape(ctx, () => { ctx.moveTo(-30, -40); ctx.lineTo(30, -40); ctx.lineTo(36, 40); ctx.lineTo(-36, 40); ctx.closePath(); }, '#FF6F7F', 4);
          ctx.fillStyle = '#FFD45A'; ctx.beginPath(); ctx.ellipse(0, 4, 20, 14, 0.3, 0, TAU); ctx.fill();
          ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, -30); ctx.stroke();
          ctx.restore();
          ctx.restore();
          for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.62 + 0.12 * (j % 2)), by - r * (0.25 - 0.3 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
          ctx.restore();
        }
      }
      // the sun lifts water up into a little cloud; the salt stays in the sea
      dolCloud(ctx, t, u, dy);
      // words that explain it, above the hill; gone before the last chorus
      if (t < a2) {
        const [lx, ly] = DOL_LABEL(), fs = P ? 68 : 62;
        ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = 1 - prog(t, a2 - 1.2, a2);
        const A2 = T.animal2 || { t0: T.kara2.t1 + 2, t1: T.kara2.t1 + 10 };
        const s1 = 1 - prog(t, g.tSea - 0.4, g.tSea + 0.1);
        if (s1 > 0.01) { ctx.save(); ctx.globalAlpha *= s1; label(ctx, u, U(g.tRiver) + 0.1, lx, ly, 'RIVERS', fs, '#9FE0FF', 'carry tiny bits of salt from rocks'); ctx.restore(); }
        const s2 = 1 - prog(t, A2.t0 - 0.2, A2.t0 + 0.4);
        if (t > g.tSea - 0.2 && s2 > 0.01) { ctx.save(); ctx.globalAlpha *= s2; label(ctx, u, U(g.tSea) + 0.2, lx, ly, 'INTO THE SEA!', fs, '#FFD84A', 'the salt stays in the sea'); ctx.restore(); }
        const s3 = T.all ? 1 - prog(t, T.all.t0 - 0.2, T.all.t0 + 0.4) : 1;
        if (t > A2.t0 - 0.2 && s3 > 0.01) { ctx.save(); ctx.globalAlpha *= s3; label(ctx, u, U(A2.t0) + 0.2, lx, ly, 'WATER GOES UP', fs, '#FFFFFF', 'the sun lifts water, the salt stays'); ctx.restore(); }
        ctx.restore();
      }
    },
  },
  polarbear: {
    animal: 'polarbear', tag: 'LITTLE POLAR BEAR', color: '#BFE9FF', title: [['Little', 'Polar', 'Bear'], ['and the', 'Snowflakes']],
    pos16: [1400, 890], s16: 1.05, pos9: [790, 1690], s9: 0.9, bye: 'Soft and slow, goodnight!', noFlowers: true, noButterflies: true,
    ground: '#EAF4FF', ground2: '#D3E4F8',
    groundExtra(ctx, t, n) {   // snow sparkles and two little snowy pine trees
      for (let i = 0; i < 16; i++) { const x = hash01(i, 51) * W, y = pick(900, 1540) + 60 + hash01(i, 52) * pick(160, 330); ctx.globalAlpha = (0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.7)) * (1 - 0.5 * n); star5(ctx, x, y, 5 + 4 * hash01(i, 53), '#FFFFFF', i); }
      ctx.globalAlpha = 1;
      for (const [x, y, s] of (M.FORMAT.portrait ? [[1010, 1530, 0.85]] : [[1720, 880, 0.95], [1850, 900, 0.75]])) pbTree(ctx, x, y, s, n, t);
    },
    animate(st, t, u, sc, env) {
      const g = PB_T();
      st.wave = Math.max(0.9 * hopOn(allWords(/^(dancing|twinkle)/i), t, 1.0), sc === 'animal' ? 0.25 : 0.05);
      st.hop = 0.35 * hopOn(allWords(/^(sugar|pretty|hills)/i), t, 0.45);
      st.catchK = E.inOutSine(prog(t, g.tCatch - 1.4, g.tCatch - 0.6)) * (1 - E.inOutSine(prog(t, g.tCatch + 0.9, g.tCatch + 1.8)));
      const fall = prog(t, g.tCatch - 1.3, g.tCatch + 0.2);
      st.flake = fall > 0 ? 1 - prog(t, (T.all ? T.all.t0 : g.tCatch + 6) + 1, (T.all ? T.all.t0 : g.tCatch + 6) + 2.5) : 0; st.flakeFall = fall;
      if (t > g.tCatch + 0.2 && t < g.tCatch + 0.9) st.hop = Math.max(st.hop, 0.4 * Math.sin(Math.PI * prog(t, g.tCatch + 0.2, g.tCatch + 0.9)));
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.5, T.end + 0.4) : prog(t, T.end + 0.2, T.end + 1.4); if (st.sleep > 0.5) st.blink = 1;
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, g = PB_T(), [fx, fy] = PB_FLAKE();
      if (t > g.tIce - 1 && t < g.tCatch - 1.3) return [fx, fy];
      if (T.all && t > T.all.t0 + 0.5 && t < g.tStar + 3) { const [sx, sy] = PB_STAR(); return [sx, sy]; }
      return P ? [790, 1420] : [1400, 640];
    },
    sky(ctx, t, u, pan) {
      if (!T.kara2) return;
      const P = M.FORMAT.portrait, g = PB_T(), dy = pan * H * 0.9;
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
      // the guess: a smiling cloud sprinkling sugar into a sugar bowl (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [700, 1130] : [1640, 440], r = (P ? 130 : 120) * q;
          ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
          for (const [qx, qy, rr] of (P ? [[780, 1420, 13], [745, 1320, 20]] : [[1460, 630, 12], [1520, 560, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
          ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
          ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
          const cs = r / 120;
          ctx.save(); ctx.translate(bx, by); ctx.scale(cs, cs);
          // sugar grains falling from the little cloud into the bowl
          for (let j = 0; j < 12; j++) { const ph = (t * 0.9 + j / 12) % 1, x = -34 + (j % 6) * 14 + 6 * Math.sin(ph * 6 + j), y = -28 + ph * 74;
            ctx.save(); ctx.globalAlpha *= Math.sin(ph * Math.PI); ctx.translate(x, y); ctx.rotate(j + t); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.fillRect(-4, -4, 8, 8); ctx.strokeRect(-4, -4, 8, 8); ctx.restore(); }
          // the cloud
          const cp = [[-38, -52, 22], [-12, -64, 28], [18, -60, 25], [42, -48, 18], [0, -44, 26]];
          ctx.fillStyle = C.ink; for (const [px, py, pr] of cp) { ctx.beginPath(); ctx.arc(px, py + 3 * Math.sin(t * 2), pr + 3, 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#E8F1FF'; for (const [px, py, pr] of cp) { ctx.beginPath(); ctx.arc(px, py + 3 * Math.sin(t * 2), pr - 2, 0, TAU); ctx.fill(); }
          ctx.save(); ctx.translate(2, -52 + 3 * Math.sin(t * 2)); cuteFace(ctx, 26, { happy: 1 }); ctx.restore();
          // the sugar bowl with a spoon
          ctx.save(); ctx.translate(0, 62); ctx.rotate(0.05 * Math.sin(t * 3));
          ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(44, -40); ctx.stroke(); ctx.strokeStyle = '#C9CED8'; ctx.lineWidth = 4; ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, -6, 38, 10, 0, 0, TAU); ctx.fill();
          aShape(ctx, () => { ctx.moveTo(-42, -8); ctx.quadraticCurveTo(-40, 30, 0, 30); ctx.quadraticCurveTo(40, 30, 42, -8); ctx.closePath(); }, '#FF9EC6', 4);
          ctx.fillStyle = '#FFFFFF'; for (const xx of [-20, 0, 20]) { ctx.beginPath(); ctx.arc(xx, 12, 4, 0, TAU); ctx.fill(); }
          ctx.restore();
          ctx.restore();
          for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.62 + 0.12 * (j % 2)), by - r * (0.25 - 0.3 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
          ctx.restore();
        }
      }
      // the BIG snowflake: drifts in on "ice", zooms in on "six", its six arms light up one by one, then it rises and becomes a star
      const [fx, fy, fr] = PB_FLAKE(), k = springU(u, U(g.tIce) - 0.3, SPRING.gentle);
      if (k > 0.01 && t < g.tStar + 1) {
        const zoom = 0.42 + 0.58 * E.outBack(prog(t, g.tSix - 0.2, g.tSix + 1.0), 1.4);
        const up = T.all ? E.inOutSine(prog(t, T.all.t0 + 0.5, g.tStar)) : 0;
        const [sx, sy] = PB_STAR(), x = lerp(fx, sx, up) + 10 * Math.sin(t * 0.9) * (1 - up), y = lerp(fy + 50 * (1 - E.outCubic(prog(t, g.tIce - 0.3, g.tIce + 1.6))), skyY(sy, pan), up) + 6 * Math.sin(t * 1.3);
        const r = fr * Math.min(1.05, k) * zoom * (1 - 0.6 * up), fade = 1 - prog(t, g.tStar - 0.3, g.tStar + 0.5);
        const dt = Math.max(0.3, (g.tWhite - g.tSix - 0.4) / 6), hi = [];
        for (let i = 0; i < 6; i++) { const h = prog(t, g.tSix + 0.4 + i * dt, g.tSix + 0.65 + i * dt); hi.push(h * (1 - 0.6 * prog(t, g.tWhite + 1.5, g.tWhite + 3))); }
        ctx.save(); ctx.globalAlpha = Math.min(1, k) * fade; ctx.translate(x, y);
        haloGlow(ctx, r * 0.9, '200,235,255', 0.55);
        pbFlake(ctx, 0, 0, r, 0.22 * t, '#FFFFFF', hi);
        // count the arms: 1..6 pop up at the tips
        const na = (1 - prog(t, T.animal2 ? T.animal2.t1 : g.tWhite + 6, (T.animal2 ? T.animal2.t1 : g.tWhite + 6) + 1)) * (1 - up);
        if (na > 0.01) for (let i = 0; i < 6; i++) {
          const kk = springU(u, U(g.tSix + 0.4 + i * dt), SPRING.bouncy); if (kk <= 0.01) continue;
          const a = i * Math.PI / 3 - Math.PI / 2 + 0.22 * t;
          ctx.save(); ctx.globalAlpha *= na; ctx.translate(Math.cos(a) * (r + 40), Math.sin(a) * (r + 40)); ctx.scale(kk, kk); otext(ctx, String(i + 1), 0, 16, P ? 50 : 46, '#FFD84A'); ctx.restore();
        }
        ctx.restore();
      }
      // words that explain it, in the clear space; gone before the last chorus
      if (t < a2) {
        const [lx, ly] = PB_LABEL(), fs = P ? 72 : 62;
        ctx.save(); ctx.globalAlpha = 1 - prog(t, a2 - 1.2, a2);
        const sw1 = 1 - prog(t, g.tSix - 0.4, g.tSix + 0.1);
        if (sw1 > 0.01) { ctx.save(); ctx.globalAlpha *= sw1; label(ctx, u, U(g.tIce) + 0.1, lx, ly, 'TINY ICE', fs, '#BFE9FF', 'snowflakes are made of tiny bits of ice'); ctx.restore(); }
        const sw2 = T.all ? 1 - prog(t, T.all.t0 + 0.2, T.all.t0 + 0.8) : 1;
        if (t > g.tSix - 0.2 && sw2 > 0.01) { ctx.save(); ctx.globalAlpha *= sw2; label(ctx, u, U(g.tSix) + 0.3, lx, ly, 'SIX ARMS!', fs, '#FFD84A', 'most snowflakes have six arms'); ctx.restore(); }
        if (T.all && t > T.all.t0 + 0.6) { const q = prog(t, T.all.t0 + 0.6, T.all.t0 + 1.2); ctx.save(); ctx.globalAlpha *= q; otext(ctx, 'no two look the same!', lx, ly, P ? 56 : 50, '#E8F4FF'); ctx.restore(); }
        ctx.restore();
      }
    },
    fore(ctx, t, u, pan) {
      const g = PB_T(), ch = T.all ? prog(t, T.all.t0 - 1, T.all.t0 + 1) * (1 - prog(t, T.end, T.end + 3)) : 0;
      const amt = (0.55 + 0.45 * ch) * (1 - 0.55 * prog(t, PAN0 + 2, PAN0 + 4));
      pbSnow(ctx, t, amt);
      // the snowflake that became a star stays in the night sky
      const sk = prog(t, g.tStar - 0.4, g.tStar + 0.6);
      if (sk > 0.01) { const [sx, sy] = PB_STAR(); bigStar(ctx, sx, skyY(sy, pan), M.FORMAT.portrait ? 34 : 30, sk * (1 - 0.3 * prog(t, PAN0 + 2.6, PAN0 + 3.6)), t); }
    },
  },
  koala: {
    animal: 'koala', tag: 'LITTLE KOALA', color: '#C8D3E8', title: [['Little', 'Koala'], ['and the', 'Sleepy', 'Night']],
    pos16: [1440, 900], s16: 1.05, pos9: [790, 1690], s9: 0.88, bye: 'Hush, hush, goodnight!',
    animate(st, t, u, sc, env) {
      st.wave = Math.max(0.9 * hopOn(allWords(/^(hug|wide)/i), t, 1.2), sc === 'animal' ? 0.12 : 0);
      st.hop = 0.3 * hopOn(allWords(/^(play|seek|rise)/i), t, 0.45);
      const ce = wordsIn('animal2', /^(close|eyes)/i), dr = wordsIn('animal2', /^(dream|until)/i)[0];
      if (ce.length && t > ce[0].t0 && t < (dr ? dr.t0 : ce[0].t0 + 1.6) - 0.05) st.blink = 1;
      st.sleep = T.outro ? prog(t, T.outro.t0 + 1.5, T.end + 0.4) : prog(t, T.end + 0.2, T.end + 1.4); if (st.sleep > 0.5) st.blink = 1;
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait;
      if (T.kara2 && t > T.kara2.t0 - 1 && t < T.kara2.t1 + 2) { const [sx, sy] = KOALA_SHELF(), [rx, ry0, ry1] = KOALA_RULER(), g = KOALA_T(); return t < g.tTidy ? [rx, (ry0 + ry1) / 2] : [sx, sy]; }
      return P ? [790, 1420] : [1440, 640];
    },
    sky(ctx, t, u, pan) {
      if (!T.kara2) return;
      const P = M.FORMAT.portrait, n = nightK(t), dy = pan * H * 0.9;
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0, g = KOALA_T();
      // a sleepy crescent moon rises as night comes; stays for the end card
      const mk = prog(t, NIGHT0 + 4, NIGHT1);
      if (mk > 0.01) { const [mx, my] = P ? [880, 600] : [1760, 380]; moon(ctx, mx, skyY(my + 60 * (1 - E.outCubic(mk)), pan), P ? 70 : 64, 0.2, { alpha: mk * mk, happy: 1, rot: -0.25 }); }
      ctx.save(); ctx.translate(0, dy);
      // the guess: two sleepy eyes playing hide and seek behind a little blanket (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [560, 1110] : [1130, 470], r = (P ? 130 : 120) * q;
          ctx.save(); ctx.globalAlpha = Math.min(1, q);
          for (const [qx, qy, rr] of (P ? [[720, 1400, 13], [660, 1300, 20]] : [[1340, 640, 12], [1270, 580, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
          ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
          ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
          const cs = r / 120, peek = 0.5 + 0.5 * Math.sin(t * 3.2);
          ctx.save(); ctx.translate(bx, by); ctx.scale(cs, cs);
          ctx.save(); ctx.beginPath(); ctx.rect(-110, -100, 220, 118); ctx.clip();
          for (const d of [-1, 1]) { const ex = d * 30 + 8 * Math.sin(t * 1.6), ey = 20 - 52 * peek;   // two big eyes peeking up
            aShape(ctx, () => ctx.ellipse(ex, ey, 24, 28, 0, 0, TAU), '#FFFFFF', 5);
            ctx.fillStyle = '#16121C'; ctx.beginPath(); ctx.arc(ex + 4 * Math.sin(t * 2), ey + 4, 12, 0, TAU); ctx.fill();
            ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + 4 * Math.sin(t * 2) - 4, ey, 4, 0, TAU); ctx.fill(); }
          ctx.restore();
          aShape(ctx, () => ctx.roundRect(-92, 10, 184, 56, 22), '#B79CFF', 5);   // the blanket they hide behind
          ctx.fillStyle = '#FFE36B'; for (let j = 0; j < 5; j++) star5(ctx, -64 + j * 32, 36 + (j % 2) * 10, 8, '#FFE36B', j);
          ctx.restore();
          ctx.restore();
        }
      }
      // GROW: a glowing height chart; a little star marker climbs it on "grow"
      const al = (1 - prog(t, a2 - 1.2, a2));
      const kr = springU(u, U(g.tGrow) - 0.4, SPRING.bouncy) * al;
      if (kr > 0.01) {
        const [rx, ry0, ry1] = KOALA_RULER(), hgt = ry1 - ry0, up = E.outCubic(prog(t, g.tGrow, g.tGrow + 2.2));
        ctx.save(); ctx.globalAlpha = Math.min(1, kr); ctx.translate(rx, ry1); ctx.scale(1, Math.min(1.05, kr)); ctx.translate(-rx, -ry1);
        aShape(ctx, () => ctx.roundRect(rx - 34, ry0, 68, hgt, 14), mixh('#FFE6A3', '#BFC8F0', n * 0.6), 5);
        ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
        for (let i = 1; i < 10; i++) { const yy = ry1 - hgt * i / 10; ctx.lineWidth = i % 5 ? 3 : 5; ctx.beginPath(); ctx.moveTo(rx - 34, yy); ctx.lineTo(rx - 34 + (i % 5 ? 18 : 30), yy); ctx.stroke(); }
        // the marker: a little koala-grey heart-star that climbs higher
        const my = ry1 - hgt * (0.35 + 0.45 * up);
        ctx.save(); ctx.translate(rx + 6, my); haloGlow(ctx, 26, '255,230,140', 0.5 * up); ctx.restore();
        ctx.strokeStyle = '#FF8FB1'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(rx - 40, my); ctx.lineTo(rx + 40, my); ctx.stroke();
        star5(ctx, rx + 6, my - 2, 22 + 3 * Math.sin(t * 4), '#FFD84A', 0);
        // little up arrows while it grows
        if (up > 0.02 && up < 0.99) for (let j = 0; j < 2; j++) { const ph = (t * 1.4 + j / 2) % 1; ctx.globalAlpha = Math.min(1, kr) * Math.sin(ph * Math.PI); otext(ctx, '^', rx + 62, my + 30 - ph * 60, 44, '#FFE36B'); }
        ctx.restore();
      }
      // TIDY UP: jumbled memories (star, ABC block, heart, ball) float onto a little shelf, one by one; at the last chorus they drift up and become stars
      const ks = springU(u, U(g.tTidy) - 0.5, SPRING.gentle);
      if (ks > 0.01 && t < a2 + 4) {
        const [sx, sy] = KOALA_SHELF(), sw = P ? 330 : 300;
        const shelfA = Math.min(1, ks) * al;
        if (shelfA > 0.01) { ctx.save(); ctx.globalAlpha = shelfA;
          aShape(ctx, () => ctx.roundRect(sx - sw / 2, sy, sw, 18, 8), mixh('#C98A52', '#8C7AA8', n * 0.6), 5);
          for (const d of [-1, 1]) aShape(ctx, () => ctx.roundRect(sx + d * (sw / 2 - 30) - 7, sy + 16, 14, 26, 5), mixh('#A8703E', '#6E5E90', n * 0.6), 4);
          ctx.restore(); }
        for (let i = 0; i < 4; i++) {
          const t0 = g.tTidy + 0.2 + i * 0.55, p = E.inOutCubic(prog(t, t0, t0 + 1.0));
          const jx = sx + (i % 2 ? 1 : -1) * (sw * 0.6 + hash01(i, 401) * 50), jy = sy - 70 + hash01(i, 402) * 110;
          const fx = sx - sw * 0.36 + i * sw * 0.24, fy = sy - 34;
          const rise = E.inCubic(prog(t, a2 - 1 + i * 0.25, a2 + 3 + i * 0.25));
          let x = lerp(jx, fx, p) + 10 * Math.sin(t * 2 + i) * (1 - p) + rise * (P ? 200 : 260), y = lerp(jy, fy, p) - rise * (P ? 220 : 260) + 6 * Math.sin(t * 2.3 + i) * (1 - p);
          ctx.save(); ctx.globalAlpha = Math.min(1, ks) * (1 - prog(t, a2 + 2 + i * 0.25, a2 + 3.5 + i * 0.25)); ctx.translate(x, y); ctx.rotate((1 - p) * 0.5 * Math.sin(t * 1.7 + i * 2));
          haloGlow(ctx, 30, '255,236,170', 0.35 + 0.3 * rise);
          if (rise > 0.5) star5(ctx, 0, 0, 20, '#FFF6D5', t);
          else if (i === 0) star5(ctx, 0, 0, 30, '#FFD84A', 0);
          else if (i === 1) { aShape(ctx, () => ctx.roundRect(-26, -26, 52, 52, 8), '#7FD3FF', 4); text(ctx, 'ABC', 0, 9, font(22, 800, UI), C.ink, 'center'); }
          else if (i === 2) aShape(ctx, () => { ctx.moveTo(0, 22); ctx.bezierCurveTo(-36, -4, -22, -34, 0, -14); ctx.bezierCurveTo(22, -34, 36, -4, 0, 22); }, '#FF8FB1', 4);
          else { aShape(ctx, () => ctx.arc(0, 0, 24, 0, TAU), '#FFB347', 4); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 16, -0.6, 1.2); ctx.stroke(); }
          ctx.restore();
        }
      }
      ctx.restore();
      // words that explain it, in the clear space; gone before the last chorus
      if (t < a2) {
        const [lx, ly] = KOALA_LABEL(), fs = P ? 70 : 62;
        ctx.save(); ctx.globalAlpha = 1 - prog(t, a2 - 1.2, a2);
        const sw1 = 1 - prog(t, g.tTidy - 0.4, g.tTidy + 0.1);
        if (sw1 > 0.01) { ctx.save(); ctx.globalAlpha *= sw1; label(ctx, u, U(g.tGrow) + 0.1, lx, ly, 'GROW!', fs, '#FFD84A', 'your body grows while you sleep'); ctx.restore(); }
        if (t > g.tTidy - 0.2) label(ctx, u, U(g.tTidy) + 0.3, lx, ly, 'TIDY UP!', fs, '#9BE7FF', 'your brain keeps what you learned');
        ctx.restore();
      }
    },
  },
  snail: {
    animal: 'snail', tag: 'LITTLE SNAIL', color: '#B6F08A', title: [['Little', 'Snail'], ['and the', 'Tiny Seed']],
    pos16: [1575, 900], s16: 1.0, pos9: [860, 1660], s9: 0.82, bye: 'Slow, slow, goodnight!',
    groundExtra(ctx, t, n) { snailGarden(ctx, t, n); },
    animate(st, t, u, sc, env) {
      st.stretch = Math.max(hopOn(allWords(/^(stretch|up)/i), t, 1.0), 0.25 * hopOn(allWords(/^(tall|climb)/i), t, 0.8));
      st.hop = 0.5 * hopOn(allWords(/^(hooray|steady)/i), t, 0.5);
      st.wave = sc === 'animal' || sc === 'all' ? 0.4 : 0.1;
      st.sleep = prog(t, T.end + 0.2, T.end + 1.4); if (st.sleep > 0.5) st.blink = 1;
    },
    lookAt(t, u) {
      const P = M.FORMAT.portrait, [bx, gy] = SNAIL_BED(), ph = SNAIL_PLANT(t);
      if (T.kara2 && t > T.kara2.t0 - 1 && t < (T.animal2 ? T.animal2.t1 : T.kara2.t1) + 2) return [bx, gy - ph.stemH * 0.8];
      return P ? [860, 1400] : [1575, 640];
    },
    sky(ctx, t, u, pan) {
      if (!T.kara2) return;
      const P = M.FORMAT.portrait, dy = pan * H * 0.9;
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
      // the guess: a little seed stretching and cheering "hooray" (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [700, 1150] : [1600, 430], r = (P ? 130 : 120) * q;
          ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
          for (const [qx, qy, rr] of (P ? [[780, 1420, 13], [745, 1320, 20]] : [[1480, 640, 12], [1530, 560, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
          ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
          ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
          // the seed, arms up, stretching taller and taller
          const cs = r / 120, st2 = 0.5 + 0.5 * Math.sin(t * 4);
          ctx.save(); ctx.translate(bx, by + 18 * cs); ctx.scale(cs, cs * (1 + 0.12 * st2));
          for (const d of [-1, 1]) { ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(d * 30, -6); ctx.quadraticCurveTo(d * 56, -40, d * (44 + 10 * st2), -78 - 10 * st2); ctx.stroke(); ctx.strokeStyle = '#C98A52'; ctx.lineWidth = 6; ctx.stroke(); }
          aShape(ctx, () => ctx.ellipse(0, 0, 40, 52, 0, 0, TAU), '#D9995C', 5);
          ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-14, -22, 10, 16, -0.4, 0, TAU); ctx.fill();
          cuteFace(ctx, 34, { happy: 1, open: 0.5 + 0.3 * st2 });
          ctx.restore();
          for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.62 + 0.12 * (j % 2)), by - r * (0.25 - 0.3 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
          ctx.restore();
        }
      }
      // words that explain it, in the clear space between Kara and the garden; gone before the last chorus
      if (t < a2) {
        const ph = SNAIL_PLANT(t), [lx, ly] = P ? [540, 700] : [800, 520], l2 = P ? 860 : 680, fs = P ? 50 : 46;
        ctx.save(); ctx.globalAlpha = 1 - prog(t, a2 - 1, a2);
        const swap = 1 - prog(t, ph.tFl - 0.6, ph.tFl);
        if (swap > 0.01 && ph.tR < 1e8) {
          ctx.save(); ctx.globalAlpha *= swap;
          label(ctx, u, U(ph.tR) + 0.1, lx, ly, 'ROOT', P ? 74 : 66, '#F7D7A8', 'it grows DOWN to drink water');
          if (ph.tSp < 1e8) label(ctx, u, U(ph.tSp) + 0.1, lx, l2, 'SPROUT', P ? 74 : 66, '#B6F08A', 'it grows UP to the light');
          ctx.restore();
        }
        const qf = prog(t, ph.tFl + 0.1, ph.tFl + 0.7) * (1 - prog(t, (T.all ? T.all.t0 : ph.tFl + 9) + 4, (T.all ? T.all.t0 : ph.tFl + 9) + 5));
        if (qf > 0.02) { ctx.save(); ctx.globalAlpha *= qf; otext(ctx, 'sun + water + soil + time...', lx, ly, fs, '#FFE3A3'); otext(ctx, 'a FLOWER!', lx, ly + (P ? 110 : 100), P ? 74 : 66, '#FFD84A'); ctx.restore(); }
        ctx.restore();
      }
    },
  },
  lamb: {
    animal: 'lamb', tag: 'LITTLE LAMB', color: '#B8E0FF', title: [['Little', 'Lamb'], ['and the', 'Rain']],
    pos16: [1290, 885], s16: 1.08, pos9: [860, 1700], s9: 0.9, bye: 'Baa, baa, goodnight!',
    groundExtra(ctx, t, n) {   // the pond: rain ripples while it rains, stars reflected at night
      const [px, py, rx, ry] = LAMB_POND();
      ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fillStyle = mixh('#5CC2EA', '#1A2466', n); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.clip();
      ctx.fillStyle = `rgba(255,255,255,${0.25 * (1 - n)})`; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(px - rx * 0.55 + i * rx * 0.36, py - ry * 0.4 + (i % 2) * ry * 0.5, 34, 5, 0, 0, TAU); ctx.fill(); }
      for (let i = 0; i < 12; i++) { ctx.globalAlpha = n * (0.4 + 0.5 * Math.sin(t * 2 + i)); star5(ctx, px - rx + hash01(i, 141) * rx * 2, py - ry + hash01(i, 142) * ry * 2, 4 + 3 * hash01(i, 143), '#FFF4C7', t * 0.3 + i); }
      ctx.globalAlpha = 1;
      // ripples where raindrops land
      const ra = LAMB_RAIN(t);
      if (ra > 0.01) for (let i = 0; i < 9; i++) {
        const per = 1.1 + 0.5 * hash01(i, 151), ph = ((t + hash01(i, 152) * per) / per) % 1, cyc = Math.floor((t + hash01(i, 152) * per) / per);
        const x = px + (hash01(i * 31 + cyc, 153) - 0.5) * rx * 1.4, y = py + (hash01(i * 17 + cyc, 154) - 0.5) * ry * 1.1;
        ctx.globalAlpha = ra * (1 - ph) * 0.9; ctx.strokeStyle = mixh('#FFFFFF', '#CFE0FF', n); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(x, y, 6 + 34 * ph, 2 + 8 * ph, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    },
    animate(st, t, u, sc, env) {
      st.wave = Math.max(hopOn(allWords(/^(pitter|patter|drip|tapping)/i), t, 0.6), sc === 'animal' || sc === 'all' ? 0.35 : 0.08);
      st.hop = 0.35 * hopOn(allWords(/^(drop|baa|flowers)/i), t, 0.45);
    },
    lookAt(t, u) { const P = M.FORMAT.portrait; return T.kara2 && t > T.kara2.t0 - 1 && t < T.kara2.t1 + 2 ? LAMB_CLOUD() : (P ? [860, 1400] : [1290, 640]); },
    sky(ctx, t, u, pan) {
      if (!T.kara2) return;
      const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t);
      const [px, py, rx, ry] = LAMB_POND(), [cx, cy] = LAMB_CLOUD();
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
      const sw = wordsIn('kara2', /^sun/i)[0], cw = wordsIn('kara2', /^cloud/i)[0], rw = wordsIn('kara2', /^(rain|down)/i)[0];
      const tS = sw ? sw.t0 : T.kara2.t0, tC = cw ? cw.t0 : tS + 3, tR = rw ? rw.t0 : tC + 1.5;
      ctx.save(); ctx.translate(0, dy);
      // the guess: a giant watering can sprinkling flowers in the sky (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [640, 1130] : [1640, 450], r = (P ? 130 : 120) * q;
          ctx.save(); ctx.globalAlpha = Math.min(1, q);
          for (const [qx, qy, rr] of (P ? [[800, 1430, 13], [740, 1340, 20]] : [[1380, 620, 12], [1470, 560, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
          ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
          ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
          // three little flowers at the bottom of the bubble
          for (let j = 0; j < 3; j++) { const fx = bx + (j - 1) * r * 0.45, fy = by + r * 0.42, sc2 = r / 120;
            ctx.strokeStyle = '#4E9A4A'; ctx.lineWidth = 5 * sc2; ctx.beginPath(); ctx.moveTo(fx, fy + 26 * sc2); ctx.lineTo(fx, fy); ctx.stroke();
            for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + t; ctx.fillStyle = ['#FF8FB8', '#B79CFF', '#FF9A5C'][j]; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 9 * sc2, fy + Math.sin(a) * 9 * sc2, 7 * sc2, 0, TAU); ctx.fill(); }
            ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.arc(fx, fy, 5 * sc2, 0, TAU); ctx.fill(); }
          // the watering can, tipping and pouring
          const tip = 0.35 + 0.15 * Math.sin(t * 3), cs = r / 120;
          ctx.save(); ctx.translate(bx - r * 0.25, by - r * 0.22); ctx.scale(cs, cs); ctx.rotate(tip);
          aShape(ctx, () => { ctx.moveTo(30, -10); ctx.lineTo(92, -44); ctx.lineTo(98, -34); ctx.lineTo(34, 10); ctx.closePath(); }, '#7FC8F8', 4);   // spout
          aShape(ctx, () => ctx.ellipse(100, -40, 9, 12, -0.5, 0, TAU), '#7FC8F8', 4);
          ctx.beginPath(); ctx.arc(-14, -40, 26, Math.PI, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#5DAEEA'; ctx.stroke();   // handle
          aShape(ctx, () => ctx.roundRect(-50, -36, 82, 66, 14), '#5DAEEA', 5);   // can
          ctx.save(); ctx.translate(-9, -3); cuteFace(ctx, 30, { happy: 1 }); ctx.restore();
          ctx.restore();
          // drops pouring from the spout onto the flowers
          for (let j = 0; j < 6; j++) { const ph = (t * 1.6 + j / 6) % 1, sx = bx - r * 0.25 + r * 0.62, sy = by - r * 0.2;
            const x = sx + (j % 3 - 1) * r * 0.1 + ph * r * 0.08, y = sy + ph * r * 0.55; ctx.globalAlpha = Math.min(1, q) * Math.sin(ph * Math.PI);
            ctx.fillStyle = '#5DAEEA'; ctx.beginPath(); ctx.ellipse(x, y, 4 * cs, 7 * cs, 0, 0, TAU); ctx.fill(); }
          ctx.restore();
        }
      }
      // warm air shimmering over the pond after "sun", little drops floating up to the cloud
      const up = prog(t, tS - 0.3, tS + 1.2) * (1 - prog(t, a2 - 1, a2 + 1));
      if (up > 0.01) {
        ctx.save(); ctx.strokeStyle = `rgba(255,190,110,${0.55 * up * (1 - n * 0.6)})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); for (let j = 0; j <= 10; j++) { const yy = py - 30 - j * 9, xx = px + k * rx * 0.45 + 8 * Math.sin(j * 0.9 - t * 4 + k); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
        ctx.restore();
        for (let i = 0; i < 9; i++) {
          const per = 3.6, ph = ((t - tS) / per + i / 9) % 1; if (t < tS - 0.3 + ph * 0) {}
          const x0 = px + (hash01(i, 161) - 0.5) * rx * 1.5, x = lerp(x0, cx + (hash01(i, 162) - 0.5) * 140, E.inOutSine(ph)) + 14 * Math.sin(ph * 9 + i);
          const y = lerp(py - 20, cy + 40, ph), rr = (P ? 11 : 12) * (1 - 0.45 * ph);
          ctx.save(); ctx.globalAlpha = up * Math.min(1, ph * 5, (1 - ph) * 4) * (1 - 0.4 * n);
          aShape(ctx, () => ctx.arc(x, y, rr, 0, TAU), mixh('#BFE6FF', '#9FB7F0', n), 3);
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x - rr * 0.35, y - rr * 0.35, rr * 0.3, 0, TAU); ctx.fill();
          ctx.restore();
        }
      }
      // the cloud gathers, gets heavy and grey-blue, then rains; drifts away during the last chorus
      const k = springU(u, U(tS + 0.6), SPRING.gentle) * (1 - prog(t, a2 + 2, a2 + 6));
      if (k > 0.01) {
        const grow = 0.45 + 0.55 * E.inOutSine(prog(t, tS + 0.6, tC + 0.5)), heavy = prog(t, tC, tR) * (1 - 0.6 * prog(t, tR + 2, tR + 8));
        const drift = E.inOutSine(prog(t, a2 + 1, a2 + 6)) * (P ? 500 : 520);
        const R = (P ? 100 : 105) * grow * Math.min(1.05, k), x = cx + drift, y = cy + 4 * Math.sin(t * 1.4);
        const h2 = (v) => Math.round(v).toString(16).padStart(2, '0'), base = hexA('#FFFFFF').map((v, i) => v + (hexA('#AFC0E6')[i] - v) * heavy);
        const col = mixh('#' + base.map(h2).join(''), '#8C8FC9', n * 0.55);
        // rain first (behind the cloud)
        const ra = LAMB_RAIN(t);
        if (ra > 0.01) for (let i = 0; i < 16; i++) {
          const per = 0.9 + 0.3 * hash01(i, 171), ph = ((t + hash01(i, 172) * per) / per) % 1, cyc = Math.floor((t + hash01(i, 172) * per) / per);
          const dxr = (hash01(i * 13 + cyc, 173) - 0.5) * R * 2.4, xx = x + dxr - drift * 0, yy = lerp(y + R * 0.4, py - 4, ph);
          ctx.save(); ctx.globalAlpha = ra * Math.min(1, ph * 6, (1 - ph) * 10) * (1 - prog(t, a2 + 1, a2 + 3)); ctx.translate(xx, yy); ctx.scale(P ? 1.15 : 1.25, P ? 1.15 : 1.25);
          aShape(ctx, () => { ctx.moveTo(0, -11); ctx.quadraticCurveTo(8, 3, 0, 8); ctx.quadraticCurveTo(-8, 3, 0, -11); }, mixh('#7FC8F8', '#9FB7F0', n), 2.5);
          ctx.restore();
        }
        ctx.save(); ctx.globalAlpha *= Math.min(1, k * 1.4);
        const puffs = [[-1.05, 0.22, 0.52], [-0.55, -0.18, 0.66], [0.1, -0.38, 0.78], [0.72, -0.1, 0.64], [1.12, 0.25, 0.48], [0, 0.25, 0.7]];
        ctx.fillStyle = C.ink; for (const [a, b, c] of puffs) { ctx.beginPath(); ctx.arc(x + a * R, y + b * R, Math.max(0.5, c * R + 3.5), 0, TAU); ctx.fill(); }
        ctx.fillStyle = col; for (const [a, b, c] of puffs) { ctx.beginPath(); ctx.arc(x + a * R, y + b * R, Math.max(0.5, c * R - 3.5), 0, TAU); ctx.fill(); }
        ctx.save(); ctx.translate(x, y + R * 0.05); cuteFace(ctx, R * 0.8, { happy: heavy < 0.5 && t < tR ? 0 : 1, open: sectionAt(t) === 'all' ? 0.4 * P_ENV(t) : 0, blink: ((t + 0.7) % 3.9) < 0.13 ? 1 : 0, look: 0.4 }); ctx.restore();
        ctx.restore();
      }
      ctx.restore();
      // words that explain it, in the clear space between Kara and the lamb; gone before the last chorus
      if (t < a2) {
        const [lx, ly] = P ? [540, 720] : [850, 540], l2 = P ? 850 : 660, fs = P ? 44 : 40;
        ctx.save(); ctx.globalAlpha = 1 - prog(t, a2 - 1, a2);
        const qa = t < tS ? 0 : bump(t, tS + 1.6, 2.4);
        if (qa > 0.02) { ctx.save(); ctx.globalAlpha *= qa; otext(ctx, 'the sun warms the water... up it goes!', lx, l2, fs, '#FFE3A3'); ctx.restore(); }
        if (cw) label(ctx, u, U(cw.t0) + 0.2, lx, ly, 'CLOUD', P ? 74 : 66, '#B8E0FF', 'lots of tiny water drops');
        const qr = t < tR ? 0 : bump(t, tR + 3, 4.6);
        if (qr > 0.02) { ctx.save(); ctx.globalAlpha *= qr; otext(ctx, 'too heavy... down comes the RAIN!', lx, l2, fs, '#FFF2A8'); ctx.restore(); }
        ctx.restore();
      }
    },
  },
  penguin: {
    animal: 'penguin', tag: 'LITTLE PENGUIN', color: '#8FF5C8', title: [['Little', 'Penguin'], ['and', 'the', 'Dancing', 'Lights']],
    pos16: [1390, 880], pos9: [800, 1620], s16: 1.15, s9: 0.95, bye: 'Waddle, waddle, goodnight!', noFlowers: true,
    ground: '#EAF4FF', ground2: '#D3E4F8',
    groundExtra(ctx, t, n) {   // snow sparkles and a few snow mounds
      for (let i = 0; i < 16; i++) { const x = hash01(i, 51) * W, y = pick(900, 1540) + 60 + hash01(i, 52) * pick(160, 330); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.7); star5(ctx, x, y, 5 + 4 * hash01(i, 53), '#FFFFFF', i); }
      ctx.globalAlpha = 1;
    },
    animate(st, t, u, sc, env) {
      const dance = Math.max(hopOn(allWords(/^(wiggle|waddle|dance|dancing)/i), t, 0.9), sc === 'all' ? 0.5 : 0);
      st.roll = 0.14 * dance * Math.sin(t * 7); st.hop = 0.5 * hopOn(allWords(/^(dance|dancing)/i), t, 0.5);
      st.wave = sc === 'animal' || sc === 'all' ? 0.7 : 0.15;
    },
    lookAt(t, u) { return t > T.kara1.t0 + 2 ? (M.FORMAT.portrait ? [540, 520] : [960, 230]) : (M.FORMAT.portrait ? [800, 1350] : [1390, 640]); },
    sky(ctx, t, u, pan) {
      if (!T.kara1) return;
      const a = Math.max(0.7 * prog(t, T.kara1.t0 - 3, T.kara1.t0 + 1), nightK(t)) * (1 - 0.35 * prog(t, PAN0 + 2.6, PAN0 + 3.6));
      if (a <= 0.01) return;
      const P = M.FORMAT.portrait, base = skyY(P ? 420 : 170, pan), len = P ? 420 : 300;
      const nk = nightK(t), wl = Math.min(1, Math.max(0, (nk - 0.6) / 0.4));
      for (const [mode, wgt, cols] of [['source-over', 1 - wl, ['40,200,130', '40,170,220', '220,60,170']], ['lighter', wl * 0.6, ['89,255,176', '110,231,255', '255,138,216']]]) {
        if (wgt <= 0.01) continue;
        const oc = AUR_CANVAS(), ox = oc.getContext('2d'); ox.clearRect(0, 0, W, H); ox.globalCompositeOperation = 'lighter';
        ctx.save(); ctx.globalCompositeOperation = mode;
        [[cols[0], 0, 1], [cols[1], 2.1, 0.8], [cols[2], 4.2, 0.6]].forEach(([rgb, ph, amp]) => {
          for (let x = -20; x < W + 20; x += 7) {
            const top = base + 55 * Math.sin(x * 0.0035 + t * 0.5 + ph) + 25 * Math.sin(x * 0.011 - t * 0.9 + ph * 2) + (ph * 18);
            const al = wgt * a * amp * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.009 + t * 1.3 + ph * 3), 2));
            const g = ctx.createLinearGradient(0, top, 0, top + len);
            g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.15, `rgba(${rgb},${Math.min(1, 0.85 * al)})`); g.addColorStop(1, `rgba(${rgb},0)`);
            ox.fillStyle = g; ox.fillRect(x, top, 9, len);
          }
        });
        ctx.filter = `blur(${P ? 8 : 6}px)`; ctx.drawImage(oc, 0, 0); ctx.filter = 'none';
        ctx.restore();
      }
      // sparks from the Sun riding in to light the sky
      const sw = wordsIn('kara2', /^sparks/i)[0];
      if (sw) {
        const k = bump(t, sw.t0 - 0.5, 6.5);
        if (k > 0.02) {
          const [sx, sy] = P ? [120, skyY(980, pan)] : [140, skyY(520, pan)];
          ctx.save(); ctx.globalAlpha = k; sun(ctx, sx, sy, 40, { happy: 1 }); ctx.restore();
          for (let i = 0; i < 18; i++) {
            const p = ((t - sw.t0) * 0.45 + hash01(i, 61)) % 1, tx = 300 + hash01(i, 62) * (W - 500), ty = base + 60;
            const x = lerp(sx, tx, p), y = lerp(sy, ty, p) - Math.sin(p * Math.PI) * 80;
            ctx.save(); ctx.globalAlpha = k * Math.sin(p * Math.PI); star5(ctx, x, y, 7, '#FFF2A8', t * 3 + i); ctx.restore();
          }
        }
      }
      const sl = wordsIn('kara2', /^southern/i)[0];
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
      if (sl && t < a2 + 1) { ctx.save(); ctx.globalAlpha = 1 - prog(t, a2, a2 + 1); label(ctx, u, U(sl.t0) + 0.4, P ? 540 : 970, P ? 900 : 500, 'SOUTHERN LIGHTS', P ? 66 : 58, '#8FF5C8', 'tiny sparks from the Sun make the sky glow'); ctx.restore(); }
    },
  },
  bee: {
    animal: 'bee', tag: 'LITTLE BEE', color: '#FFCF3F', title: [['Little', 'Bee'], ['and the', 'Honey']],
    pos16: [1330, 880], s16: 1.05, pos9: [770, 1620], s9: 0.92, bye: 'Buzz, buzz, goodnight!',
    animate(st, t, u, sc, env) {
      st.wave = Math.max(hopOn(allWords(/^(buzz|fan|shake)/i), t, 0.7), sc === 'animal' || sc === 'all' ? 0.45 : 0.2);
      st.hop = 0.3 * hopOn(allWords(/^(flower|hive)/i), t, 0.45);
    },
    lookAt(t, u) { const P = M.FORMAT.portrait; return T.kara2 && t > T.kara2.t0 - 1 && t < T.kara2.t1 + 2 ? (P ? [870, 1000] : [1690, 400]) : (P ? [770, 1350] : [1330, 640]); },
    sky(ctx, t, u, pan) {
      const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t);
      const pc = (c) => c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number);
      const mx = (a, b, k) => { const A = pc(a), B = pc(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
      const dim = (col) => mx(col, '#3B3560', n * 0.5);
      const [hx, hy] = P ? [870, 1000] : [1690, 400];
      const gy = P ? 1520 : 880;
      const nw = wordsIn('kara2', /^nectar/i)[0], hw = wordsIn('kara2', /^honey/i)[0];
      const tN = nw ? nw.t0 : 1e9, tH = hw ? hw.t0 : 1e9;
      ctx.save(); ctx.translate(0, dy);
      // branch from the right edge + the hive hanging from it
      ctx.strokeStyle = dim('#7A5236'); ctx.lineWidth = 26; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W + 40, hy - 150); ctx.quadraticCurveTo(hx + 120, hy - 170, hx - 120, hy - 140); ctx.stroke();
      ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx, hy - 150); ctx.lineTo(hx, hy - 110); ctx.stroke();
      const R = P ? 110 : 120;
      const hive = () => { ctx.moveTo(hx - R * 0.35, hy - R); ctx.quadraticCurveTo(hx - R * 1.05, hy - R * 0.6, hx - R * 0.9, hy + R * 0.3); ctx.quadraticCurveTo(hx - R * 0.7, hy + R * 1.0, hx, hy + R * 1.05); ctx.quadraticCurveTo(hx + R * 0.7, hy + R * 1.0, hx + R * 0.9, hy + R * 0.3); ctx.quadraticCurveTo(hx + R * 1.05, hy - R * 0.6, hx + R * 0.35, hy - R); ctx.closePath(); };
      aShape(ctx, hive, dim('#E9B44C'), 6);
      ctx.save(); ctx.beginPath(); hive(); ctx.clip();
      ctx.strokeStyle = dim('#B9822E'); ctx.lineWidth = 5;
      for (let k = -2; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(hx, hy - R + k * R * 0.42 + R * 0.4, R * 1.2, R * 0.16, 0, 0, Math.PI); ctx.stroke(); }
      // honey glow inside once Kara sings "honey"
      const g = prog(t, tH - 0.2, tH + 2.5);
      if (g > 0) { ctx.globalAlpha = g * (0.8 + 0.15 * Math.sin(t * 3)); const gr = ctx.createRadialGradient(hx, hy + R * 0.3, 4, hx, hy + R * 0.3, R * 1.1); gr.addColorStop(0, '#FFF3A0'); gr.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = gr; ctx.fillRect(hx - R * 1.2, hy - R * 1.2, R * 2.4, R * 2.4); }
      ctx.restore();
      aShape(ctx, () => ctx.ellipse(hx, hy + R * 0.5, R * 0.2, R * 0.16, 0, 0, ATAU), dim('#4A3328'), 4);   // door
      // flowers on the ground
      const fl = P ? [[380, gy - 95], [490, gy - 70], [600, gy - 100]] : [[860, gy - 100], [980, gy - 75], [1100, gy - 105]];
      const FC = ['#FF8FB8', '#B79CFF', '#FF9A5C'];
      fl.forEach(([fx, fy], i) => {
        ctx.strokeStyle = dim('#4E9A4A'); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(fx, fy + 120); ctx.lineTo(fx, fy); ctx.stroke();
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.1 * Math.sin(t * 1.5 + i); aShape(ctx, () => ctx.ellipse(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 16, 12, a, 0, ATAU), dim(FC[i]), 4); }
        aShape(ctx, () => ctx.arc(fx, fy, 13, 0, ATAU), dim('#FFD84A'), 4);
      });
      // nectar drops travel from the flowers up to the hive after "nectar"
      if (t > tN - 0.2) for (let i = 0; i < 3; i++) {
        const per = 3.2, ph = ((t - tN) / per + i / 3) % 1, [fx, fy] = fl[i];
        const qx = (fx + hx) / 2, qy = Math.min(fy, hy) - 160;
        const x = (1 - ph) * (1 - ph) * fx + 2 * (1 - ph) * ph * qx + ph * ph * hx, y = (1 - ph) * (1 - ph) * fy + 2 * (1 - ph) * ph * qy + ph * ph * (hy + R * 0.5);
        ctx.save(); ctx.globalAlpha = Math.min(1, ph * 6, (1 - ph) * 6) * (1 - 0.5 * n); ctx.translate(x, y);
        ctx.scale(1.7, 1.7); aShape(ctx, () => { ctx.moveTo(0, -14); ctx.quadraticCurveTo(12, 4, 0, 10); ctx.quadraticCurveTo(-12, 4, 0, -14); }, '#FFE066', 3);
        ctx.restore();
      }
      ctx.restore();
      // labels
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
      if (nw && t < a2) {
        ctx.save(); ctx.globalAlpha = 1 - prog(t, a2 - 1, a2);
        label(ctx, u, U(nw.t0) + 0.2, P ? 540 : 860, P ? 720 : 520, 'NECTAR', P ? 74 : 66, '#FFB8D2', 'sweet juice from flowers');
        if (hw) { const q = t < hw.t0 ? 0 : bump(t, hw.t0 + 0.2, 7); if (q > 0.02) { ctx.globalAlpha *= q; otext(ctx, 'fan, fan... it turns into HONEY!', P ? 540 : 860, P ? 850 : 650, P ? 46 : 42, '#FFF2A8'); } }
        ctx.restore();
      }
    },
  },
  hedgehog: {
    animal: 'hedgehog', tag: 'LITTLE HEDGEHOG', color: '#F2A33A', title: [['Little', 'Hedgehog'], ['and the', 'Autumn Leaves']],
    pos16: [1330, 880], s16: 1.1, pos9: [770, 1620], s9: 0.95, bye: 'Snuffle, snuffle, goodnight!',
    animate(st, t, u, sc, env) {
      st.wave = Math.max(hopOn(allWords(/^(rustle|snuffle|crunchy)/i), t, 0.8), sc === 'animal' || sc === 'all' ? 0.3 : 0.08);
      st.hop = 0.35 * hopOn(allWords(/^(hat|dress|crunchy)/i), t, 0.45);
    },
    lookAt(t, u) { const P = M.FORMAT.portrait; return T.kara2 && t > T.kara2.t0 - 1 && t < T.kara2.t1 + 2 ? (P ? [860, 1080] : [1700, 420]) : (P ? [770, 1350] : [1330, 640]); },
    sky(ctx, t, u, pan) {
      const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t);
      const [tx, ty, R] = P ? [860, 1080, 190] : [1690, 470, 225];
      const gw = wordsIn('kara2', /^green/i)[0], c0 = gw ? gw.t0 - 0.3 : (T.kara2 ? T.kara2.t0 + 6 : 1e9);
      const turn = E.inOutSine(prog(t, c0, c0 + 3.2));
      const AUT = ['#F7C948', '#F2A33A', '#E8603C', '#D9483B', '#F5B841'];
      const pc = (c) => c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number);
      const mx = (a, b, k) => { const A = pc(a), B = pc(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
      const dim = (col) => mx(col, '#3B3560', n * 0.55);
      ctx.save(); ctx.translate(0, dy);
      // trunk + branches, standing on the ground
      const gy = P ? 1520 : 880;
      aShape(ctx, () => { ctx.moveTo(tx - 34, gy + 10); ctx.quadraticCurveTo(tx - 22, ty + R * 0.5, tx - 14, ty + 20); ctx.lineTo(tx + 14, ty + 20); ctx.quadraticCurveTo(tx + 22, ty + R * 0.5, tx + 34, gy + 10); ctx.closePath(); }, dim('#8A5A3C'), 6);
      // canopy: soft round clusters, green -> gold/orange/red
      for (let i = 0; i < 15; i++) {
        const a = hash01(i, 71) * TAU, r = R * (0.15 + 0.62 * Math.sqrt(hash01(i, 72)));
        const cx = tx + Math.cos(a) * r * 1.15, cy = ty + Math.sin(a) * r * 0.85 - R * 0.05;
        const k = Math.max(0, Math.min(1, turn * 1.6 - hash01(i, 73) * 0.6));
        const col = dim(mx('#7CC46A', AUT[i % AUT.length], k));
        const rr = R * (0.36 + 0.14 * hash01(i, 74)) * (1 + 0.02 * Math.sin(t * 1.3 + i));
        aShape(ctx, () => ctx.arc(cx, cy, rr, 0, TAU), col, 5);
      }
      // falling leaves once the colours have turned
      if (turn > 0.4) for (let i = 0; i < 12; i++) {
        const per = 7 + 3 * hash01(i, 81), ph = ((t - c0) / per + hash01(i, 82)) % 1;
        const lx = tx - R * 1.2 + hash01(i, 83) * R * 2.4 + 50 * Math.sin(ph * 7 + i), ly = ty + R * 0.3 + ph * (gy - ty - R * 0.1);
        ctx.save(); ctx.globalAlpha = Math.min(1, (turn - 0.4) * 2) * Math.min(1, (1 - ph) * 5); ctx.translate(lx, ly); ctx.rotate(Math.sin(ph * 9 + i) * 0.9);
        aShape(ctx, () => { ctx.moveTo(0, -16); ctx.quadraticCurveTo(14, 0, 0, 16); ctx.quadraticCurveTo(-14, 0, 0, -16); }, dim(AUT[i % AUT.length]), 3);
        ctx.restore();
      }
      ctx.restore();
      // labels: name the season on "cold", explain the colours on "green"
      const cw = wordsIn('kara2', /^(cold|autumn)/i)[0] || wordsIn('kara2', /^days/i)[0];
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
      if (cw && t < a2) {
        ctx.save(); ctx.globalAlpha = 1 - prog(t, a2 - 1, a2);
        label(ctx, u, U(cw.t0) + 0.2, P ? 540 : 900, P ? 720 : 560, 'AUTUMN', P ? 74 : 66, '#FFB27A', 'shorter days, colder nights');
        if (gw) { const q = t < gw.t0 ? 0 : bump(t, gw.t0 + 0.2, 6); if (q > 0.02) { ctx.globalAlpha *= q; otext(ctx, 'the green fades, red and gold show!', P ? 540 : 790, P ? 850 : 680, P ? 46 : 40, '#FFF2A8'); } }
        ctx.restore();
      }
    },
  },
  fox: {
    animal: 'fox', tag: 'LITTLE FOX', color: '#FFB27A', title: [['Little', 'Fox'], ['and', 'the', 'Comet']],
    pos16: [1360, 880], pos9: [760, 1620], s16: 1.2, s9: 1.0, bye: 'Swish, swish, goodnight!',
    animate(st, t, u, sc, env) {
      const sw = hopOn(allWords(/^(swish|swishing|zoom|zooming|wave)/i), t, 0.7);
      st.wave = Math.max(sw, sc === 'animal' || sc === 'all' ? 0.55 : 0.12);
      st.hop = 0.45 * hopOn(allWords(/^(zoom|zooming)/i), t, 0.45);
    },
    lookAt(t, u) { return T.kara1 && t > T.kara1.t0 + 1 ? (M.FORMAT.portrait ? [560, 560] : [980, 300]) : (M.FORMAT.portrait ? [760, 1350] : [1360, 620]); },
    sky(ctx, t, u, pan) {
      if (!T.kara1) return;
      const P = M.FORMAT.portrait;
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
      const vis = prog(t, T.kara1.t0 - 2, T.kara1.t0 + 1);
      if (vis <= 0.01) return;
      // the little Sun the comet loops around (shows with the science verse, sets at night)
      const [sx, sy0] = P ? [230, 700] : [780, 270], sy = skyY(sy0, pan);
      const sunA = (T.kara2 ? prog(t, T.kara2.t0 - 1, T.kara2.t0 + 0.5) : 0) * (1 - nightK(t));
      if (sunA > 0.01) { ctx.save(); ctx.globalAlpha = sunA; sun(ctx, sx, sy, P ? 52 : 44, { happy: 1 }); ctx.restore(); }
      // comet on a long loop: far away on the right, swings close past the Sun, then heads out again
      const per = 26, ph = ((t - T.kara1.t0 + 6) / per) % 1;
      const ang = Math.PI * 0.15 + ph * Math.PI * 2;
      const ex = P ? 340 : 520, ey = P ? 300 : 190;               // ellipse radii
      const cx0 = sx + ex * 0.92, cy0 = sy + (P ? 60 : 70);       // ellipse centre, the Sun sits near one end
      const hx = cx0 + ex * Math.cos(ang), hy = cy0 + ey * Math.sin(ang) * 0.55;
      const dx = hx - sx, dy = hy - sy, dist = Math.hypot(dx, dy) || 1;
      const near = Math.max(0.25, Math.min(1.6, (P ? 360 : 300) / dist));
      const tl = (P ? 300 : 280) * near * (0.5 + 0.5 * Math.max(sunA, 0.4));
      const ux = dx / dist, uy = dy / dist;
      ctx.save(); ctx.globalAlpha = vis; ctx.globalCompositeOperation = 'lighter';
      // two tails pointing away from the Sun: a straight blue ion tail and a curved golden dust tail
      for (const [rgb, curve, wdt, al] of [['160,225,255', 0, 1.2, 1.0], ['255,215,140', 0.35, 1.7, 0.75]]) {
        const steps = 26;
        for (let i = steps; i >= 0; i--) {
          const q = i / steps, bend = curve * q * q * tl;
          const px = hx + ux * tl * q - uy * bend, py = hy + uy * tl * q + ux * bend;
          const r = (P ? 32 : 28) * wdt * (0.35 + q * 0.9);
          const g = ctx.createRadialGradient(px, py, 0, px, py, r);
          g.addColorStop(0, `rgba(${rgb},${al * (1 - q) * 0.55})`); g.addColorStop(1, `rgba(${rgb},0)`);
          ctx.fillStyle = g; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
        }
      }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = vis;
      ctx.save(); ctx.translate(hx, hy); haloGlow(ctx, P ? 30 : 26, '190,235,255', 0.6); ctx.restore();
      const hr = P ? 26 : 22;
      const g2 = ctx.createRadialGradient(hx - hr * 0.3, hy - hr * 0.3, 1, hx, hy, hr * 1.3);
      g2.addColorStop(0, '#FFFFFF'); g2.addColorStop(1, '#9FDCFF');
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fillStyle = g2; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
      // labels: name it on "comet", explain it on "ice"/"dust", then point at the Sun warming it
      const cw = wordsIn('kara2', /^comet/i)[0], iw = wordsIn('kara2', /^(sun|glowing)/i)[0];
      if (cw && t < a2 + 1) {
        ctx.save(); ctx.globalAlpha = 1 - prog(t, a2, a2 + 1);
        label(ctx, u, U(cw.t0) + 0.3, P ? 540 : 950, P ? 1000 : 580, 'COMET!', P ? 74 : 66, '#9FE3FF', 'a big ball of ice and dust');
        if (iw) { const q = bump(t, iw.t0 + 0.2, 5); if (q > 0.02) { ctx.globalAlpha *= q; otext(ctx, 'near the Sun, the ice glows!', P ? 540 : 950, P ? 1150 : 700, P ? 50 : 44, '#FFF2A8'); } }
        ctx.restore();
      }
    },
  },
  kitten: {
    animal: 'kitten', tag: 'LITTLE KITTEN', color: '#C9B8FF', title: [['Little', 'Kitten,'], ['Where', 'Did', 'the', 'Sun', 'Go?']],
    pos16: [1390, 860], pos9: [800, 1600], s16: 1.3, s9: 1.05, bye: 'Spin, spin, goodnight!',
    animate(st, t, u, sc, env) { st.hop = hopOn(allWords(/^(meow|spin)/i), t, 0.4); st.wave = sc === 'animal' || sc === 'all' ? 0.5 : 0.1; },
    lookAt(t, u) { return t > T.kara2.t0 ? (M.FORMAT.portrait ? [700, 600] : [1010, 330]) : (M.FORMAT.portrait ? [800, 1350] : [1390, 600]); },
    sky(ctx, t, u, pan) {
      if (!T.kara2) return;
      const k = springU(u, U(T.kara2.t0) - 1, SPRING.bouncy); if (k <= 0.01) return;
      const [mx, my0] = M.FORMAT.portrait ? [700, 600] : [1010, 330], my = skyY(my0, pan), r = (M.FORMAT.portrait ? 120 : 105) * k;
      // little sun shining from the left
      const sx = mx - r * 2.3, sy = my - r * 0.1;
      sun(ctx, sx, sy, 34 * k, { happy: 1 });
      ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#FFE9A0';
      ctx.beginPath(); ctx.moveTo(sx, sy - 20); ctx.lineTo(mx, my - r); ctx.lineTo(mx, my + r); ctx.lineTo(sx, sy + 20); ctx.closePath(); ctx.fill(); ctx.restore();
      // the Earth, spinning
      haloGlow(ctx, r, '150,200,255', 0.3);
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.clip();
      ctx.fillStyle = '#3F8FE0'; ctx.fillRect(mx - r, my - r, 2 * r, 2 * r);
      const ph = t * 0.35;
      ctx.fillStyle = '#5CC46A';
      for (const [lon, lat, rx, ry] of [[0, -0.3, 0.5, 0.35], [1.4, 0.25, 0.35, 0.45], [2.6, -0.1, 0.55, 0.3], [4.0, 0.35, 0.3, 0.25], [5.1, -0.4, 0.4, 0.22]]) {
        const a = lon + ph, c0 = Math.cos(a); if (c0 < -0.2) continue;
        ctx.beginPath(); ctx.ellipse(mx + r * Math.sin(a), my + r * lat, r * rx * Math.max(0.15, c0), r * ry, 0, 0, TAU); ctx.fill();
      }
      // night side (away from the sun)
      const g = ctx.createLinearGradient(mx - r * 0.2, 0, mx + r * 0.5, 0); g.addColorStop(0, 'rgba(10,14,60,0)'); g.addColorStop(1, 'rgba(10,14,60,0.72)');
      ctx.fillStyle = g; ctx.fillRect(mx - r, my - r, 2 * r, 2 * r);
      ctx.restore();
      ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      // "we are here": a tiny house riding the spin
      const a = 0.9 + ph, c0 = Math.cos(a);
      if (c0 > 0) { const hx = mx + r * 0.95 * Math.sin(a), hy = my - r * 0.18; ctx.save(); ctx.globalAlpha = Math.min(1, c0 * 3); star5(ctx, hx, hy, 12, '#FFD166', 0); ctx.restore(); }
      const spin = wordsIn('kara2', /^spinning/i)[0];
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0; if (spin && t < a2 + 1) { ctx.save(); ctx.globalAlpha = 1 - prog(t, a2, a2 + 1); label(ctx, u, U(spin.t0) + 0.5, mx, my + r + (M.FORMAT.portrait ? 95 : 85), 'THE EARTH SPINS!', M.FORMAT.portrait ? 64 : 56, C.gold, 'Day on one side, night on the other'); ctx.restore(); }
      const morn = wordsIn('animal2', /^morning/i)[0];
      if (morn) { const q = bump(t, morn.t0 + 1.2, 2.2); if (q > 0.02) { ctx.save(); ctx.globalAlpha = q; otext(ctx, 'good morning!', mx - r * 1.45, my + r * 0.95, 38, '#FFF2A8'); otext(ctx, 'goodnight!', mx + r * 1.5, my + r * 0.95, 38, '#BFD4FF'); ctx.restore(); } }
    },
  },
  // ---------------------------------------------------------------- Little Owl and the North Star
  owl: {
    animal: 'owl', tag: 'LITTLE OWL', color: '#FFB86B', title: [['Little', 'Owl,'], ['Why', 'Are', 'You', 'Awake?']],
    pos16: [1380, 760], pos9: [790, 1540], s16: 1.15, s9: 0.95, bye: 'Goodnight, Owl!',
    animate(st, t, u, sc, env) { st.wave = env > 0.1 ? 0.6 : 0.1; st.hop = 0.5 * hopOn(allWords(/^hoo/i), t); },
    lookAt(t, u) { return t > T.all.t0 - 0.5 ? (M.FORMAT.portrait ? [760, 640] : [1080, 150]) : (M.FORMAT.portrait ? [790, 1300] : [1380, 560]); },
    sky(ctx, t, u, pan) {
      const n = nightK(t), [px, py0] = M.FORMAT.portrait ? [760, 640] : [1080, 150], py = skyY(py0, pan), s = M.FORMAT.portrait ? 0.9 : 1;
      const north = wordsIn('animal2', /^north/i)[0], north2 = wordsIn('all', /^north/i)[0];
      const hi = north ? springU(u, U(north.t0), SPRING.bouncy) : 0;
      bigStar(ctx, px, py, 14 + 10 * hi, Math.max(0.35 * n, hi), t);
      if (north) label(ctx, u, U(north.t0) + 0.3, px + (M.FORMAT.portrait ? -60 : 260), py + (M.FORMAT.portrait ? -90 : 15), 'NORTH STAR', 56, C.gold, 'its star name: Polaris');
      const D = [[0, 0], [-60, 40], [-110, 95], [-150, 150], [-230, 150], [-245, 215], [-165, 220]].map(([x, y]) => [px + x * s, py + y * s]);
      const dk = north2 ? E.inOutCubic(prog(u, U(north2.t0) - 1.5, U(north2.t0) + 2)) : 0;
      if (dk > 0) { starLines(ctx, D, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], dk, 0.9); D.slice(1).forEach(([x, y], i) => bigStar(ctx, x, y, 8, clamp(dk * 7 - i), t)); label(ctx, u, U(north2.t0) + 2.2, px - 140 * s, py + 300 * s, 'Little Dipper', 40, C.white); }
    },
  },
  // ---------------------------------------------------------------- Bunny wants to hop to the Moon
  bunny: {
    animal: 'bunny', tag: 'LITTLE BUNNY', color: '#FF9FB8', title: [['Bunny', 'Hops'], ['to', 'the', 'Moon!']],
    pos16: [1360, 850], pos9: [800, 1580], s16: 1.35, s9: 1.1, bye: 'Hop, hop, sleep tight!',
    animate(st, t, u, sc, env) { const hops = allWords(/^hop/i); st.hop = hopOn(hops, t, 0.4); if (sc === 'animal' || sc === 'all' || (t > T.all.t1 && t < T.end)) st.hop = Math.max(st.hop, 0.35 * Math.abs(Math.sin(Math.PI * u))); st.wave = 0.3; },
    lookAt(t, u) { return t > T.all.t0 - 0.5 ? (M.FORMAT.portrait ? [700, 560] : [1150, 240]) : (M.FORMAT.portrait ? [800, 1350] : [1360, 600]); },
    sky(ctx, t, u, pan) {
      const n = nightK(t), [mx, my0] = M.FORMAT.portrait ? [700, 560] : [1150, 240], my = skyY(my0, pan);
      const ball = allWords(/^balloon/i)[0], wob = ball ? bump(t, ball.t0 + 0.3, 0.6) : 0;
      const r = (M.FORMAT.portrait ? 120 : 105) * (1 + 0.12 * wob * Math.sin(t * 14));
      ctx.save(); ctx.globalAlpha = 0.45 + 0.55 * n;
      const g = ctx.createRadialGradient(mx, my, r * 0.5, mx, my, r * 2.6); g.addColorStop(0, `rgba(255,240,190,${0.15 + 0.4 * n})`); g.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = g; ctx.fillRect(mx - r * 3, my - r * 3, r * 6, r * 6); ctx.restore();
      moon(ctx, mx, my, r, 0.5, { alpha: 0.45 + 0.55 * n, open: (sectionAt(t) === 'all' ? P.envelope(t) * 0.6 : 0), happy: n < 0.5 ? 1 : 0, look: -0.6 });
      const far = wordsIn('kara2', /^far/i)[0];
      if (far) {   // how far: a dotted arc from the bunny to the Moon
        const k = clamp(prog(t, far.t0 - 0.3, far.t0 + 1.2)) * (1 - prog(t, T.kara2.t1 + 1.5, T.kara2.t1 + 2.3));
        if (k > 0) { const [bx, by] = M.FORMAT.portrait ? [800, 1330] : [1360, 560];
          ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 6; ctx.setLineDash([4, 16]); ctx.lineCap = 'round';
          ctx.beginPath(); const steps = 40; for (let i = 0; i <= steps * k; i++) { const q = i / steps; const x = lerp(bx, mx, q), y = lerp(by, my + r, q) - Math.sin(Math.PI * q) * 160; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
          label(ctx, u, U(far.t0) + 0.8, M.FORMAT.portrait ? 540 : 760, M.FORMAT.portrait ? 1000 : 330, 'SO FAR AWAY!', 60, C.gold, 'The Moon is about 384,000 km from us');
        }
      }
    },
  },
  // ---------------------------------------------------------------- Firefly, are you a star?
  firefly: {
    animal: 'firefly', tag: 'FIREFLY', color: '#FFF07A', title: [['Firefly,'], ['Are', 'You', 'a', 'Star?']],
    pos16: [1420, 800], pos9: [790, 1420], s16: 1.35, s9: 1.05, bye: 'Goodnight, little light!',
    animate(st, t, u, sc, env) { st.glow = 0.55 + 0.45 * Math.abs(Math.sin(Math.PI * u)); },
    lookAt(t, u) { const sunW = wordsIn('animal2', /^suns?/i)[0]; if (sunW && t > sunW.t0 - 0.3 && t < T.animal2.t1 + 1) return M.FORMAT.portrait ? [540, 700] : [820, 340]; return M.FORMAT.portrait ? [790, 1250] : [1420, 640]; },
    sky(ctx, t, u, pan) {
      const n = nightK(t);
      for (let i = 0; i < 16; i++) {   // little fireflies everywhere as it gets dark
        const a = (0.2 + 0.8 * n) * Math.max(0, Math.sin(t * (1.3 + hash01(i, 5)) + i * 2));
        const x = hash01(i, 6) * W + 60 * Math.sin(t * 0.4 + i), y = skyY((M.FORMAT.portrait ? 1000 : 520) + hash01(i, 7) * (M.FORMAT.portrait ? 700 : 420) + 40 * Math.cos(t * 0.5 + i), pan * 0.4);
        if (a > 0.02) { ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(x, y, 1, x, y, 26); g.addColorStop(0, 'rgba(255,245,140,1)'); g.addColorStop(1, 'rgba(255,245,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 26, y - 26, 52, 52); ctx.restore(); }
      }
      const sunW = wordsIn('animal2', /^suns?/i)[0];
      if (sunW) {   // a star zooms in: it is a giant sun!
        const [sx, sy0] = M.FORMAT.portrait ? [540, 700] : [820, 340], sy = skyY(sy0, pan);
        const k = E.inOutCubic(prog(t, sunW.t0 - 0.4, sunW.t0 + 0.6)) * (1 - E.inOutCubic(prog(t, T.animal2.t1 + 0.8, T.animal2.t1 + 1.8)));
        bigStar(ctx, sx, sy, 10, n * (1 - k), t);
        if (k > 0.01) { sun(ctx, sx, sy, 14 + 120 * k, { t, happy: 1 }); label(ctx, u, U(sunW.t0) + 0.6, sx, sy + 195, 'STARS ARE SUNS!', 60, C.gold, 'They look tiny because they are very, very far away'); }
      }
    },
  },
  // ---------------------------------------------------------------- Little Bear and the Big Dipper
  bear: {
    animal: 'bear', tag: 'LITTLE BEAR', color: '#E8B27A', title: [['Little', 'Bear,'], ['Look', 'Up', 'There!']],
    pos16: [1400, 830], pos9: [810, 1570], s16: 1.1, s9: 0.92, bye: 'Goodnight, Great Bear!',
    animate(st, t, u, sc, env) { const hi = wordsIn('animal2', /^(hello|hi)/i); st.wave = Math.max(hopOn(hi, t, 0.7), sc === 'animal' ? 0.15 : 0); },
    lookAt(t, u) { return t > T.animal1.t0 ? (M.FORMAT.portrait ? [400, 760] : [900, 400]) : (M.FORMAT.portrait ? [810, 1300] : [1400, 600]); },
    sky(ctx, t, u, pan) {
      const P0 = M.FORMAT.portrait ? [150, 780] : [700, 440], s = M.FORMAT.portrait ? 0.95 : 1.05;
      const base = [[0, 0], [90, -30], [170, -35], [240, -20], [255, 55], [345, 70], [330, -15]];
      const D = base.map(([x, y]) => [P0[0] + x * s, skyY(P0[1] + y * s, pan)]);
      const seven = wordsIn('animal1', /^seven/i)[0], dip = wordsIn('kara2', /^dipper/i)[0], gb = wordsIn('kara2', /^bear/i)[0], pt = wordsIn('all', /^point/i)[0];
      const n = nightK(t);
      D.forEach(([x, y], i) => { const a = seven ? springU(u, U(seven.t0) + i * 0.35, SPRING.bouncy) : 0; bigStar(ctx, x, y, 11, Math.max(0.3 * n, Math.min(1, a)), t); });
      if (dip) { starLines(ctx, D, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], E.inOutCubic(prog(u, U(dip.t0) - 0.5, U(dip.t0) + 2.5)), 0.95); label(ctx, u, U(dip.t0) + 0.5, D[3][0], D[4][1] + 120, 'BIG DIPPER', 58, C.gold); }
      if (gb) {   // the Great Bear around it, faint
        const k = E.inOutCubic(prog(u, U(gb.t0), U(gb.t0) + 3)) * 0.5;
        const ext = [[-110, 120], [60, 170], [200, 150], [420, 160], [470, 60], [440, -90]].map(([x, y]) => [P0[0] + x * s, skyY(P0[1] + y * s, pan)]);
        const all = D.concat(ext);
        starLines(ctx, all, [[3, 4], [4, 7 + 1], [7 + 1, 7], [4, 9], [9, 10], [5, 10], [5, 11], [11, 12], [6, 12]], k * 2, k, 4);
        if (k > 0.1) label(ctx, u, U(gb.t0) + 1.5, D[0][0] + 20, D[0][1] + 95, 'Great Bear', 44, C.white, 'Ursa Major');
      }
      // pointer stars -> North Star
      const pol = [D[6][0] + (D[6][0] - D[5][0]) * 1.8, D[6][1] + (D[6][1] - D[5][1]) * 1.8];
      if (pt) { const k = E.inOutCubic(prog(u, U(pt.t0) - 0.3, U(pt.t0) + 2));
        ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.setLineDash([10, 14]); ctx.beginPath(); ctx.moveTo(D[5][0], D[5][1]); ctx.lineTo(lerp(D[5][0], pol[0], k), lerp(D[5][1], pol[1], k)); ctx.stroke(); ctx.restore();
        bigStar(ctx, pol[0], pol[1], 16, k, t); if (k > 0.9) label(ctx, u, U(pt.t0) + 2, pol[0], pol[1] + 70, 'North Star', 44, C.gold); }
    },
  },
  // ---------------------------------------------------------------- Froggy counts the stars
  frog: {
    animal: 'frog', tag: 'FROGGY', color: '#9BEA7A', title: [['Froggy'], ['Counts', 'the', 'Stars!']],
    pos16: [1380, 905], pos9: [800, 1640], s16: 1.05, s9: 0.85, bye: 'Ribbit, goodnight!',
    ground: '#7CC97A', ground2: '#5DB06A',
    groundExtra(ctx, t, n) {   // the pond with the stars reflected in it
      const [px, py, rx, ry] = M.FORMAT.portrait ? [700, 1700, 420, 120] : [1350, 930, 470, 110];
      ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fillStyle = mixh('#5AB8E0', '#1A2466', n); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.clip();
      for (let i = 0; i < 18; i++) { ctx.globalAlpha = n * (0.4 + 0.5 * Math.sin(t * 2 + i)); star5(ctx, px - rx + hash01(i, 41) * rx * 2, py - ry + hash01(i, 42) * ry * 2, 4 + 3 * hash01(i, 43), '#FFF4C7', t * 0.3 + i); }
      ctx.restore();
    },
    animate(st, t, u, sc, env) { st.pouch = hopOn(allWords(/^ribbit/i), t, 0.6); st.hop = 0.6 * hopOn(allWords(/^count/i), t, 0.5); },
    lookAt(t, u) { return t > T.kara2.t0 - 0.5 ? (M.FORMAT.portrait ? [540, 650] : [1000, 300]) : (M.FORMAT.portrait ? [800, 1450] : [1380, 760]); },
    sky(ctx, t, u, pan) {
      const n = nightK(t), nums = allWords(/^(one|two|three|four|five)/i);
      const SP = (M.FORMAT.portrait ? [[180, 560], [400, 460], [620, 560], [820, 470], [960, 620]] : [[700, 230], [900, 150], [1100, 260], [1300, 170], [1500, 280]]).map(([x, y]) => [x, skyY(y, pan)]);
      SP.forEach(([x, y], i) => bigStar(ctx, x, y, 10, Math.max(0.3 * n, 0), t));
      nums.forEach((w, j) => { const i = j % 5, [x, y] = SP[i], k = springU(u, U(w.t0), SPRING.bouncy) * (1 - prog(t, w.t0 + 2.2, w.t0 + 2.8));
        if (k > 0.01) { bigStar(ctx, x, y, 16, 1, t); ctx.save(); ctx.translate(x + 40, y - 40); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); text(ctx, String(i + 1), 0, 13, font(40, 700, DISPLAY), C.ink, 'center'); ctx.restore(); } });
      const sh = allWords(/^shooting/i)[0];
      if (sh) { const p = prog(t, sh.t0, sh.t0 + 1.6); if (p > 0 && p < 1) { const [x0, y0, x1, y1] = M.FORMAT.portrait ? [950, 420, 200, 780] : [1750, 90, 950, 380];
          const e = E.outCubic(p), x = lerp(x0, x1, e), y = skyY(lerp(y0, y1, e), pan), tx = lerp(x0, x1, Math.max(0, e - 0.3)), ty = skyY(lerp(y0, y1, Math.max(0, e - 0.3)), pan);
          const g = ctx.createLinearGradient(tx, ty, x, y); g.addColorStop(0, 'rgba(255,244,199,0)'); g.addColorStop(1, 'rgba(255,244,199,1)'); ctx.strokeStyle = g; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke(); star5(ctx, x, y, 22, '#FFF6D5', t * 5); } }
      const dust = allWords(/^dust/i)[0];
      if (dust) label(ctx, u, U(dust.t0), M.FORMAT.portrait ? 540 : 1000, M.FORMAT.portrait ? 960 : 470, 'SHOOTING STAR', 56, C.gold, 'a tiny bit of space dust glowing in the sky');
    },
  },
  // ---------------------------------------------------------------- Little Mouse and the Milky Way
  mouse: {
    animal: 'mouse', tag: 'LITTLE MOUSE', color: '#FFB3D1', title: [['Little', 'Mouse'], ['and', 'the', 'Milky', 'Way']],
    pos16: [1400, 870], pos9: [800, 1600], s16: 1.3, s9: 1.05, bye: 'Squeak, squeak, goodnight!',
    animate(st, t, u, sc, env) { st.hop = Math.max(hopOn(allWords(/^squeak/i), t, 0.4), 0.8 * hopOn(allWords(/^hooray/i), t, 0.5)); st.wave = sc === 'animal' || sc === 'all' ? 0.55 : 0.1; },
    lookAt(t, u) { return t > T.kara1.t0 + 1 ? (M.FORMAT.portrait ? [560, 820] : [1000, 330]) : (M.FORMAT.portrait ? [800, 1350] : [1400, 600]); },
    sky(ctx, t, u, pan) {
      if (!T.kara1) return;
      const P = M.FORMAT.portrait, n = nightK(t), dy = pan * H * 0.12;
      const mw = wordsIn('kara2', /^milky/i)[0], home = wordsIn('kara2', /^home/i)[0];
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0, fadeL = 1 - prog(t, a2, a2 + 1);
      const a = Math.max(0.45 * prog(t, T.kara1.t0 - 2, T.kara1.t0 + 3), n), boost = mw ? 0.35 * bump(t, mw.t0 + 2, 3) : 0;
      if (a > 0.01) {
        const img = MW_CANVAS();
        ctx.save(); ctx.globalAlpha = Math.min(1, a + boost); ctx.drawImage(img, 0, dy);
        if (n > 0.3) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, (n - 0.3) * 0.22 + boost); ctx.drawImage(img, 0, dy); }
        ctx.restore();
        for (let i = 0; i < 30; i++) {   // brighter twinkling stars along the river
          const x = hash01(i, 83) * W, y = mwLine(x) + (hash01(i, 84) - 0.5) * (P ? 150 : 120) + dy;
          ctx.save(); ctx.globalAlpha = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9))); star5(ctx, x, y, 4 + 5 * hash01(i, 85), '#FFF6D5', i + t * 0.2); ctx.restore();
        }
      }
      // the mouse's guess: a glass of milk spilled across the sky (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [700, 1060] : [1650, 410], r = (P ? 125 : 115) * q;
          ctx.save(); ctx.globalAlpha = Math.min(1, q);
          for (const [px, py, rr] of (P ? [[770, 1310, 13], [745, 1235, 20]] : [[1520, 575, 12], [1560, 530, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, px, q), lerp(by, py, q), rr * q, 0, TAU), '#FFFFFF', 4);
          for (let k = 0; k < 8; k++) { const ang = k * TAU / 8; aShape(ctx, () => ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, r * 0.42, 0, TAU), '#3B3F9A', 5); }
          ctx.beginPath(); ctx.ellipse(bx, by, r * 0.95, r * 0.72, 0, 0, TAU); ctx.fillStyle = '#3B3F9A'; ctx.fill();
          for (let k = 0; k < 7; k++) star5(ctx, bx + (hash01(k, 91) - 0.5) * r * 1.6, by + (hash01(k, 92) - 0.5) * r * 1.1, r * 0.035, '#FFF4C7', k);
          // tipped glass pouring a milky trail of little stars
          ctx.save(); ctx.translate(bx - r * 0.55, by + r * 0.3); ctx.rotate(1.1 + 0.08 * Math.sin(t * 3)); const gs = r / 80;
          aShape(ctx, () => { ctx.moveTo(-24 * gs, -40 * gs); ctx.lineTo(24 * gs, -40 * gs); ctx.lineTo(18 * gs, 40 * gs); ctx.lineTo(-18 * gs, 40 * gs); ctx.closePath(); }, '#9FC8F0', 4);
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-21 * gs, -10 * gs); ctx.lineTo(21 * gs, -24 * gs); ctx.lineTo(16 * gs, 36 * gs); ctx.lineTo(-16 * gs, 36 * gs); ctx.closePath(); ctx.fill(); ctx.restore();
          ctx.fillStyle = '#F4F1FF'; ctx.strokeStyle = 'rgba(46,51,96,0.6)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(bx - r * 0.3, by + r * 0.05); ctx.bezierCurveTo(bx - r * 0.05, by - r * 0.45, bx + r * 0.45, by - r * 0.1, bx + r * 1.0, by - r * 0.5); ctx.lineTo(bx + r * 1.0, by - r * 0.22); ctx.bezierCurveTo(bx + r * 0.45, by + r * 0.15, bx + r * 0.05, by - r * 0.1, bx - r * 0.15, by + r * 0.28); ctx.closePath(); ctx.fill();
          for (let k = 0; k < 5; k++) star5(ctx, bx - r * 0.05 + k * r * 0.24, by - r * (0.12 + 0.07 * k), r * 0.07, '#FFD166', t * 2 + k);
          ctx.restore();
        }
      }
      // naming it: label + the "you are here" star
      if (mw && t < a2 + 1) { ctx.save(); ctx.globalAlpha = fadeL; label(ctx, u, U(mw.t0) + 0.4, P ? 540 : 960, P ? 1030 : 540, 'MILKY WAY', P ? 70 : 62, '#FFB3D1', 'our home: billions of stars'); ctx.restore(); }
      if (home) {
        const hx = P ? 850 : 1300, hy = mwLine(hx) + dy, k = springU(u, U(home.t0) + 0.2, SPRING.bouncy);
        if (k > 0.01) {
          const blink = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
          ctx.save(); ctx.globalAlpha = Math.min(1, k) * Math.max(fadeL, 0.0);
          const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, 60); g.addColorStop(0, `rgba(255,214,102,${0.8 * blink})`); g.addColorStop(1, 'rgba(255,214,102,0)'); ctx.fillStyle = g; ctx.fillRect(hx - 60, hy - 60, 120, 120);
          star5(ctx, hx, hy, 18 * k * (0.9 + 0.2 * blink), '#FFD166', 0);
          ctx.beginPath(); ctx.moveTo(hx, hy + 26); ctx.lineTo(hx, hy + 52); ctx.lineWidth = 4; ctx.strokeStyle = '#FFD166'; ctx.stroke();
          otext(ctx, 'you are here', hx, hy + 92, P ? 40 : 36, '#FFFFFF');
          ctx.restore();
        }
      }
    },
  },
  // ---------------------------------------------------------------- Little Duck and Saturn's Rings
  duck: {
    animal: 'duck', tag: 'LITTLE DUCK', color: '#FFE066', title: [['Little', 'Duck'], ["and", "Saturn's", 'Rings']],
    pos16: [1390, 935], pos9: [770, 1725], s16: 1.2, s9: 1.0, bye: 'Quack, quack, goodnight!', noFlowers: false,
    init() {   // the duck swims a circle on the first "round" of the duck's verse and of each chorus
      const secs = ['animal2', 'all', 'all2'];
      DUCK_LOOPS = secs.map((sec) => { const L = LINES.filter((l) => l.section === sec); for (const l of L) for (const w of l.words) if (/^round/i.test(w.w)) return w.t0; return null; }).filter((x) => x != null);
    },
    groundExtra(ctx, t, n) {   // the pond, stars reflected at night, and the ring-shaped ripple the duck leaves
      const [px, py, rx, ry] = M.FORMAT.portrait ? [700, 1690, 470, 130] : [1330, 905, 520, 120];
      ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fillStyle = mixh('#5CC2EA', '#1A2466', n); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.clip();
      ctx.fillStyle = `rgba(255,255,255,${0.25 * (1 - n)})`; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(px - rx * 0.6 + i * rx * 0.3, py - ry * 0.45 + (i % 2) * ry * 0.5, 40, 6, 0, 0, TAU); ctx.fill(); }
      for (let i = 0; i < 18; i++) { ctx.globalAlpha = n * (0.4 + 0.5 * Math.sin(t * 2 + i)); star5(ctx, px - rx + hash01(i, 41) * rx * 2, py - ry + hash01(i, 42) * ry * 2, 4 + 3 * hash01(i, 43), '#FFF4C7', t * 0.3 + i); }
      ctx.globalAlpha = 1;
      const [ax, ay] = APOS, [Rx, Ry] = DUCK_R();
      for (const t0 of DUCK_LOOPS) {
        if (t < t0) continue;
        const p = clamp((t - t0) / DUCK_D), fade = 1 - prog(t, t0 + DUCK_D, t0 + DUCK_D + 2.6); if (fade <= 0) continue;
        const grow = 1 + 0.35 * prog(t, t0 + DUCK_D, t0 + DUCK_D + 2.6), a = E.inOutSine(p) * TAU;
        ctx.save(); ctx.globalAlpha = fade; ctx.strokeStyle = mixh('#FFFFFF', '#FFE9A8', n); ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(ax, ay - Ry + 8, Rx * grow, Ry * grow, 0, Math.PI / 2, Math.PI / 2 + a); ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    },
    animate(st, t, u, sc, env) {
      st.wave = sc === 'animal' || sc === 'all' ? 0.5 : 0.08;
      st.hop = 0.6 * hopOn(allWords(/^(quack|woo)/i), t, 0.35);
      const [Rx, Ry] = DUCK_R();
      for (const t0 of DUCK_LOOPS) { const p = (t - t0) / DUCK_D; if (p > 0 && p < 1) { const a = E.inOutSine(p) * TAU; st.dx = -Rx * Math.sin(a); st.dy = -Ry * (1 - Math.cos(a)); st.flip = Math.cos(a) < 0; st.hop = 0; } }
    },
    lookAt(t, u) { return t > T.kara1.t0 + 1 ? SAT_POS() : (M.FORMAT.portrait ? [800, 1350] : [1390, 640]); },
    sky(ctx, t, u, pan) {
      if (!T.kara1) return;
      const P = M.FORMAT.portrait, r0 = P ? 104 : 104; let [sx, sy0] = SAT_POS();
      const pw = wordsIn('kara1', /^planet/i)[0], t0 = pw ? pw.t0 - 0.6 : T.kara1.t0 + 2;
      const k = springU(u, U(t0), SPRING.gentle); if (k <= 0.01) return;
      const n = nightK(t), pe = E.inOutSine(prog(t, PAN0, PAN0 + 4)), sy = lerp(skyY(sy0 + (1 - Math.min(1, k)) * 260, pan), P ? 330 : 250, pe);
      sx = lerp(sx, P ? 540 : 470, pe);
      const sw = wordsIn('kara2', /^saturn/i)[0], ice = wordsIn('kara2', /^ice/i)[0];
      const zoom = ice ? bump(t, ice.t0 + 1.6, 2.6) : 0;
      let glint = null; for (const g0 of DUCK_LOOPS) { const p = (t - g0) / DUCK_D; if (p > 0 && p < 1) glint = Math.PI / 2 + E.inOutSine(p) * TAU; }
      const sg = (sectionAt(t) === 'all' ? P_ENV(t) : 0);
      ctx.save(); ctx.globalAlpha *= Math.min(1, k);
      saturn(ctx, sx, sy, r0 * (0.9 + 0.1 * Math.min(1, k)), t, { zoom, glint, night: n, open: sg * 0.6, look: -0.4 });
      ctx.restore();
      const a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0, fadeL = 1 - prog(t, a2, a2 + 1);
      if (sw && t < a2 + 1) { ctx.save(); ctx.globalAlpha = fadeL; label(ctx, u, U(sw.t0) + 0.4, sx, sy + r0 + (P ? 110 : 96), 'SATURN', P ? 70 : 62, '#FFE066', 'rings made of ice and rock'); ctx.restore(); }
      // the duck's guess: Saturn twirling a hula hoop (thought bubble)
      if (T.animal1) {
        const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
        if (q > 0.01) {
          const [bx, by] = P ? [700, 1120] : [1660, 430], r = (P ? 125 : 115) * q;
          ctx.save(); ctx.globalAlpha = Math.min(1, q);
          for (const [qx, qy, rr] of (P ? [[740, 1440, 13], [725, 1360, 20]] : [[1440, 610, 12], [1510, 545, 18]])) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), rr * q, 0, TAU), '#FFFFFF', 4);
          for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; aShape(ctx, () => ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, r * 0.42, 0, TAU), '#3B3F9A', 5); }
          ctx.beginPath(); ctx.ellipse(bx, by, r * 0.95, r * 0.72, 0, 0, TAU); ctx.fillStyle = '#3B3F9A'; ctx.fill();
          for (let j = 0; j < 7; j++) star5(ctx, bx + (hash01(j, 91) - 0.5) * r * 1.7, by + (hash01(j, 92) - 0.5) * r * 1.2, r * 0.035, '#FFF4C7', j);
          // little planet with a pink hula hoop bobbing up and down
          const pr = r * 0.4, hy = Math.sin(t * 7) * pr * 0.55, tilt = 0.25 * Math.sin(t * 7 + 1);
          const hoop = (a0, a1) => { ctx.save(); ctx.translate(bx, by + hy); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.6, pr * 0.42, 0, a0, a1); ctx.lineWidth = pr * 0.2; ctx.strokeStyle = '#FF7FB5'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); };
          hoop(Math.PI, TAU);
          ctx.save(); ctx.translate(bx, by); ctx.rotate(0.15 * Math.sin(t * 7)); ball(ctx, pr, '#FFEAB0', '#D9B060'); cuteFace(ctx, pr, { happy: 1 }); ctx.restore();
          hoop(0, Math.PI);
          ctx.restore();
        }
      }
    },
  },
};
const LAMB_POND = () => (M.FORMAT.portrait ? [560, 1556, 185, 38] : [1690, 948, 205, 48]);
const LAMB_CLOUD = () => (M.FORMAT.portrait ? [560, 1040] : [1690, 400]);
function LAMB_RAIN(t) {   // rain from Kara's "rain" until the last chorus begins
  if (!T.kara2 || KEY !== 'lamb') return 0;
  const rw = wordsIn('kara2', /^(rain|down)/i)[0], tR = rw ? rw.t0 : T.kara2.t1 - 1, a2 = (LINES.find((L) => L.section === 'all2') || T.outro).t0;
  return prog(t, tR - 0.2, tR + 0.8) * (1 - prog(t, a2, a2 + 2.5)) * (1 - 0.4 * prog(t, T.kara2.t1 + 1, T.kara2.t1 + 3));
}
let DUCK_LOOPS = []; const DUCK_D = 3.2;
const DUCK_R = () => (M.FORMAT.portrait ? [150, 34] : [175, 38]);
const SAT_POS = () => (M.FORMAT.portrait ? [560, 760] : [990, 390]);
const P_ENV = (t) => P.envelope(t);
const SAT_BITS = Array.from({ length: 220 }, (_, i) => [hash01(i, 301), hash01(i, 302), hash01(i, 303), hash01(i, 304)]);
function saturn(ctx, x, y, r, t, st = {}) {   // Saturn with a face; its rings are a band of icy and rocky bits that orbit
  const tilt = -0.28, k = 0.27, zoom = st.zoom || 0, n = st.night || 0;
  ctx.save(); ctx.translate(x, y);
  haloGlow(ctx, r * 1.3, '255,230,170', 0.18 + 0.3 * n);
  ctx.rotate(tilt);
  const bandA = 1 - 0.65 * zoom;
  const bands = [[1.38, 1.66, '#F0DCA8'], [1.78, 2.12, '#DCC08A']];
  const halfBand = (front) => {
    ctx.save(); ctx.scale(1, k);
    for (const [r0, r1, col] of bands) { ctx.beginPath(); ctx.arc(0, 0, r * (r0 + r1) / 2, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.lineWidth = r * (r1 - r0); ctx.strokeStyle = col; ctx.globalAlpha = bandA; ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (front) { ctx.beginPath(); ctx.arc(0, 0, r * 2.13, 0, Math.PI); ctx.lineWidth = Math.max(2, r * 0.04) / k * 0.5; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.restore();
  };
  const bits = (front) => {
    for (const [h1, h2, h3, h4] of SAT_BITS) {
      let R = 1.38 + 0.74 * h1; if (R > 1.66 && R < 1.78) R += 0.12;
      const th = h2 * TAU + t * 0.45 * Math.pow(1.6 / R, 1.5), sn = Math.sin(th);
      if ((sn >= 0) !== front) continue;
      const px = R * r * Math.cos(th), py = R * r * k * sn, rock = h3 < 0.3;
      const sz = r * (0.016 + 0.022 * h4) * (1 + 2.6 * zoom);
      ctx.globalAlpha = (0.55 + 0.45 * Math.sin(t * 3 + h4 * 20) * (rock ? 0 : 1)) * (0.6 + 0.4 * zoom);
      ctx.fillStyle = rock ? (h4 > 0.5 ? '#A88E72' : '#8C7966') : (h4 > 0.5 ? '#FFFFFF' : '#CFEAFF');
      if (rock) { ctx.beginPath(); ctx.ellipse(px, py, sz * 1.1, sz * 0.8, h4 * 3, 0, TAU); ctx.fill(); } else star5(ctx, px, py, sz * 1.3, ctx.fillStyle, h4 * 6 + t);
    }
    ctx.globalAlpha = 1;
  };
  const glint = (front) => { if (st.glint == null) return; const th = st.glint, sn = Math.sin(th); if ((sn >= 0) !== front) return; const px = 1.75 * r * Math.cos(th), py = 1.75 * r * k * sn;
    const g = ctx.createRadialGradient(px, py, 1, px, py, r * 0.45); g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(px - r * 0.5, py - r * 0.5, r, r); star5(ctx, px, py, r * 0.14, '#FFFFFF', t * 4); };
  halfBand(false); bits(false); glint(false);
  ctx.save(); ctx.rotate(-tilt);   // the ball and face stay upright
  ball(ctx, r, '#FFEDB8', '#D9AE5C');
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.clip(); ctx.rotate(tilt);
  for (const [by, h, col] of [[-0.62, 0.13, 'rgba(205,150,70,0.4)'], [-0.3, 0.08, 'rgba(255,255,255,0.35)'], [0.5, 0.12, 'rgba(205,150,70,0.38)'], [0.78, 0.1, 'rgba(190,130,60,0.35)']]) { ctx.fillStyle = col; ctx.fillRect(-r * 1.2, by * r - h * r / 2, r * 2.4, h * r); }
  ctx.restore();
  cuteFace(ctx, r, { open: st.open || 0, look: st.look || 0, blink: ((t + 1.1) % 4.1) < 0.14 ? 1 : 0 }, '#FF8A6F');
  ctx.restore();
  halfBand(true); bits(true); glint(true);
  ctx.restore();
}
let _mw = null;
function mwLine(x) { return M.FORMAT.portrait ? 1170 - 0.62 * x + 50 * Math.sin(x * 0.006) : 640 - 0.29 * x + 45 * Math.sin(x * 0.0032); }
function MW_CANVAS() {   // the Milky Way: soft blurred glow + a dense river of tiny stars, built once
  if (_mw) return _mw;
  const wid = M.FORMAT.portrait ? 170 : 150;
  const blob = document.createElement('canvas'); blob.width = W; blob.height = H; const b = blob.getContext('2d');
  for (let i = 0; i < 300; i++) {
    const x = -100 + hash01(i, 71) * (W + 200), y = mwLine(x) + (hash01(i, 72) + hash01(i, 73) - 1) * wid * 0.75, r = wid * (0.5 + 0.4 * hash01(i, 74));
    const col = ['205,195,255', '255,205,235', '175,220,255', '255,242,215'][i % 4];
    const g = b.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},0.14)`); g.addColorStop(1, `rgba(${col},0)`);
    b.fillStyle = g; b.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  b.globalCompositeOperation = 'destination-out';   // a soft dark dust lane down the middle
  b.beginPath(); for (let x = -50; x <= W + 50; x += 10) { const y = mwLine(x) + 16 * Math.sin(x * 0.008); x < -40 ? b.moveTo(x, y) : b.lineTo(x, y); } b.lineWidth = wid * 0.22; b.strokeStyle = 'rgba(0,0,0,0.22)'; b.lineCap = 'round'; b.stroke();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d');
  x2.filter = 'blur(22px)'; x2.drawImage(blob, 0, 0); x2.filter = 'none';
  x2.fillStyle = '#FFFFFF';
  for (let i = 0; i < 2400; i++) {
    const x = hash01(i, 77) * W, y = mwLine(x) + (hash01(i, 78) + hash01(i, 79) + hash01(i, 80) - 1.5) * wid * 1.1, r = 0.7 + 1.8 * hash01(i, 81) ** 3;
    x2.globalAlpha = 0.35 + 0.65 * hash01(i, 82); x2.beginPath(); x2.arc(x, y, r, 0, TAU); x2.fill();
  }
  x2.globalAlpha = 1; _mw = c; return c;
}
const SNAIL_BED = () => (M.FORMAT.portrait ? [560, 1512, 128, 112, 300] : [1185, 884, 140, 150, 270]);   // x, soil top, half width, depth, full stem height
function SNAIL_PLANT(t) {   // growth state of the seed, driven by the words
  const out = { tS: 1e9, tW: 1e9, tR: 1e9, tSp: 1e9, tFl: 1e9, rootK: 0, stemH: 0, leafK: 0, leaf2K: 0, budK: 0, openK: 0, awake: 0 };
  if (!T.kara2 || KEY !== 'snail') return out;
  const f = (sec, re) => { const w = wordsIn(sec, re)[0]; return w ? w.t0 : 1e9; };
  out.tS = f('kara2', /^sun/i); out.tW = f('kara2', /^water/i); out.tR = f('kara2', /^root/i); out.tSp = f('kara2', /^sprout/i);
  if (out.tR > 1e8) out.tR = T.kara2.t1 - 3; if (out.tSp > 1e8) out.tSp = T.kara2.t1 - 1.5;
  const A2 = T.animal2 || { t0: T.kara2.t1 + 1, t1: T.kara2.t1 + 10 };
  out.tFl = Math.min(f('animal2', /^flower/i), f('animal2', /^appear/i)); if (out.tFl > 1e8) out.tFl = A2.t1 - 1.5;
  const [, , , , SM] = SNAIL_BED();
  out.awake = prog(t, Math.min(out.tS, out.tW) - 0.3, Math.min(out.tS, out.tW) + 0.5);
  out.rootK = E.outCubic(prog(t, out.tR - 0.2, out.tR + 2.4)) * 0.7 + 0.3 * prog(t, A2.t0, A2.t1);
  const sp = prog(t, out.tSp - 0.2, out.tSp + 2.2), gr = prog(t, A2.t0 + 0.5, out.tFl + 0.4);
  out.stemH = SM * (0.26 * E.outBack(sp) + 0.74 * E.inOutSine(gr));
  out.leafK = clamp(E.outBack(prog(t, out.tSp + 0.8, out.tSp + 2.4)));
  out.leaf2K = clamp(E.outBack(prog(t, A2.t0 + 2, A2.t0 + 4.5)));
  out.budK = prog(t, A2.t0 + 3, A2.t0 + 4.5);
  const close = T.outro ? E.inOutSine(prog(t, T.outro.t0 - 1.5, T.end + 1.5)) : 0;
  out.openK = clamp(E.outBack(prog(t, out.tFl - 0.2, out.tFl + 1.4))) * (1 - close);
  out.close = close;
  return out;
}
function snailGarden(ctx, t, n) {   // a cut-away of the soil: the seed sends a root down and a sprout up; the flower opens, then closes for the night
  if (KEY !== 'snail') return;
  const [bx, gy, bw, bh] = SNAIL_BED(), ph = SNAIL_PLANT(t), P = M.FORMAT.portrait, sc = P ? 1.05 : 1;
  const soil = mixh('#A8724A', '#4A3B5E', n * 0.7), soilD = mixh('#8A5A38', '#3B2F50', n * 0.7), soilL = mixh('#C48C5E', '#5A4A70', n * 0.7);
  const sy = gy + bh * 0.42;
  // the cut-away window
  const win = () => { ctx.moveTo(bx - bw, gy); ctx.lineTo(bx + bw, gy); ctx.lineTo(bx + bw, gy + bh - 34); ctx.quadraticCurveTo(bx + bw, gy + bh, bx + bw - 34, gy + bh); ctx.lineTo(bx - bw + 34, gy + bh); ctx.quadraticCurveTo(bx - bw, gy + bh, bx - bw, gy + bh - 34); ctx.closePath(); };
  aShape(ctx, win, soil, 6);
  ctx.save(); ctx.beginPath(); win(); ctx.clip();
  ctx.fillStyle = soilD; ctx.beginPath(); ctx.moveTo(bx - bw, gy + bh * 0.72); for (let x = -bw; x <= bw; x += 20) ctx.lineTo(bx + x, gy + bh * 0.72 + 8 * Math.sin(x * 0.05)); ctx.lineTo(bx + bw, gy + bh); ctx.lineTo(bx - bw, gy + bh); ctx.fill();
  for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 2 ? soilL : soilD; ctx.beginPath(); ctx.ellipse(bx + (hash01(i, 401) - 0.5) * bw * 1.8, gy + 14 + hash01(i, 402) * (bh - 24), 5 + 6 * hash01(i, 403), 4 + 3 * hash01(i, 404), hash01(i, 405) * 3, 0, TAU); ctx.fill(); }
  // grass lip on top
  ctx.fillStyle = mixh('#6DBB68', '#243270', n); ctx.fillRect(bx - bw, gy, bw * 2, 12);
  // warm glow on "sun"
  const sg = bump(t, ph.tS + 0.6, 2.6);
  if (sg > 0.01) { const g = ctx.createRadialGradient(bx, sy, 4, bx, sy, bw); g.addColorStop(0, `rgba(255,220,120,${0.55 * sg})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(bx - bw, gy, bw * 2, bh); }
  // the root grows down, with little side roots
  if (ph.rootK > 0.01) {
    const L = (bh - 0.42 * bh - 14) * ph.rootK;
    const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push([bx + 8 * Math.sin(k * 7), sy + 14 + k * L]); }
    const strokeP = (list, w) => { ctx.beginPath(); list.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w + 6; ctx.strokeStyle = A_INK; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = mixh('#F6E6C4', '#CFC6DA', n * 0.5); ctx.stroke(); };
    strokeP(pts, 7);
    for (const [k0, d] of [[0.35, -1], [0.55, 1], [0.75, -1]]) {
      const kk = clamp((ph.rootK - k0) / 0.3); if (kk <= 0) continue;
      const [x0, y0] = pts[Math.round(k0 * 12)]; strokeP([[x0, y0], [x0 + d * 22 * kk, y0 + 10 * kk], [x0 + d * 40 * kk, y0 + 24 * kk]], 4);
    }
  }
  ctx.restore();
  // the seed
  ctx.save(); ctx.translate(bx, sy); ctx.scale(sc, sc); ctx.rotate(0.05 * Math.sin(t * 2));
  aShape(ctx, () => ctx.ellipse(0, 0, 26, 19, 0, 0, TAU), mixh('#E2A264', '#B08AA0', n * 0.5), 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-9, -8, 7, 4, -0.4, 0, TAU); ctx.fill();
  const sleepy = ph.awake < 0.5 || ph.close > 0.6;
  cuteFace(ctx, 18, { happy: !sleepy && ph.openK > 0.5 ? 1 : 0, blink: sleepy ? 1 : (((t + 0.9) % 3.7) < 0.13 ? 1 : 0) });
  ctx.restore();
  // the stem, leaves and flower above ground
  if (ph.stemH > 1) {
    const top = gy - ph.stemH, sway = (ph.stemH / 270) * (10 * Math.sin(t * 1.6) + 6 * hopOn(allWords(/^(up|grow)/i), t, 0.9) * Math.sin(t * 9));
    const fx = bx + sway, x0 = bx, y0 = sy - 16;
    const stem = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 - 10, lerp(y0, top, 0.45), fx + 10, lerp(y0, top, 0.7), fx, top); };
    ctx.lineCap = 'round'; stem(); ctx.lineWidth = 17; ctx.strokeStyle = A_INK; ctx.stroke(); stem(); ctx.lineWidth = 9; ctx.strokeStyle = mixh('#5DBB55', '#3E7A6E', n * 0.6); ctx.stroke();
    const leafCol = mixh('#7AD36A', '#4A8A78', n * 0.6);
    const leaf = (x, y, ang, k, L) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
      aShape(ctx, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -L * 0.42, L, 0); ctx.quadraticCurveTo(L * 0.5, L * 0.42, 0, 0); }, leafCol, 4);
      ctx.strokeStyle = 'rgba(46,51,96,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(L * 0.8, 0); ctx.stroke(); ctx.restore(); };
    // two baby leaves near the top of the sprout, then two big leaves halfway up
    const ly = lerp(y0, top, 0.5), lx = lerp(x0, fx, 0.5), Lb = (P ? 78 : 70) * sc;
    leaf(lx, ly, -0.35 + 0.08 * Math.sin(t * 1.8), ph.leaf2K, Lb); leaf(lx, ly + 18, Math.PI + 0.35 - 0.08 * Math.sin(t * 1.8 + 1), ph.leaf2K, Lb);
    const bud = ph.budK, op = ph.openK;
    if (bud < 0.5 || ph.leafK < 1) { const k = ph.leafK * (1 - bud); leaf(fx, top + 4, -0.7, k, 34 * sc); leaf(fx, top + 4, Math.PI + 0.7, k, 34 * sc); }
    // the flower: green bud that opens into a sunny flower with a face; closes again at night
    if (bud > 0.01) {
      const R = (P ? 50 : 46) * sc;
      ctx.save(); ctx.translate(fx, top);
      const petalCol = mixh('#FF8FB8', '#C98FC0', n * 0.5), petalL = mixh('#FFC1D8', '#E3BDE0', n * 0.5);
      if (op > 0.02) {
        for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.06 * Math.sin(t * 1.5); const d = R * (0.35 + 0.55 * op);
          aShape(ctx, () => ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d - R * 0.25 * (1 - op), R * 0.42 * (0.5 + 0.5 * op), R * 0.3 * (0.6 + 0.4 * op), a, 0, TAU), k % 2 ? petalCol : petalL, 4); }
        aShape(ctx, () => ctx.arc(0, 0, R * 0.5 * (0.6 + 0.4 * op), 0, TAU), mixh('#FFD84A', '#D9B85C', n * 0.4), 4);
        if (op > 0.5) cuteFace(ctx, R * 0.48, { happy: sectionAt(t) === 'all' ? 1 : 0, blink: ((t + 2.1) % 4.3) < 0.13 ? 1 : 0, open: sectionAt(t) === 'all' ? 0.3 * P_ENV(t) : 0 });
      }
      if (op < 0.98) {   // the closed bud (on top while the flower is closed)
        const k = Math.min(1, bud) * (1 - op);
        ctx.save(); ctx.globalAlpha *= Math.min(1, (1 - op) * 1.6); ctx.scale(k, k);
        aShape(ctx, () => { ctx.moveTo(0, -R * 1.05); ctx.quadraticCurveTo(R * 0.62, -R * 0.4, R * 0.36, R * 0.1); ctx.quadraticCurveTo(0, R * 0.3, -R * 0.36, R * 0.1); ctx.quadraticCurveTo(-R * 0.62, -R * 0.4, 0, -R * 1.05); }, petalCol, 4);
        aShape(ctx, () => { ctx.moveTo(-R * 0.42, -R * 0.1); ctx.quadraticCurveTo(0, R * 0.05, R * 0.42, -R * 0.1); ctx.quadraticCurveTo(R * 0.3, R * 0.3, 0, R * 0.32); ctx.quadraticCurveTo(-R * 0.3, R * 0.3, -R * 0.42, -R * 0.1); }, leafCol, 4);
        if (ph.close > 0.6) { ctx.save(); ctx.translate(0, -R * 0.38); cuteFace(ctx, R * 0.34, { blink: 1 }); ctx.restore(); }
        ctx.restore();
      }
      ctx.restore();
    }
  }
  // water drops falling into the soil on "water"
  const wa = bump(t, ph.tW + 1.2, 3.2);
  if (wa > 0.01) for (let i = 0; i < 8; i++) {
    const ph2 = ((t - ph.tW) * 0.9 + i / 8) % 1, x = bx + (hash01(i, 411) - 0.5) * bw * 1.4, y = lerp(gy - (P ? 330 : 300), sy - 10, ph2);
    ctx.save(); ctx.globalAlpha = wa * Math.min(1, ph2 * 6, (1 - ph2) * 8); ctx.translate(x, y); ctx.scale(1.5, 1.5);
    aShape(ctx, () => { ctx.moveTo(0, -11); ctx.quadraticCurveTo(8, 3, 0, 8); ctx.quadraticCurveTo(-8, 3, 0, -11); }, '#7FC8F8', 2.5); ctx.restore();
  }
}
const KOALA_RULER = () => (M.FORMAT.portrait ? [950, 720, 1160] : [1235, 500, 840]);   // x, top, bottom
const KOALA_SHELF = () => (M.FORMAT.portrait ? [470, 720] : [800, 520]);
const KOALA_LABEL = () => (M.FORMAT.portrait ? [520, 930] : [850, 700]);
let _kt = null;
function KOALA_T() {   // when "grow" and "tidy" are sung in Kara's explanation
  if (_kt) return _kt;
  const gw = wordsIn('kara2', /^grow/i)[0], tw = wordsIn('kara2', /^(tidy|minds)/i)[0];
  const tGrow = gw ? gw.t0 : T.kara2.t0 + 1.5, tTidy = tw ? tw.t0 : Math.max(tGrow + 3, (T.kara2.lines[1] || T.kara2.lines[0]).t0);
  return (_kt = { tGrow, tTidy });
}
const PB_FLAKE = () => (M.FORMAT.portrait ? [540, 840, 165] : [1010, 450, 145]);   // big snowflake x, y, radius
const PB_LABEL = () => (M.FORMAT.portrait ? [540, 1150] : [990, 730]);
const PB_STAR = () => (M.FORMAT.portrait ? [860, 600] : [1580, 250]);
const a2T = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
let _pbt = null;
function PB_T() {   // when "ice", "six", "white" (Kara) and "catch" (polar bear) are sung, and "star" in the first chorus
  if (_pbt) return _pbt;
  const iw = wordsIn('kara2', /^ice/i)[0], sw = wordsIn('kara2', /^six/i)[0], ww = wordsIn('kara2', /^white/i)[0], cw = wordsIn('animal2', /^catch/i)[0];
  const tIce = iw ? iw.t0 : T.kara2.t0 + 1;
  const tSix = sw ? sw.t0 : Math.max(tIce + 2.5, (T.kara2.lines[1] || T.kara2.lines[0]).t0);
  const tWhite = ww ? ww.t1 : tSix + 3;
  const tCatch = cw ? cw.t0 : (T.animal2 ? T.animal2.t0 + 6 : tSix + 10);
  const stw = T.all ? T.all.lines.flatMap((L) => L.words).find((w) => /^star/i.test(w.w)) : null;
  const tStar = stw ? stw.t0 : (T.all ? T.all.t0 + 9 : tCatch + 12);
  return (_pbt = { tIce, tSix, tWhite, tCatch, tStar });
}
const PB_SNOW = Array.from({ length: 90 }, (_, i) => [hash01(i, 501), 0.55 + 0.6 * hash01(i, 502), hash01(i, 503), hash01(i, 504), i % 4 === 0]);
function pbSnow(ctx, t, amt) {   // gentle snowfall in front of the scene; amt 0..1 brings in more flakes
  const P = M.FORMAT.portrait;
  PB_SNOW.forEach(([x0, sp, ph, sz, isFlake], i) => {
    const a = i < 45 ? 1 : clamp((amt - 0.55) / 0.45 * 2 - (i - 45) / 45); if (a <= 0.01) return;
    const y = ((t * sp * H * 0.085 + ph * (H + 80)) % (H + 80)) - 40, x = x0 * W + 28 * Math.sin(t * 0.8 + ph * 7);
    ctx.save(); ctx.globalAlpha = a * Math.min(1, amt * 1.4) * 0.9;
    if (isFlake) pbFlake(ctx, x, y, (P ? 12 : 11) + 7 * sz, t * 0.6 + i, '#FFFFFF', null, true);
    else { ctx.beginPath(); ctx.arc(x, y, 3 + 4.5 * sz, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(110,130,200,0.45)'; ctx.stroke(); }
    ctx.restore();
  });
}
function pbTree(ctx, x, y, s, n, t) {   // a little pine tree with snow on its branches
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  aShape(ctx, () => ctx.roundRect(-12, -40, 24, 44, 5), mixh('#8A5A3A', '#4A3E6A', n * 0.7), 5);
  const gr = mixh('#3E9A72', '#24476A', n * 0.7), sn = mixh('#FFFFFF', '#C9D0F0', n * 0.6);
  for (const [w0, y0, h0] of [[90, -30, 90], [72, -90, 80], [52, -145, 70]]) {
    aShape(ctx, () => { ctx.moveTo(-w0, y0); ctx.lineTo(0, y0 - h0); ctx.lineTo(w0, y0); ctx.closePath(); }, gr, 5);
    aShape(ctx, () => { ctx.moveTo(-w0 * 0.45, y0 - h0 * 0.55); ctx.lineTo(0, y0 - h0); ctx.lineTo(w0 * 0.45, y0 - h0 * 0.55); ctx.quadraticCurveTo(w0 * 0.2, y0 - h0 * 0.42, 0, y0 - h0 * 0.52); ctx.quadraticCurveTo(-w0 * 0.2, y0 - h0 * 0.42, -w0 * 0.45, y0 - h0 * 0.55); ctx.closePath(); }, sn, 4);
  }
  ctx.restore();
}
// ---- dolphin: the salty sea. A hill with a river on the horizon, salt specks ride the river into the sea, the sun lifts water into a cloud
const DOL_HZ = () => (M.FORMAT.portrait ? 1400 : 800);                       // the sea's horizon
const DOL_HILL = () => (M.FORMAT.portrait ? [470, 1400, 0.8] : [850, 800, 1.0]);   // hill base centre x, y, scale
const DOL_CLOUD = () => (M.FORMAT.portrait ? [830, 700] : [1215, 360]);
const DOL_LABEL = () => (M.FORMAT.portrait ? [540, 1010] : [830, 410]);
let _dolt = null;
function DOL_T() {   // when "rivers", "rocks" and "sea" are sung in Kara's explanation
  if (_dolt) return _dolt;
  const f = (re) => { const w = wordsIn('kara2', re)[0]; return w ? w.t0 : null; };
  const tRiver = f(/^river/i) ?? T.kara2.t0 + 0.3, tRocks = f(/^rock/i) ?? tRiver + 1.5;
  const tSea = f(/^sea/i) ?? Math.max(tRiver + 3, (T.kara2.lines[1] || T.kara2.lines[0]).t0 + 0.6);
  return (_dolt = { tRiver, tRocks, tSea });
}
let _dolRiver = null;
function DOL_RIVER() {   // river centre line in hill-local units, sampled, with width
  if (_dolRiver) return _dolRiver;
  const c = [[-10, -258], [-62, -206], [12, -152], [-44, -98], [34, -48], [4, 0]], out = [];
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
    for (let k = 0; k < 12; k++) { const s = k / 12, s2 = s * s, s3 = s2 * s;
      const cr = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * s + (2 * a - 5 * b + 4 * cc - d) * s2 + (-a + 3 * b - 3 * cc + d) * s3);
      out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]); }
  }
  out.push(c[c.length - 1]);
  return (_dolRiver = out.map(([x, y], i) => [x, y, 7 + 20 * i / (out.length - 1)]));
}
function dolRiverAt(p) { const R = DOL_RIVER(), f = clamp(p) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(f)), k = f - i; return [lerp(R[i][0], R[i + 1][0], k), lerp(R[i][1], R[i + 1][1], k)]; }
const DOL_N = 24;
function dolSpeck(i, t) {   // where salt speck i is: on the river, out in the sea, or not yet
  if (!T.kara2) return null;
  const g = DOL_T(), t0 = g.tRiver + 0.5 + i * 0.32, tr = 3.0, ts = 2.6;
  if (t < t0) return null;
  const [ox, oy, sc] = DOL_HILL(), h1 = hash01(i, 611), h2 = hash01(i, 612);
  if (t < t0 + tr) { const [lx, ly] = dolRiverAt((t - t0) / tr); return { river: true, x: ox + lx * sc + 4 * Math.sin(t * 6 + i), y: oy + ly * sc, r: (4 + 3 * (t - t0) / tr) * (M.FORMAT.portrait ? 1.1 : 1), a: Math.min(1, (t - t0) * 4) }; }
  const k = E.outCubic(clamp((t - t0 - tr) / ts)), P = M.FORMAT.portrait;
  const tx = ox + (P ? (h1 - 0.35) * 760 : (h1 - 0.3) * 900), ty = DOL_HZ() + (P ? 40 + h2 * 330 : 30 + h2 * 200);
  const x = lerp(ox + 4 * sc, tx, k) + 6 * Math.sin(t * 1.3 + i), y = lerp(oy + 6, ty, k) + 3 * Math.sin(t * 1.7 + i * 2);
  const depth = clamp((y - DOL_HZ()) / (P ? 370 : 230));
  return { river: false, x, y, r: 4 + 6 * depth, a: 1, settle: k };
}
function saltSpeck(ctx, x, y, r, a, t, i) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(i + 0.5 * Math.sin(t + i));
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, r * 0.3); ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.strokeRect(-r, -r, 2 * r, 2 * r);
  ctx.restore();
  const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.9);
  if (tw > 0.6) { ctx.save(); ctx.globalAlpha *= a * (tw - 0.6) * 2.5; star5(ctx, x + r * 1.2, y - r * 1.2, r * 1.1, '#FFF6C0', t + i); ctx.restore(); }
}
function dolHill(ctx, t, n, dy) {   // the green hill on the horizon with rocks, little trees and the river running down to the sea
  const [ox, oy, sc] = DOL_HILL(), g = T.kara2 ? DOL_T() : null;
  ctx.save(); ctx.translate(ox, oy + dy); ctx.scale(sc, sc);
  const hill = () => { ctx.moveTo(-400, 30); ctx.lineTo(-380, 0); ctx.bezierCurveTo(-260, -120, -150, -300, -20, -300); ctx.bezierCurveTo(90, -300, 120, -170, 200, -170); ctx.bezierCurveTo(280, -180, 330, -80, 410, 0); ctx.lineTo(420, 30); ctx.closePath(); };
  aShape(ctx, hill, mixh('#8BD17A', '#2A3F72', n * 0.9), 6);
  ctx.save(); ctx.beginPath(); hill(); ctx.clip();
  ctx.fillStyle = mixh('#A6DE8E', '#34508A', n * 0.9); ctx.beginPath(); ctx.ellipse(-80, -270, 150, 50, -0.15, 0, TAU); ctx.fill();
  ctx.fillStyle = mixh('#6FBF63', '#22366A', n * 0.9); ctx.beginPath(); ctx.ellipse(120, -20, 320, 60, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // little round trees
  for (const [tx, ty, ts] of [[-230, -110, 1], [-160, -175, 0.85], [150, -150, 0.8], [290, -120, 1], [240, -150, 0.7]]) {
    ctx.save(); ctx.translate(tx, ty); ctx.scale(ts, ts);
    aShape(ctx, () => ctx.roundRect(-6, -10, 12, 26, 4), mixh('#8A5A3A', '#3A3360', n * 0.8), 4);
    aShape(ctx, () => ctx.arc(0, -30, 26, 0, TAU), mixh('#4FAF5C', '#24406A', n * 0.85), 4); ctx.restore();
  }
  // the river (wider as it nears the sea), with flowing highlights
  const R = DOL_RIVER(), glow = g ? bump(t, g.tRiver + 0.8, 1.6) : 0;
  const strokeR = (w0, col) => { for (let i = 0; i < R.length - 1; i++) { ctx.beginPath(); ctx.moveTo(R[i][0], R[i][1]); ctx.lineTo(R[i + 1][0], R[i + 1][1]); ctx.lineWidth = R[i][2] + w0; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); } };
  if (glow > 0.01) strokeR(26 * glow, `rgba(255,236,140,${0.55 * glow})`);
  strokeR(10, C.ink); strokeR(0, mixh('#74D2F7', '#3B55A2', n * 0.85));
  ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - 0.6 * n)})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) { const p = ((t * 0.12 + k / 6) % 1); const [x1, y1] = dolRiverAt(p), [x2, y2] = dolRiverAt(Math.min(1, p + 0.04)); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  // grey rocks at the spring; they sparkle on "rocks"
  const rg = g ? bump(t, g.tRocks + 0.5, 1.4) : 0;
  for (const [rx, ry, rr] of [[-58, -262, 22], [30, -274, 26], [54, -246, 18], [-84, -236, 16], [-120, -190, 14]]) {
    aShape(ctx, () => ctx.ellipse(rx, ry, rr * 1.25, rr, 0, 0, TAU), mixh('#B8BCCB', '#4B4F7E', n * 0.8), 4);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(rx - rr * 0.35, ry - rr * 0.35, rr * 0.4, rr * 0.22, -0.4, 0, TAU); ctx.fill();
    if (rg > 0.01) { ctx.save(); ctx.globalAlpha = rg; star5(ctx, rx + rr, ry - rr, 9, '#FFF6C0', t * 3 + rx); ctx.restore(); }
  }
  ctx.restore();
  // salt specks riding down the river
  if (T.kara2) { ctx.save(); ctx.translate(0, dy); for (let i = 0; i < DOL_N; i++) { const s = dolSpeck(i, t); if (s && s.river) saltSpeck(ctx, s.x, s.y, s.r, s.a, t, i); } ctx.restore(); }
}
function dolSea(ctx, t, n) {   // the sea from the horizon down (inside ground's pan translate), sun glitter by day, star sparkles at night
  const P = M.FORMAT.portrait, hz = DOL_HZ();
  const gr = ctx.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, mixh('#8FDBF6', '#2B3D8A', n)); gr.addColorStop(1, mixh('#2E8ED0', '#141D58', n));
  ctx.fillStyle = gr; ctx.fillRect(0, hz, W, H + 400 - hz);
  ctx.fillStyle = `rgba(255,255,255,${0.55 - 0.35 * n})`; ctx.fillRect(0, hz - 2, W, 5);
  // golden glitter under the setting sun
  const sy = lerp(pick(420, 880), pick(1150, 1900), E.inOutSine(prog(t, NIGHT0 - 15, NIGHT0 + 25))), sx = pick(1500, 820);
  const sa = (1 - n) * clamp((hz + 60 - sy) / 200 + 0.6) * clamp((hz + 120 - sy) / 120);
  if (sa > 0.01) for (let i = 0; i < 16; i++) { const yy = hz + 12 + i * (P ? 22 : 13), wd = (30 + i * 9) * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7)); ctx.fillStyle = `rgba(255,220,130,${sa * (0.75 - i * 0.035)})`; ctx.fillRect(sx - wd / 2 + 12 * Math.sin(t * 1.3 + i), yy, wd, 4); }
  // gentle wave lines
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const y = hz + 24 + hash01(i, 621) * (H - hz - 30), x = ((hash01(i, 622) * W + t * (8 + 10 * hash01(i, 623))) % (W + 200)) - 100, w = 22 + 40 * (y - hz) / (H - hz);
    ctx.strokeStyle = `rgba(255,255,255,${(0.35 + 0.25 * Math.sin(t * 1.6 + i)) * (1 - 0.6 * n)})`; ctx.lineWidth = 3 + 3 * (y - hz) / (H - hz);
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 8, x + w, y); ctx.stroke();
  }
  // stars reflected in the sea at night
  if (n > 0.01) for (let i = 0; i < 26; i++) { ctx.globalAlpha = n * (0.35 + 0.45 * Math.sin(t * 2 + i * 1.3)); star5(ctx, hash01(i, 631) * W, hz + 18 + hash01(i, 632) * (H - hz - 20), 3 + 3 * hash01(i, 633), '#FFF4C7', t * 0.3 + i); }
  ctx.globalAlpha = 1;
  // salt specks spread out in the sea and keep twinkling
  if (T.kara2) for (let i = 0; i < DOL_N; i++) { const s = dolSpeck(i, t); if (s && !s.river) saltSpeck(ctx, s.x, s.y, s.r, 1 - 0.45 * n, t, i); }
  // a sandy shore along the bottom with a shell and a starfish
  const sand = mixh('#F4D9A0', '#4A4A7E', n * 0.85);
  ctx.fillStyle = sand; ctx.beginPath();
  if (P) { ctx.moveTo(0, 1838); ctx.bezierCurveTo(360, 1808, 720, 1860, 1080, 1832); ctx.lineTo(1080, H + 400); ctx.lineTo(0, H + 400); }
  else { ctx.moveTo(0, 1000); ctx.bezierCurveTo(400, 980, 800, 1040, 1180, 1080); ctx.lineTo(1180, H + 400); ctx.lineTo(0, H + 400); }
  ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  const [fx, fy] = P ? [960, 1878] : [950, 1052];
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.2 + 0.05 * Math.sin(t * 1.4));
  aShape(ctx, () => { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 9 : 22; k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }, mixh('#FF9E7A', '#9A6A9A', n * 0.7), 3.5);
  ctx.restore();
}
function dolCloud(ctx, t, u, dy) {   // during the dolphin's second verse little drops rise from the sea into a cloud (the salt stays below)
  if (!T.animal2) return;
  const A2 = T.animal2, [cx0, cy0] = DOL_CLOUD(), a2 = a2T(), hz = DOL_HZ(), P = M.FORMAT.portrait;
  const k = springU(u, U(A2.t0) - 0.3, SPRING.gentle) * (1 - prog(t, a2 - 1.5, a2));
  if (k <= 0.01) return;
  const [hx, hy, hs] = DOL_HILL();
  const mv = T.all ? E.inOutSine(prog(t, T.all.t0 + 1, T.all.t0 + 4)) : 0;
  const cx = lerp(cx0, hx - 10 * hs, mv), cy = lerp(cy0, hy - 300 * hs - (P ? 120 : 110), mv) + 6 * Math.sin(t * 1.4);
  ctx.save(); ctx.translate(0, dy);
  // rising drops
  const rise = prog(t, A2.t0 - 0.2, A2.t0 + 0.6) * (1 - prog(t, A2.t1, A2.t1 + 1.5));
  if (rise > 0.01) for (let i = 0; i < 12; i++) {
    const ph = (t * 0.55 + i / 12) % 1, x = cx0 - (P ? 120 : 150) + hash01(i, 641) * (P ? 220 : 230) + 10 * Math.sin(t * 2 + i), y = lerp(hz + 10, cy0 + 50, Math.sin(ph * Math.PI / 2));
    ctx.save(); ctx.globalAlpha = rise * Math.min(1, ph * 5, (1 - ph) * 4); ctx.translate(x, y); ctx.scale(1.3, 1.3);
    aShape(ctx, () => { ctx.moveTo(0, -11); ctx.quadraticCurveTo(8, 3, 0, 8); ctx.quadraticCurveTo(-8, 3, 0, -11); }, '#BFEAFF', 2.5); ctx.restore();
  }
  // rain on the hill in the chorus line about the rivers
  const rl = T.all ? (T.all.lines[2] || T.all.lines[0]) : null, rain = rl ? prog(t, rl.t0 - 0.5, rl.t0) * (1 - prog(t, rl.t1, rl.t1 + 1)) : 0;
  if (rain > 0.01) for (let i = 0; i < 10; i++) {
    const ph = (t * 1.3 + i / 10) % 1, x = cx - 70 + hash01(i, 651) * 140, y = cy + 40 + ph * 110 * hs;
    ctx.save(); ctx.globalAlpha = rain * Math.min(1, ph * 6, (1 - ph) * 5); ctx.translate(x, y);
    aShape(ctx, () => { ctx.moveTo(0, -9); ctx.quadraticCurveTo(6, 2, 0, 6); ctx.quadraticCurveTo(-6, 2, 0, -9); }, '#9FDCFF', 2); ctx.restore();
  }
  // the cloud with a happy face
  const s = Math.min(1.08, k) * (P ? 1.1 : 1);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, k);
  const cp = [[-56, 6, 34], [-24, -18, 42], [20, -22, 40], [56, 2, 32], [0, 10, 40]];
  ctx.fillStyle = C.ink; for (const [px, py, pr] of cp) { ctx.beginPath(); ctx.arc(px, py, pr + 4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFFFFF'; for (const [px, py, pr] of cp) { ctx.beginPath(); ctx.arc(px, py, pr - 1, 0, TAU); ctx.fill(); }
  ctx.translate(0, -2); cuteFace(ctx, 30, { happy: 1, blink: ((t + 0.7) % 3.9) < 0.13 ? 1 : 0 });
  ctx.restore();
  ctx.restore();
}
// ---- squirrel: autumn oak, a cut-away of the soil where acorns get hidden (X marks the spot), snow covers it all, one acorn is dug back up
const SQ_BED = () => (M.FORMAT.portrait ? [560, 1512, 150, 112] : [1120, 884, 200, 140]);   // x, soil top, half width, depth
const SQ_SLOTS = () => (M.FORMAT.portrait ? [-95, 0, 95] : [-125, 0, 125]);                   // hiding spots (x offsets), slot 2 is nearest the squirrel
const SQ_TREE = () => (M.FORMAT.portrait ? [905, 1110, 145, 1520] : [1770, 400, 185, 880]);    // canopy x, y, radius, ground y
const SQ_LABEL = () => (M.FORMAT.portrait ? [540, 780] : [860, 560]);
let _sqt = null;
function SQ_T() {   // when the key words are sung: winter/store/mind (Kara), dig/here/winter's (squirrel), snow/tummy (first chorus)
  if (_sqt) return _sqt;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K2 = T.kara2 || { t0: 60, t1: 70 }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 }, AL = T.all || { t0: A2.t1 + 2, t1: A2.t1 + 18 };
  const tWinter = f('kara2', /^winter/i) ?? K2.t0 + 0.5;
  const tStore = f('kara2', /^store/i) ?? (K2.lines[1] || K2.lines[0]).t0 + 0.6;
  const tMind = f('kara2', /^mind/i) ?? K2.t1 - 0.6;
  const tDig = f('animal2', /^dig/i) ?? A2.t0;
  const tHere = f('animal2', /^here/i) ?? tDig + 2;
  const tNear = f('animal2', /^winter/i) ?? f('animal2', /^near/i) ?? A2.t1 - 1;
  const tSnow = f('all', /^snow/i) ?? AL.t0 + 8;
  const tTum = f('all', /^(tummy|full)/i) ?? AL.t1 - 2;
  return (_sqt = { tWinter, tStore, tMind, tDig, tHere, tNear, tSnow, tBack: tTum - 0.9 });
}
const sqSnowK = (t) => { const g = SQ_T(); return E.inOutSine(prog(t, g.tNear, g.tSnow + 1.2)); };
function sqTree(ctx, t, n, dy) {   // the squirrel's oak: trunk with a knot hole, autumn canopy with acorns, snow caps in winter
  const [tx, ty, R, gy] = SQ_TREE(), sk = sqSnowK(t), dim = (c) => mixh(c, '#3B3560', n * 0.55);
  ctx.save(); ctx.translate(0, dy);
  aShape(ctx, () => { ctx.moveTo(tx - 44, gy + 14); ctx.quadraticCurveTo(tx - 28, ty + R * 0.6, tx - 20, ty + 10); ctx.lineTo(tx + 20, ty + 10); ctx.quadraticCurveTo(tx + 28, ty + R * 0.6, tx + 44, gy + 14); ctx.closePath(); }, dim('#8A5A3C'), 6);
  aShape(ctx, () => ctx.ellipse(tx + 4, ty + R * 1.05, 16, 22, 0, 0, TAU), dim('#4A3328'), 4);   // knot hole: the squirrel's home
  const AUT = ['#F7C948', '#F2A33A', '#E8603C', '#D9483B', '#F5B841', '#9CC45A'];
  const cl = [];
  for (let i = 0; i < 14; i++) { const a = hash01(i, 611) * TAU, r = R * (0.15 + 0.62 * Math.sqrt(hash01(i, 612))); cl.push([tx + Math.cos(a) * r * 1.15, ty + Math.sin(a) * r * 0.82 - R * 0.05, R * (0.36 + 0.14 * hash01(i, 614)) * (1 + 0.02 * Math.sin(t * 1.3 + i)), i]); }
  cl.sort((a, b) => a[1] - b[1]);
  for (const [cx, cy, rr, i] of cl) {
    aShape(ctx, () => ctx.arc(cx, cy, rr, 0, TAU), dim(AUT[i % AUT.length]), 5);
    if (sk > 0.02) { ctx.save(); ctx.globalAlpha = sk; ctx.beginPath(); ctx.arc(cx, cy, rr - 3, Math.PI * 1.08, Math.PI * 1.92); ctx.quadraticCurveTo(cx, cy - rr * 0.45, cx - rr * 0.93, cy - rr * 0.3); ctx.fillStyle = mixh('#FFFFFF', '#C9D0F0', n * 0.6); ctx.fill(); ctx.restore(); }
  }
  // acorns hanging in the canopy (fewer once winter comes)
  for (let i = 0; i < 6; i++) { const a = hash01(i, 621) * TAU, r = R * 0.75 * Math.sqrt(hash01(i, 622)); const k = 1 - sk * (i % 2); if (k < 0.05) continue;
    ctx.save(); ctx.globalAlpha = k; sqAcorn(ctx, tx + Math.cos(a) * r, ty + Math.sin(a) * r * 0.7 + 10, 11, 0.2 * Math.sin(t * 2 + i), n); ctx.restore(); }
  // in autumn daylight an acorn drops now and then
  const day = 1 - n;
  if (day > 0.05) for (let i = 0; i < 2; i++) {
    const per = 5.5, ph = ((t + i * per / 2) / per) % 1, k = clamp(ph * 1.6);
    const x = tx - R * 0.6 + i * R * 0.9 + 14 * Math.sin(ph * 9), y = lerp(ty + R * 0.4, gy + 6, E.inQuad(k));
    ctx.save(); ctx.globalAlpha = day * (1 - prog(ph, 0.75, 0.95)); sqAcorn(ctx, x, y, 11, ph * 5, n); ctx.restore();
  }
  ctx.restore();
}
function sqGround(ctx, t, n) {   // (inside ground's pan translate) fallen leaves, snow cover, the soil cut-away with the hidden acorns
  const P = M.FORMAT.portrait, top = P ? 1500 : 870, g = SQ_T(), sk = sqSnowK(t);
  // fallen autumn leaves on the grass
  const LC = ['#F7C948', '#F2A33A', '#E8603C', '#D9483B'];
  for (let i = 0; i < 22; i++) { const x = hash01(i, 631) * W, y = top + 60 + hash01(i, 632) * (H - top - 70);
    ctx.save(); ctx.translate(x, y); ctx.rotate(hash01(i, 633) * 6 + 0.1 * Math.sin(t * 1.5 + i)); ctx.scale(1.1, 0.7);
    aShape(ctx, () => { ctx.moveTo(0, -16); ctx.quadraticCurveTo(14, 0, 0, 16); ctx.quadraticCurveTo(-14, 0, 0, -16); }, mixh(LC[i % 4], '#3B3560', n * 0.6), 3); ctx.restore(); }
  // the snow blanket
  if (sk > 0.01) {
    ctx.save(); ctx.globalAlpha = sk;
    ctx.fillStyle = mixh('#F6F9FF', '#AEB9EA', n * 0.75);
    ctx.beginPath(); ctx.moveTo(0, H + 400); ctx.lineTo(0, top + 34); ctx.bezierCurveTo(W * 0.3, top - 76, W * 0.65, top + 4, W, top - 26); ctx.lineTo(W, H + 400); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mixh('#DDE8FA', '#98A4DC', n * 0.75);
    ctx.beginPath(); ctx.moveTo(0, H + 400); ctx.lineTo(0, top + 140); ctx.bezierCurveTo(W * 0.4, top + 60, W * 0.7, top + 150, W, top + 90); ctx.lineTo(W, H + 400); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 14; i++) { const x = hash01(i, 641) * W, y = top + 50 + hash01(i, 642) * (H - top - 60); ctx.globalAlpha = sk * (0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.7)); star5(ctx, x, y, 4 + 4 * hash01(i, 643), '#FFFFFF', i); }
    ctx.restore();
  }
  // the cut-away window into the soil
  const [bx, gy, bw, bh] = SQ_BED(), SL = SQ_SLOTS(), sy = gy + bh * 0.55;
  const soil = mixh('#A8724A', '#4A3B5E', n * 0.7), soilD = mixh('#8A5A38', '#3B2F50', n * 0.7), soilL = mixh('#C48C5E', '#5A4A70', n * 0.7);
  const win = () => { ctx.moveTo(bx - bw, gy); ctx.lineTo(bx + bw, gy); ctx.lineTo(bx + bw, gy + bh - 34); ctx.quadraticCurveTo(bx + bw, gy + bh, bx + bw - 34, gy + bh); ctx.lineTo(bx - bw + 34, gy + bh); ctx.quadraticCurveTo(bx - bw, gy + bh, bx - bw, gy + bh - 34); ctx.closePath(); };
  aShape(ctx, win, soil, 6);
  ctx.save(); ctx.beginPath(); win(); ctx.clip();
  ctx.fillStyle = soilD; ctx.beginPath(); ctx.moveTo(bx - bw, gy + bh * 0.8); for (let x = -bw; x <= bw; x += 20) ctx.lineTo(bx + x, gy + bh * 0.8 + 8 * Math.sin(x * 0.05)); ctx.lineTo(bx + bw, gy + bh); ctx.lineTo(bx - bw, gy + bh); ctx.fill();
  for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? soilL : soilD; ctx.beginPath(); ctx.ellipse(bx + (hash01(i, 651) - 0.5) * bw * 1.85, gy + 18 + hash01(i, 652) * (bh - 28), 5 + 6 * hash01(i, 653), 4 + 3 * hash01(i, 654), hash01(i, 655) * 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = mixh(mixh('#A4B45C', '#243270', n), mixh('#F6F9FF', '#AEB9EA', n * 0.75), sk); ctx.fillRect(bx - bw, gy, bw * 2, 12 + 6 * sk);   // grass lip, snowy in winter
  ctx.restore();
  ctx.beginPath(); win(); ctx.lineWidth = 6; ctx.strokeStyle = A_INK; ctx.stroke();
  // the three hiding spots: when each acorn goes in, and (slot 2) when it comes back out
  const tin = [g.tStore + 0.1, g.tStore + 0.9, g.tHere + 0.1], acR = P ? 20 : 19;
  for (let i = 0; i < 3; i++) { const k = prog(t, tin[i] + 0.6, tin[i] + 1.0) * (i === 2 ? 1 - prog(t, g.tBack, g.tBack + 0.4) : 1); if (k > 0.01) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = mixh('#E8B488', '#8A7AA8', n * 0.6); ctx.beginPath(); ctx.ellipse(bx + SL[i], sy + 4, acR * 1.9, acR * 1.6, 0, 0, TAU); ctx.fill(); ctx.restore(); } }   // a little burrow pocket around each hidden acorn
  const [ax, ay] = APOS, pawY = ay - 80 * ASC;
  for (let i = 0; i < 3; i++) {
    const x = bx + SL[i], k = prog(t, tin[i], tin[i] + 0.8);
    if (k <= 0) continue;
    let px, py, rot = 0;
    if (i < 2) { px = x; py = lerp(gy - (P ? 260 : 240), sy, E.inQuad(k)); rot = k * 3; if (k < 0.2) { ctx.save(); ctx.globalAlpha = k / 0.2; } }
    else { px = lerp(ax - 10, x, k); py = lerp(pawY, sy, k) - Math.sin(Math.PI * k) * (P ? 150 : 140); rot = k * 5; }
    let out = 0;
    if (i === 2) { out = prog(t, g.tBack, g.tBack + 0.9); if (out > 0) { px = lerp(x, ax - 10, out); py = lerp(sy, pawY, out) - Math.sin(Math.PI * out) * (P ? 170 : 160); rot = 5 - out * 5; } if (out >= 1) continue; }
    // dirt puff as it lands
    const puff = bump(t, tin[i] + 0.8, 0.35) + (i === 2 ? bump(t, g.tBack + 0.05, 0.35) : 0);
    if (puff > 0.02) for (let j = 0; j < 7; j++) { const a = -Math.PI * (0.1 + 0.8 * j / 6), d = 18 + 30 * puff; ctx.fillStyle = soilL; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, gy - 4 + Math.sin(a) * d * 0.7, 6 * puff + 2, 0, TAU); ctx.fill(); }
    sqAcorn(ctx, px, py, acR, rot, n);
    if (i < 2 && k < 0.2) ctx.restore();
    // a happy little face once it is tucked in
    if (k >= 1 && out <= 0) { ctx.save(); ctx.translate(px, py + acR * 0.5); cuteFace(ctx, acR * 0.55, { blink: n > 0.6 ? 1 : (((t + i) % 3.9) < 0.13 ? 1 : 0), happy: n > 0.6 ? 0 : 1 }); ctx.restore(); }
  }
  // X marks the spot: the squirrel remembers where each one is
  for (let i = 0; i < 3; i++) {
    const t0 = i < 2 ? g.tMind + 0.1 + i * 0.25 : g.tHere + 1.0, k = springU(U(t), U(t0), SPRING.bouncy) * (i === 2 ? 1 - prog(t, g.tBack - 0.3, g.tBack) : 1);
    if (k <= 0.01) continue;
    const x = bx + SL[i], y = gy - 16 + 3 * Math.sin(t * 2 + i), r = (P ? 15 : 14) * k;
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
    for (const [w, c] of [[13, A_INK], [7, mixh('#E8403C', '#C86A9A', n * 0.4)]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-r, -r * 0.7); ctx.lineTo(r, r * 0.7); ctx.moveTo(r, -r * 0.7); ctx.lineTo(-r, r * 0.7); ctx.stroke(); }
    ctx.restore();
  }
}
const CFG = CFGS[KEY];
// ---------------------------------------------------------------- butterfly: the life-cycle plant (egg -> caterpillar -> chrysalis -> butterfly) and the night flower
const BF_PLANT = () => (M.FORMAT.portrait ? [540, 1505, 390] : [1185, 885, 430]);   // stem base x, ground y, plant height
const BF_LABEL = () => (M.FORMAT.portrait ? [540, 770] : [745, 560]);
const BF_ROW = () => (M.FORMAT.portrait ? [540, 960, 190, 58] : [760, 430, 140, 48]);   // cycle row centre x, y, spacing, badge radius
const BF_BUBBLE = () => (M.FORMAT.portrait ? [760, 1110, 130] : [1590, 410, 120]);
let _bft = null;
function BF_T() {   // when the key words are sung
  if (_bft) return _bft;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : 1e9; };
  const K2 = T.kara2, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 }, AL = T.all || { t0: A2.t1 + 2, t1: A2.t1 + 20 };
  const g = {};
  g.tEgg = K2.t0 - 1.2;
  g.tCat = f('kara2', /^caterp/i); if (g.tCat > 1e8) g.tCat = K2.t0 + 0.8;
  g.tMunch = f('kara2', /^munch/i); if (g.tMunch > 1e8) g.tMunch = g.tCat + 1.4;
  g.tSlept = f('kara2', /^(slept|sleep)/i); if (g.tSlept > 1e8) g.tSlept = (K2.t0 + K2.t1) / 2 + 1;
  g.tChrys = f('kara2', /^chrys/i); if (g.tChrys > 1e8 || g.tChrys < g.tSlept) g.tChrys = g.tSlept + 1.0;
  g.tChrys = Math.max(g.tChrys, g.tSlept + 0.9);
  g.tOpen = A2.t0 + 0.5;
  g.tFly = f('animal2', /^fly/i); if (g.tFly > 1e8) g.tFly = A2.t0 + 2.5;
  g.tFly = Math.max(g.tFly, g.tOpen + 1.6);
  g.tArrive = g.tFly + 1.7;
  // the cycle row in the first chorus: egg, munch, sleep, then the butterfly on "see"/"beautiful"/"change"
  const r = [f('all', /^egg/i), f('all', /^munch/i), f('all', /^sleep/i), Math.min(f('all', /^see/i), f('all', /^beaut/i), f('all', /^change/i))];
  const fb = [AL.t0 + 2, AL.t0 + 6, AL.t0 + 8, AL.t0 + 10];
  g.row = r.map((x, i) => (x > 1e8 ? fb[i] : x));
  for (let i = 1; i < 4; i++) g.row[i] = Math.max(g.row[i], g.row[i - 1] + 0.6);
  _bft = g; return g;
}
const bfA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
// plant geometry in world coordinates
function bfGeo() {
  const [bx, gy, Hh] = BF_PLANT();
  const leafA = { x: bx, y: gy - 0.45 * Hh, a: -0.22, L: 0.42 * Hh };
  const leafB = { x: bx, y: gy - 0.24 * Hh, a: Math.PI + 0.32, L: 0.3 * Hh };
  const twig0 = [bx, gy - 0.8 * Hh], twig1 = [bx - 0.36 * Hh, gy - 0.87 * Hh];
  const hang = [bx - 0.27 * Hh, gy - 0.853 * Hh];
  return { bx, gy, Hh, leafA, leafB, twig0, twig1, hang, sc: Hh / 430 };
}
const bfOnLeaf = (lf, p, off) => [lf.x + Math.cos(lf.a) * p * lf.L - Math.sin(lf.a) * off, lf.y + Math.sin(lf.a) * p * lf.L + Math.cos(lf.a) * off];
function bfLeafPath(ctx, L) { ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.45, -L * 0.36, L, 0); ctx.quadraticCurveTo(L * 0.45, L * 0.36, 0, 0); ctx.closePath(); }
const BF_BITES = [[0.93, -0.05, 0.085], [0.83, -0.15, 0.08], [0.72, -0.17, 0.075], [0.62, -0.165, 0.07]];
let _bfLeafCv = null;
function bfLeaf(ctx, lf, col, bites) {   // a leaf; bites (0..4) are eaten out of its upper edge (drawn on a small offscreen canvas)
  const L = lf.L;
  if (bites <= 0.01) { ctx.save(); ctx.translate(lf.x, lf.y); ctx.rotate(lf.a); aShape(ctx, () => bfLeafPath(ctx, L), col, 5); ctx.strokeStyle = 'rgba(46,51,96,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(L * 0.85, 0); ctx.stroke(); ctx.restore(); return; }
  const pad = 20, cw = Math.ceil(L + pad * 2), ch = Math.ceil(L * 0.8 + pad * 2);
  if (!_bfLeafCv || _bfLeafCv.width !== cw || _bfLeafCv.height !== ch) { _bfLeafCv = document.createElement('canvas'); _bfLeafCv.width = cw; _bfLeafCv.height = ch; }
  const o = _bfLeafCv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, cw, ch); o.translate(pad, ch / 2);
  aShape(o, () => bfLeafPath(o, L), col, 5);
  o.strokeStyle = 'rgba(46,51,96,0.35)'; o.lineWidth = 3; o.beginPath(); o.moveTo(6, 0); o.lineTo(L * 0.85, 0); o.stroke();
  const list = BF_BITES.map(([px, py, r], i) => [px * L, py * L, r * L * clamp(bites - i)]).filter((b) => b[2] > 0.5);
  o.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of list) { o.beginPath(); o.arc(x, y, r, 0, TAU); o.fill(); }
  o.globalCompositeOperation = 'source-over';
  o.save(); o.beginPath(); bfLeafPath(o, L); o.clip(); o.strokeStyle = A_INK; o.lineWidth = 5; for (const [x, y, r] of list) { o.beginPath(); o.arc(x, y, r + 1.5, 0, TAU); o.stroke(); } o.restore();
  ctx.save(); ctx.translate(lf.x, lf.y); ctx.rotate(lf.a); ctx.drawImage(_bfLeafCv, -pad, -ch / 2); ctx.restore();
}
function bfEgg(ctx, x, y, r, st = {}) {   // a tiny cream egg with a sleepy face; st.crack 0..1 splits it open
  const cr = st.crack || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(st.rot || 0);
  const col = '#FFF4D2';
  if (cr < 0.05) {
    aShape(ctx, () => ctx.ellipse(0, -r * 1.15, r, r * 1.2, 0, 0, TAU), col, Math.max(3, r * 0.22));
    ctx.save(); ctx.translate(0, -r * 1.05); cuteFace(ctx, r * 0.95, { blink: st.blink ?? 1, happy: st.happy }); ctx.restore();
  } else {   // two shell halves falling apart
    ctx.globalAlpha *= 1 - clamp((cr - 0.4) / 0.6);
    for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * r * 0.9 * cr, r * 0.2 * cr); ctx.rotate(d * 0.7 * cr);
      aShape(ctx, () => { ctx.moveTo(-r, -r * 0.9); ctx.lineTo(-r * 0.5, -r * 1.25); ctx.lineTo(0, -r * 0.95); ctx.lineTo(r * 0.5, -r * 1.3); ctx.lineTo(r, -r * 0.9); ctx.ellipse(0, -r * 0.9, r, r * 0.95, 0, 0, Math.PI); ctx.closePath(); }, col, Math.max(3, r * 0.22));
      ctx.restore(); }
  }
  ctx.restore();
}
function bfCat(ctx, x, y, s, st = {}) {   // a little green caterpillar on its belly, head towards +x (st.dir -1 flips); st.munch bobs the head
  const t = st.t || 0, n = st.night || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(st.rot || 0); ctx.scale(s * (st.dir || 1), s);
  const g = aMix('#8FD653', '#6E9A7A', n * 0.5), gL = aMix('#B8EB74', '#8FB08E', n * 0.5), dot = aMix('#FFD84A', '#CDB97A', n * 0.4);
  const crawl = st.crawl || 0;
  for (let i = 5; i >= 1; i--) {
    const hx = -i * 24, hy = -18 - 9 * crawl * Math.max(0, Math.sin(t * 7 - i * 0.9));
    aShape(ctx, () => ctx.arc(hx, hy, 17 - i * 0.6, 0, TAU), i % 2 ? g : gL, 4);
    ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(hx, hy - 6, 3.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy + 14); ctx.lineTo(hx, hy + 19); ctx.stroke();
  }
  const mb = (st.munch || 0) * Math.max(0, Math.sin(t * 9));
  ctx.save(); ctx.translate(4, -24 + 5 * mb); ctx.rotate(0.12 * mb);
  for (const d of [-1, 1]) { ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(d * 7 - 2, -18); ctx.quadraticCurveTo(d * 10, -32, d * 14 + 2, -36); ctx.stroke(); aShape(ctx, () => ctx.arc(d * 14 + 2, -37, 4.5, 0, TAU), dot, 3); }
  aShape(ctx, () => ctx.arc(0, 0, 22, 0, TAU), gL, 4);
  cuteFace(ctx, 22, { blink: st.blink || 0, happy: st.happy, open: st.open || 0 });
  ctx.restore();
  ctx.restore();
}
function bfChrys(ctx, x, y, s, st = {}) {   // a green chrysalis hanging from a silk thread at (x, y); sleeps; st.shake wiggles it, st.empty fades it to a pale shell
  const t = st.t || 0, n = st.night || 0, sh = st.shake || 0, em = st.empty || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.07 * Math.sin(t * 1.4) + 0.22 * sh * Math.sin(t * 22));
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14); ctx.stroke();
  const col = aMix(em > 0.5 ? '#D8E6C4' : '#86CF6E', '#6E8A8A', n * 0.5), colL = aMix(em > 0.5 ? '#EEF4E2' : '#B5E89A', '#8EA8A2', n * 0.5);
  const path = () => { ctx.moveTo(0, 12); ctx.bezierCurveTo(36, 22, 40, 78, 0, 104); ctx.bezierCurveTo(-40, 78, -36, 22, 0, 12); ctx.closePath(); };
  aShape(ctx, path, col, 5);
  ctx.save(); ctx.beginPath(); path(); ctx.clip(); ctx.fillStyle = colL; ctx.beginPath(); ctx.ellipse(-12, 50, 9, 30, 0.1, 0, TAU); ctx.fill(); ctx.restore();
  if (em < 0.5) {
    ctx.fillStyle = '#FFD84A'; for (const [px, py] of [[-14, 30], [0, 26], [14, 30]]) { ctx.beginPath(); ctx.arc(px, py, 3.5, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(0, 62); cuteFace(ctx, 22, { blink: 1 }); ctx.restore();
  } else {   // opened: a little split at the bottom
    ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, 100); ctx.lineTo(-4, 80); ctx.lineTo(4, 92); ctx.lineTo(10, 74); ctx.stroke();
  }
  ctx.restore();
}
function bfGarden(ctx, t, n) {   // ground layer: the plant with the life cycle on it, and the big flower the butterfly rests on at night
  if (KEY !== 'butterfly') return;
  const G = bfGeo(), g = BF_T(), sc = G.sc;
  // night flower under the butterfly
  const [ax, ay] = APOS, fs = ASC, fb = 6 * Math.sin(t * 2.2);
  {
    const fy = ay + 8 * fs + fb, base = ay + 190 * fs;
    ctx.lineCap = 'round'; const stem = () => { ctx.beginPath(); ctx.moveTo(ax + 6, base); ctx.quadraticCurveTo(ax - 14, (fy + base) / 2, ax, fy + 10); };
    stem(); ctx.lineWidth = 16 * fs + 6; ctx.strokeStyle = A_INK; ctx.stroke(); stem(); ctx.lineWidth = 16 * fs - 2; ctx.strokeStyle = mixh('#5DBB55', '#3E7A6E', n * 0.6); ctx.stroke();
    for (const d of [-1, 1]) { ctx.save(); ctx.translate(ax + d * 4, fy + (base - fy) * 0.55); ctx.rotate(d > 0 ? -0.5 : Math.PI + 0.5); aShape(ctx, () => bfLeafPath(ctx, 70 * fs), mixh('#7AD36A', '#4A8A78', n * 0.6), 4); ctx.restore(); }
    const pc = mixh('#FFB3D1', '#B996C8', n * 0.5), pc2 = mixh('#FFD3E4', '#D7BCE0', n * 0.5);
    ctx.save(); ctx.translate(ax, fy);
    for (let k = 0; k < 10; k++) { const a = Math.PI + k * Math.PI / 9; aShape(ctx, () => ctx.ellipse(Math.cos(a) * 66 * fs, Math.sin(a) * 20 * fs, 30 * fs, 14 * fs, a * 0.3, 0, TAU), k % 2 ? pc : pc2, 4); }
    aShape(ctx, () => ctx.ellipse(0, 0, 56 * fs, 20 * fs, 0, 0, TAU), mixh('#FFD84A', '#D9B85C', n * 0.4), 4);
    for (let k = 0; k < 9; k++) { const a = k * Math.PI / 8; aShape(ctx, () => ctx.ellipse(Math.cos(a) * 70 * fs, Math.sin(a) * 22 * fs + 4 * fs, 30 * fs, 14 * fs, a * 0.3, 0, TAU), k % 2 ? pc2 : pc, 4); }
    ctx.restore();
  }
  // the plant: stem, twig, leaves; it grows up out of the ground once the title card has gone
  const appear = T.kara1 ? E.outBack(prog(t, T.kara1.t0 - 1.6, T.kara1.t0 + 0.4)) : 1;
  if (appear <= 0.005) return;
  ctx.save(); ctx.translate(G.bx, G.gy); ctx.scale(Math.min(1, 0.4 + 0.6 * appear), appear); ctx.translate(-G.bx, -G.gy);
  const stemC = mixh('#5DBB55', '#3E7A6E', n * 0.6), leafC = mixh('#7AD36A', '#4A8A78', n * 0.6), twigC = mixh('#9C7A54', '#5E527A', n * 0.6);
  const sway = 4 * Math.sin(t * 1.3);
  const topX = G.bx + sway, topY = G.gy - G.Hh;
  const stemP = () => { ctx.beginPath(); ctx.moveTo(G.bx, G.gy + 6); ctx.bezierCurveTo(G.bx - 12, G.gy - G.Hh * 0.4, G.bx + 12, G.gy - G.Hh * 0.7, topX, topY); };
  ctx.lineCap = 'round'; stemP(); ctx.lineWidth = 19 * sc; ctx.strokeStyle = A_INK; ctx.stroke(); stemP(); ctx.lineWidth = 19 * sc - 8; ctx.strokeStyle = stemC; ctx.stroke();
  const twP = () => { ctx.beginPath(); ctx.moveTo(G.twig0[0], G.twig0[1]); ctx.quadraticCurveTo((G.twig0[0] + G.twig1[0]) / 2, G.twig0[1] - 26 * sc, G.twig1[0], G.twig1[1]); };
  twP(); ctx.lineWidth = 14 * sc + 2; ctx.strokeStyle = A_INK; ctx.stroke(); twP(); ctx.lineWidth = 14 * sc - 6; ctx.strokeStyle = twigC; ctx.stroke();
  // little leaf at the twig tip and two at the top
  const small = (x, y, a, L) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); aShape(ctx, () => bfLeafPath(ctx, L), leafC, 4); ctx.restore(); };
  small(G.twig1[0], G.twig1[1], Math.PI + 0.5, 46 * sc);
  small(topX, topY + 4, -0.8, 60 * sc); small(topX, topY + 4, Math.PI + 0.8, 60 * sc);
  bfLeaf(ctx, G.leafB, leafC, 0);
  const bites = 4 * E.inOutSine(prog(t, g.tMunch - 0.2, g.tSlept - 0.4));
  bfLeaf(ctx, G.leafA, leafC, bites);
  // egg on leaf A, from Kara's explanation
  const eggIn = springU(U(t), U(g.tEgg), SPRING.bouncy), crack = prog(t, g.tCat - 0.1, g.tCat + 0.7);
  if (t > g.tEgg && crack < 1) {
    const [ex, ey] = bfOnLeaf(G.leafA, 0.64, -6 * sc);
    const wig = bump(t, g.tCat - 0.45, 0.35) * Math.sin(t * 30) * 0.3;
    ctx.save(); ctx.translate(ex, ey); ctx.scale(eggIn, eggIn); bfEgg(ctx, 0, 0, 19 * sc, { crack, rot: G.leafA.a + wig }); ctx.restore();
  }
  // caterpillar: hatches, munches the leaf and grows, then crawls up to the twig
  const tMove0 = g.tSlept - 0.5, tMove1 = g.tChrys - 0.45, tTurn1 = g.tChrys + 0.1;
  if (t > g.tCat && t < tTurn1) {
    const grow = lerp(0.7, 1.3, E.inOutSine(prog(t, g.tCat, g.tSlept))) * sc;
    const hatch = springU(U(t), U(g.tCat), SPRING.bouncy);
    const p = lerp(0.42, 0.6, E.inOutSine(prog(t, g.tMunch - 0.3, g.tSlept - 0.6)));
    let [cx, cy] = bfOnLeaf(G.leafA, p, -3 * sc), rot = G.leafA.a, dir = 1;
    const mv = E.inOutSine(prog(t, tMove0, tMove1));
    if (mv > 0) {   // leaf -> up the stem -> along the twig
      const pts = [[cx, cy], [G.bx + 14 * sc, G.gy - 0.6 * G.Hh], [G.twig0[0] - 6 * sc, G.twig0[1] - 16 * sc], [G.hang[0], G.hang[1] - 22 * sc]];
      const f = mv * 3, i = Math.min(2, Math.floor(f)), k = f - i;
      cx = lerp(pts[i][0], pts[i + 1][0], k); cy = lerp(pts[i][1], pts[i + 1][1], k);
      rot = mv < 0.66 ? lerp(G.leafA.a, -Math.PI / 2, clamp(mv * 3)) : 0.2; dir = mv < 0.66 ? 1 : -1; if (mv >= 0.66) rot = -0.15;
    }
    const fade = 1 - prog(t, tMove1, tTurn1);
    ctx.save(); ctx.globalAlpha *= fade;
    bfCat(ctx, cx, cy, grow * Math.min(1, hatch) * (1 - 0.4 * prog(t, tMove1, tTurn1)), { t, n, dir, rot, munch: bump(t, (g.tMunch + g.tSlept) / 2, (g.tSlept - g.tMunch) / 2 + 0.3), crawl: mv > 0 && mv < 1 ? 1 : 0.3, happy: t < g.tMunch ? 1 : 0, blink: ((t + 0.7) % 3.1) < 0.13 ? 1 : 0 });
    ctx.restore();
  }
  // chrysalis hanging from the twig; wiggles and opens when the butterfly's verse begins
  if (t > tMove1) {
    const k = springU(U(t), U(tMove1), SPRING.bouncy), em = prog(t, g.tOpen, g.tOpen + 0.3);
    const gone = prog(t, g.tArrive + 2, g.tArrive + 4);
    if (gone < 1) { ctx.save(); ctx.globalAlpha *= 1 - gone; bfChrys(ctx, G.hang[0], G.hang[1], 1.2 * sc * Math.max(0, k), { t, n, shake: bump(t, g.tOpen - 0.5, 0.5), empty: em }); ctx.restore(); }
  }
  ctx.restore();
}
function bfFore(ctx, t, u, pan) {   // the new butterfly coming out of the chrysalis, then flying over to Little Butterfly ("that was you!")
  if (KEY !== 'butterfly') return;
  const G = bfGeo(), g = BF_T();
  if (t < g.tOpen || t > g.tArrive + 0.2) return;
  const sc = G.sc, [hx, hy] = [G.hang[0], G.hang[1] + 104 * 1.2 * sc];
  const tgt = [APOS[0], APOS[1] - 150 * ASC - 46 * ASC];
  const k = E.outBack(prog(t, g.tOpen, g.tOpen + 0.7)), unfold = prog(t, g.tOpen + 0.3, g.tOpen + 1.3);
  const fl = E.inOutSine(prog(t, g.tFly - 0.1, g.tArrive));
  const cx = lerp(lerp(hx, (hx + tgt[0]) / 2, fl), lerp((hx + tgt[0]) / 2, tgt[0], fl), fl);
  const top = Math.min(hy, tgt[1]) - (M.FORMAT.portrait ? 260 : 220);
  const cy = lerp(lerp(hy, top, fl), lerp(top, tgt[1], fl), fl);
  const s = 0.38 * sc * k * (1 - 0.5 * fl);
  ctx.save(); ctx.globalAlpha = 1 - prog(t, g.tArrive - 0.5, g.tArrive);
  butterfly(ctx, cx, cy + 156 * s, s, { t, sleep: 1 - unfold, wave: 0.9, land: 0, blink: ((t + 0.2) % 2.9) < 0.13 ? 1 : 0, night: nightK(t) });
  ctx.restore();
  const sp = bump(t, g.tArrive, 0.5);
  if (sp > 0.01) for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + t; const r = 60 + 90 * prog(t, g.tArrive - 0.5, g.tArrive + 0.5); star5(ctx, tgt[0] + Math.cos(a) * r, tgt[1] + Math.sin(a) * r * 0.7, 12 * sp, '#FFD84A', t + j); }
}
function bfSky(ctx, t, u, pan) {   // thought bubble for the guess, explaining labels, and the cycle row in the first chorus
  if (!T.kara2) return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, g = BF_T(), a2 = bfA2();
  // the guess: an egg cracks and a butterfly pops out with wings already on (thought bubble)
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R] = BF_BUBBLE(), r = R * q;
      const tail = P ? [[820, 1330, 13], [790, 1250, 20]] : [[1590, 600, 12], [1590, 535, 18]];
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tail) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 120, pop = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.save(); ctx.translate(bx, by + 40 * cs); ctx.scale(cs, cs);
      // cracked egg below, a winged baby butterfly popping up out of it
      butterfly(ctx, 0, -18 - 14 * pop, 0.34, { t, wave: 0.8, land: 1, happy: 1, blink: 0, open: 0.4 });
      for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 26, 0); ctx.rotate(d * 0.25);
        aShape(ctx, () => { ctx.moveTo(-28, -16); ctx.lineTo(-14, -30); ctx.lineTo(0, -18); ctx.lineTo(14, -32); ctx.lineTo(28, -16); ctx.ellipse(0, -16, 28, 30, 0, 0, Math.PI); ctx.closePath(); }, '#FFF4D2', 4); ctx.restore(); }
      ctx.restore();
      for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.66 + 0.1 * (j % 2)), by - r * (0.3 - 0.36 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
      otext(ctx, '?', bx + r * 0.62, by - r * 0.52, 44 * cs, '#FFD84A');
      ctx.restore();
    }
  }
  if (t >= a2) return;
  const [lx, ly] = BF_LABEL(), fs = P ? 72 : 64, A2 = T.animal2 || { t0: g.tOpen - 0.5, t1: g.tOpen + 8 }, AL = T.all || { t0: A2.t1 + 2 };
  ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = 1 - prog(t, a2 - 1.2, a2);
  const seg = (t0, t1, word, col, sub) => { if (t < t0 - 0.05 || t > t1 + 0.4) return; ctx.save(); ctx.globalAlpha *= 1 - prog(t, t1, t1 + 0.4); label(ctx, u, U(t0) + 0.1, lx, ly, word, fs, col, sub); ctx.restore(); };
  seg(g.tEgg + 0.2, g.tCat - 0.1, 'EGG', '#FFF4D2', 'everything starts tiny');
  seg(g.tCat, g.tChrys - 0.35, 'CATERPILLAR', '#B8EB74', 'munch, munch... it grows!');
  seg(g.tChrys, g.tOpen + 0.2, 'CHRYSALIS', '#9BE7FF', 'a long, cozy sleep');
  seg(g.tOpen + 0.5, AL.t0 - 0.3, 'BUTTERFLY!', '#FFB347', 'hello, wings!');
  // the whole life cycle as a row of four badges, popping in on the chorus words
  const [rx, ry, sp, br] = BF_ROW(), out = prog(t, a2 - 1.2, a2);
  if (t > g.row[0] - 0.3) {
    for (let i = 0; i < 4; i++) {
      const k = springU(u, U(g.row[i]), SPRING.bouncy); if (k <= 0.01) continue;
      const x = rx + (i - 1.5) * sp, y = ry + 6 * Math.sin(t * 2 + i);
      if (i > 0) { const ak = clamp(k); ctx.save(); ctx.globalAlpha *= ak; const x0 = x - sp + br + 8, x1 = x - br - 8; ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, ry); ctx.lineTo(x1, ry); ctx.moveTo(x1 - 10, ry - 9); ctx.lineTo(x1, ry); ctx.lineTo(x1 - 10, ry + 9); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      aShape(ctx, () => ctx.arc(0, 0, br, 0, TAU), 'rgba(255,255,255,0.92)', 5);
      const bs = br / 48;
      if (i === 0) bfEgg(ctx, 0, 18 * bs, 17 * bs, { blink: 1 });
      if (i === 1) bfCat(ctx, 34 * bs, 14 * bs, 0.52 * bs, { t, crawl: 1, happy: 1 });
      if (i === 2) bfChrys(ctx, 0, -40 * bs, 0.62 * bs, { t });
      if (i === 3) butterfly(ctx, 0, 30 * bs, 0.24 * bs, { t, wave: 0.5, land: 1, happy: 1 });
      ctx.restore();
    }
  }
  ctx.restore();
}
// ---------------------------------------------------------------- turtle: slow and steady by the pond
const TU_POND = () => (M.FORMAT.portrait ? [915, 1832, 155, 36] : [1705, 992, 235, 54]);   // centre x, y, rx, ry
const TU_FLOWER = () => (M.FORMAT.portrait ? [540, 1552] : [985, 905]);                  // stem base
const TU_BUG = () => (M.FORMAT.portrait ? [455, 1580] : [895, 968]);                      // the stone the ladybug comes out from
const TU_TREE = () => (M.FORMAT.portrait ? [955, 1185, 100, 1515] : [1765, 520, 120, 870]);   // canopy x, y, radius, ground y
const TU_DRAGON = () => (M.FORMAT.portrait ? [930, 1420] : [1720, 760]);
const TU_LABEL = () => (M.FORMAT.portrait ? [540, 790] : [860, 560]);
const TU_BUBBLE = () => (M.FORMAT.portrait ? [500, 1140, 130, [[625, 1425, 13], [575, 1325, 20]]] : [1480, 430, 120, [[1300, 650, 12], [1365, 572, 18]]]);
let _tut = null;
function TU_T() {   // when the key words are sung
  if (_tut) return _tut;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const A1 = T.animal1 || { t0: 30, t1: 38 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16, lines: [] }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const tShell = f('kara2', /^shell/i) ?? K2.t0 + 0.8;
  const tSafe = f('kara2', /^safe/i) ?? tShell + 1;
  const tOut = K2.lines && K2.lines[1] ? K2.lines[1].t0 - 0.15 : tSafe + 1.6;
  const tTime = f('kara2', /^time/i) ?? tOut + 1;
  const tWalk = f('kara2', /^walk/i) ?? K2.t1 - 1;
  const tOne = f('animal2', /^one/i) ?? A2.t0 + 1.6, tTwo = f('animal2', /^two/i) ?? tOne + 0.7, tThree = f('animal2', /^three/i) ?? tTwo + 0.7;
  const tSee = f('animal2', /^see/i) ?? A2.t1 - 3;
  const tFlower = f('animal2', /^flower/i) ?? tSee + 0.6, tBug = f('animal2', /^bug/i) ?? tFlower + 0.8, tTree = f('animal2', /^tree/i) ?? tBug + 0.8;
  return (_tut = { tShell, tSafe, tOut, tTime, tWalk, tOne, tTwo, tThree, tSee, tFlower, tBug, tTree });
}
function tuWalk(t) {
  const g = TU_T();
  return clamp(Math.max(prog(t, g.tWalk - 0.2, g.tWalk + 0.2) * (1 - prog(t, g.tWalk + 1.4, g.tWalk + 1.9)),
    hopOn([{ t0: g.tOne }, { t0: g.tTwo }, { t0: g.tThree }], t, 0.75), 0.8 * hopOn(allWords(/^step/i), t, 0.9)));
}
function tuDx(t) { const g = TU_T(); return -24 * (prog(t, g.tOne - 0.05, g.tOne + 0.55) + prog(t, g.tTwo - 0.05, g.tTwo + 0.55) + prog(t, g.tThree - 0.05, g.tThree + 0.55)); }
function tuHide(t) { const g = TU_T(); return E.inOutSine(prog(t, g.tShell + 0.25, g.tShell + 0.65)) * (1 - E.inOutSine(prog(t, g.tOut - 0.1, g.tOut + 0.3))); }
const tuA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
function tuHouse(ctx, s) {   // the turtle's "heavy house" guess: a shell-shaped house with a door and a window, base at y = 0
  ctx.save(); ctx.scale(s, s);
  aShape(ctx, () => { ctx.moveTo(-60, 0); ctx.bezierCurveTo(-60, -52, -32, -74, 0, -74); ctx.bezierCurveTo(32, -74, 60, -52, 60, 0); ctx.closePath(); }, '#4FA65C', 4);
  ctx.fillStyle = '#7DC867'; for (const [x, y, r] of [[0, -50, 14], [-34, -24, 12], [34, -24, 12]]) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.82); } ctx.closePath(); ctx.fill(); }
  aShape(ctx, () => ctx.roundRect(-12, -30, 24, 30, [12, 12, 0, 0]), '#B5794A', 3);
  aShape(ctx, () => ctx.rect(14, -50, 16, 14), '#FFE59A', 3);
  aShape(ctx, () => ctx.roundRect(-66, -6, 132, 10, 5), '#F2D27A', 3);
  ctx.restore();
}
function tuMouse(ctx, s, t) {   // a tiny grey mouse sitting up
  ctx.save(); ctx.scale(s, s);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, -6); ctx.quadraticCurveTo(34, -4, 30, -22 + 3 * Math.sin(t * 4)); ctx.stroke();
  aShape(ctx, () => ctx.ellipse(0, -16, 16, 17, 0, 0, TAU), '#C9C4D6', 3);
  for (const d of [-1, 1]) { aShape(ctx, () => ctx.arc(d * 11, -44, 8, 0, TAU), '#C9C4D6', 3); ctx.fillStyle = '#FFB3C7'; ctx.beginPath(); ctx.arc(d * 11, -44, 4, 0, TAU); ctx.fill(); }
  aShape(ctx, () => ctx.arc(0, -34, 13, 0, TAU), '#C9C4D6', 3);
  ctx.fillStyle = A_INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 5, -36, 2.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FF8FAE'; ctx.beginPath(); ctx.arc(0, -30, 2.6, 0, TAU); ctx.fill();
  ctx.restore();
}
function tuLadybug(ctx, x, y, r, rot, n, sleep) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  aShape(ctx, () => ctx.arc(-r * 0.9, 0, r * 0.5, 0, TAU), A_INK, 2);
  aShape(ctx, () => ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU), mixh('#E8403C', '#A0507A', n * 0.5), 3);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.fillStyle = A_INK; for (const [dx, dy] of [[-0.3, -0.4], [0.35, -0.35], [-0.2, 0.42], [0.4, 0.38]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.17, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFFFFF'; if (sleep < 0.5) { ctx.beginPath(); ctx.arc(-r * 1.05, -r * 0.18, r * 0.13, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function tuGround(ctx, t, n) {   // (inside ground's pan translate) the pond with lily pads and reeds, the stone, the flower bud that opens, the ladybug
  if (KEY !== 'turtle') return;
  const P = M.FORMAT.portrait, g = TU_T();
  // the pond
  const [px, py, rx, ry] = TU_POND();
  aShape(ctx, () => ctx.ellipse(px, py, rx + 14, ry + 10, 0, 0, TAU), mixh('#C9B27A', '#4A4670', n * 0.7), 5);
  const wg = ctx.createLinearGradient(0, py - ry, 0, py + ry); wg.addColorStop(0, mixh('#7FD6F0', '#22306E', n)); wg.addColorStop(1, mixh('#4FB3D9', '#18225A', n));
  aShape(ctx, () => ctx.ellipse(px, py + 3, rx, ry, 0, 0, TAU), wg, 4);
  ctx.save(); ctx.beginPath(); ctx.ellipse(px, py + 3, rx - 3, ry - 3, 0, 0, TAU); ctx.clip();
  ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - n)})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const lx = px + (hash01(i, 701) - 0.5) * rx * 1.4 + 14 * Math.sin(t * 0.8 + i), ly = py - ry * 0.5 + hash01(i, 702) * ry * 1.1; ctx.beginPath(); ctx.moveTo(lx - 22, ly); ctx.lineTo(lx + 22, ly); ctx.stroke(); }
  if (n > 0.05) for (let i = 0; i < 9; i++) { ctx.globalAlpha = n * (0.4 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.3))); star5(ctx, px + (hash01(i, 711) - 0.5) * rx * 1.7, py - ry * 0.6 + hash01(i, 712) * ry * 1.3, 4 + 3 * hash01(i, 713), '#FFF4C7', i); }
  ctx.globalAlpha = 1; ctx.restore();
  // lily pads, one with a pink flower
  for (const [dx, dy, r, fl] of [[-0.45, 0.1, 30, false], [0.3, -0.25, 26, true], [0.55, 0.35, 22, false]]) {
    const lx = px + dx * rx, ly = py + dy * ry + 2 * Math.sin(t * 1.4 + dx * 5);
    aShape(ctx, () => { ctx.ellipse(lx, ly, r, r * 0.42, 0, 0.25, TAU - 0.25); ctx.lineTo(lx, ly); ctx.closePath(); }, mixh('#4FBF5E', '#2E6A63', n * 0.6), 3);
    if (fl) { ctx.fillStyle = mixh('#FF9FC8', '#B07AB0', n * 0.5); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ctx.beginPath(); ctx.ellipse(lx + Math.cos(a) * 8, ly - 6 + Math.sin(a) * 4, 7, 4.5, a, 0, TAU); ctx.fill(); } ctx.fillStyle = '#FFE36B'; ctx.beginPath(); ctx.arc(lx, ly - 6, 4.5, 0, TAU); ctx.fill(); }
  }
  // reeds / cattails at the back edge of the pond
  for (let i = 0; i < 5; i++) {
    const rx0 = px + rx * (0.55 + 0.11 * i) * (i % 2 ? 1 : 0.96), ry0 = py - ry * 0.35 + i * 4, h = (P ? 90 : 110) + 22 * hash01(i, 721), sw = 0.05 * Math.sin(t * 1.6 + i);
    ctx.save(); ctx.translate(rx0, ry0); ctx.rotate(sw);
    ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
    ctx.strokeStyle = mixh('#5DB55A', '#2E5A6E', n * 0.6); ctx.lineWidth = 4; ctx.stroke();
    if (i % 2 === 0) aShape(ctx, () => ctx.roundRect(-8, -h - 14, 16, 34, 8), mixh('#9A6038', '#4A3B5E', n * 0.6), 3);
    ctx.restore();
  }
  // the flower by the path: a closed bud that opens on "flowers", closes again for the night
  const [fx, fy] = TU_FLOWER(), fs = P ? 0.9 : 1, open = clamp(E.outBack(prog(t, g.tFlower - 0.15, g.tFlower + 0.9))) * (1 - E.inOutSine(T.outro ? prog(t, T.outro.t0 - 1, T.end + 1) : 0));
  ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs); ctx.rotate(0.04 * Math.sin(t * 1.8));
  ctx.strokeStyle = A_INK; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, -40, 0, -76); ctx.stroke();
  ctx.strokeStyle = mixh('#5DB55A', '#2E5A6E', n * 0.6); ctx.lineWidth = 5; ctx.stroke();
  for (const d of [-1, 1]) aShape(ctx, () => { ctx.ellipse(d * 16, -26 - d * 6, 16, 7, d * -0.5, 0, TAU); }, mixh('#6CCB5F', '#2E6A63', n * 0.6), 3);
  ctx.translate(0, -80);
  const pet = mixh('#FF8FB1', '#B07AB0', n * 0.5);
  if (open > 0.02) { for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3; ctx.save(); ctx.rotate(a); ctx.scale(Math.max(0.05, open), Math.max(0.05, open)); aShape(ctx, () => ctx.ellipse(0, -22, 13, 20, 0, 0, TAU), pet, 3); ctx.restore(); } aShape(ctx, () => ctx.arc(0, 0, 12 * Math.max(0.6, open), 0, TAU), mixh('#FFD84A', '#C9A85A', n * 0.4), 3); if (open > 0.6) { ctx.save(); ctx.translate(0, 2); cuteFace(ctx, 8, { happy: 1 }); ctx.restore(); } }
  if (open < 0.6) { ctx.save(); ctx.globalAlpha = 1 - prog(open, 0.2, 0.6); aShape(ctx, () => { ctx.moveTo(0, 14); ctx.quadraticCurveTo(-18, 0, 0, -26); ctx.quadraticCurveTo(18, 0, 0, 14); }, pet, 4); ctx.restore(); }
  ctx.restore();
  const sp = bump(t, g.tFlower + 0.5, 0.6);
  if (sp > 0.02) for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * 0.6; star5(ctx, fx + Math.cos(a) * 70 * fs, fy - 80 * fs + Math.sin(a) * 60 * fs, 10 * sp, '#FFD84A', t + j); }
  // the stone, and the ladybug that crawls out on "bugs" (and sleeps on it at night)
  const [bx, by] = TU_BUG(), bs = P ? 0.85 : 1;
  aShape(ctx, () => ctx.ellipse(bx, by, 54 * bs, 28 * bs, 0, Math.PI, TAU), mixh('#B8B4C8', '#5A5878', n * 0.6), 4);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx - 56 * bs, by); ctx.lineTo(bx + 56 * bs, by); ctx.stroke();
  const ck = prog(t, g.tBug - 0.1, g.tBug + 1.2);
  if (ck > 0) {
    const sleepK = nightK(t) > 0.7 ? 1 : 0, cr = E.outCubic(ck), wob = 0.15 * Math.sin(t * 9) * (1 - sleepK);
    tuLadybug(ctx, bx + lerp(50, -6, cr) * bs, by - lerp(6, 34, cr) * bs, 19 * bs, -0.2 + wob, n, sleepK);
  }
}
function tuLabel(ctx, u, u0, x, y, s, size, col, sub) {   // like label(), but keeps the caller's fade (globalAlpha) for the small line too
  const k = springU(u, u0, SPRING.bouncy); if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); otext(ctx, s, 0, 0, size, col); ctx.restore();
  if (sub) { ctx.save(); ctx.globalAlpha *= Math.min(1, k); text(ctx, sub, x, y + size * 0.62, font(34, 800, UI), C.cyan, 'center', 3); ctx.restore(); }
}
function tuSky(ctx, t, u, pan) {   // the tree (sparkles on "tree"), the thought bubble with the guess, and the explaining labels
  if (KEY !== 'turtle') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t), g = TU_T(), a2 = tuA2();
  // the tree behind the pond
  const [tx, ty, R, gy] = TU_TREE(), dim = (c) => mixh(c, '#2E3C6E', n * 0.6), jig = 0.04 * bump(t, g.tTree + 0.25, 0.5) * Math.sin(t * 18);
  ctx.save(); ctx.translate(0, dy);
  aShape(ctx, () => { ctx.moveTo(tx - 30, gy + 14); ctx.quadraticCurveTo(tx - 16, ty + R * 0.6, tx - 14, ty + 10); ctx.lineTo(tx + 14, ty + 10); ctx.quadraticCurveTo(tx + 16, ty + R * 0.6, tx + 30, gy + 14); ctx.closePath(); }, dim('#8A5A3C'), 5);
  ctx.save(); ctx.translate(tx, ty + R); ctx.rotate(jig); ctx.translate(-tx, -ty - R);
  for (const [dx, dyy, r, c] of [[-0.55, 0.15, 0.6, '#5DB55A'], [0.55, 0.12, 0.6, '#5DB55A'], [0, -0.3, 0.72, '#6CC760'], [-0.25, 0.3, 0.55, '#4FA650'], [0.3, 0.32, 0.55, '#4FA650']]) aShape(ctx, () => ctx.arc(tx + dx * R, ty + dyy * R, r * R, 0, TAU), dim(c), 5);
  const bl = clamp(E.outBack(prog(t, g.tTree, g.tTree + 0.7)));   // blossoms pop on "tree"
  if (bl > 0.01) for (let i = 0; i < 7; i++) { const a = hash01(i, 731) * TAU, r = R * 0.75 * Math.sqrt(hash01(i, 732)); ctx.save(); ctx.translate(tx + Math.cos(a) * r, ty + Math.sin(a) * r * 0.8); ctx.scale(bl, bl); ctx.fillStyle = dim('#FFB3C7'); for (let k = 0; k < 5; k++) { const b = k * TAU / 5; ctx.beginPath(); ctx.arc(Math.cos(b) * 6, Math.sin(b) * 6, 5, 0, TAU); ctx.fill(); } ctx.fillStyle = dim('#FFE36B'); ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
  const ts = bump(t, g.tTree + 0.5, 0.6);
  if (ts > 0.02) for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + t; star5(ctx, tx + Math.cos(a) * R * 1.25, ty + Math.sin(a) * R * 1.05, 11 * ts, '#FFD84A', t + j); }
  ctx.restore();
  if (!T.kara2) return;
  // the turtle's guess: "my shell is a heavy house, heavier than a tiny mouse!" (a see-saw in a thought bubble)
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = TU_BUBBLE(), r = R0 * q;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 120, tm = wordsIn('animal1', /^mouse/i)[0], tilt = 0.12 + 0.12 * prog(t, tm ? tm.t0 - 0.2 : T.animal1.t1 - 1, tm ? tm.t0 + 0.4 : T.animal1.t1) + 0.03 * Math.sin(t * 3);
      ctx.save(); ctx.translate(bx, by + 40 * cs); ctx.scale(cs, cs);
      aShape(ctx, () => { ctx.moveTo(-18, 22); ctx.lineTo(0, -6); ctx.lineTo(18, 22); ctx.closePath(); }, '#B5794A', 4);
      ctx.rotate(tilt);
      aShape(ctx, () => ctx.roundRect(-112, -12, 224, 12, 5), '#E0A868', 4);
      ctx.save(); ctx.translate(58, -12); ctx.rotate(-tilt); tuHouse(ctx, 0.8); ctx.restore();
      ctx.save(); ctx.translate(-80, -12); ctx.rotate(-tilt); tuMouse(ctx, 1.15, t); ctx.restore();
      ctx.restore();
      for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.62 + 0.12 * (j % 2)), by - r * (0.25 - 0.3 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
      ctx.restore();
    }
  }
  // words that explain it, in the clear space between Kara and the pond; gone before the last chorus
  if (t < a2) {
    const [lx, ly] = TU_LABEL(), fs = P ? 72 : 64, A2 = T.animal2 || { t0: g.tTime + 3, t1: g.tTime + 11 }, AL = T.all || { t0: A2.t1 + 2 };
    const fade = 1 - prog(t, Math.min(a2, AL.t0 + 15) - 1.2, Math.min(a2, AL.t0 + 15)); if (fade <= 0.01) return;
    ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = fade;
    const s1 = 1 - prog(t, g.tOut - 0.1, g.tOut + 0.3);
    if (s1 > 0.01) { ctx.save(); ctx.globalAlpha *= s1; tuLabel(ctx, u, U(g.tShell) + 0.1, lx, ly, 'STRONG SHELL', fs, '#A6E77A', 'a safe little house'); ctx.restore(); }
    const s2 = 1 - prog(t, A2.t0 - 0.3, A2.t0 + 0.2);
    if (t > g.tOut - 0.1 && s2 > 0.01) { ctx.save(); ctx.globalAlpha *= s2; tuLabel(ctx, u, U(g.tOut) + 0.15, lx, ly, 'NO NEED TO RUSH', fs, '#FFD84A', 'take your time'); ctx.restore(); }
    const s3 = 1 - prog(t, g.tSee - 0.3, g.tSee + 0.2);
    if (t > A2.t0 - 0.3 && s3 > 0.01) { ctx.save(); ctx.globalAlpha *= s3; tuLabel(ctx, u, U(A2.t0) + 0.1, lx, ly, 'SLOW AND STEADY', fs, '#9BE7FF', 'one step at a time'); ctx.restore(); }
    if (t > g.tSee - 0.3) tuLabel(ctx, u, U(g.tSee) + 0.1, lx, ly, 'LOTS TO SEE!', fs, '#FFB3C7', 'flowers, bugs and trees');
    ctx.restore();
  }
}
const TU_FLIES = Array.from({ length: 10 }, (_, i) => [hash01(i, 741), hash01(i, 742), hash01(i, 743) * TAU, 0.6 + 0.6 * hash01(i, 744)]);
function tuFore(ctx, t, u, pan) {   // shield sparkles while the turtle hides, the 1-2-3 step numbers, the dragonfly, fireflies at night
  if (KEY !== 'turtle') return;
  const P = M.FORMAT.portrait, g = TU_T(), dy = pan * H * 0.9, n = nightK(t);
  if (dy > H) return;
  ctx.save(); ctx.translate(0, dy);
  const [ax, ay] = APOS, cx = ax + tuDx(t) * ASC, cy = ay - 110 * ASC;
  // safe inside the shell: a ring of little stars circles it
  const hk = tuHide(t);
  if (hk > 0.02) {
    ctx.save(); ctx.globalAlpha = hk;
    const gl = ctx.createRadialGradient(cx, cy, 40 * ASC, cx, cy, 230 * ASC); gl.addColorStop(0, 'rgba(255,250,210,0)'); gl.addColorStop(0.7, 'rgba(255,250,210,0.28)'); gl.addColorStop(1, 'rgba(255,250,210,0)');
    ctx.fillStyle = gl; ctx.fillRect(cx - 240 * ASC, cy - 240 * ASC, 480 * ASC, 480 * ASC);
    for (let j = 0; j < 7; j++) { const a = j * TAU / 7 + t * 1.6; star5(ctx, cx + Math.cos(a) * 200 * ASC, cy + Math.sin(a) * 130 * ASC, (P ? 11 : 13) * (0.8 + 0.3 * Math.sin(t * 6 + j)), '#FFD84A', t + j); }
    ctx.restore();
  }
  // "one, two, three": a number pops over the shell with each step
  const nums = [g.tOne, g.tTwo, g.tThree], A2e = T.animal2 ? T.animal2.t1 : g.tTree + 1;
  nums.forEach((t0, i) => {
    const k = springU(u, U(t0), SPRING.bouncy) * (1 - prog(t, g.tSee - 0.2, g.tSee + 0.4)); if (k <= 0.01) return;
    ctx.save(); ctx.translate(cx + (i - 1) * 105 * ASC, ay - (P ? 300 : 320) * ASC - 12 * Math.sin(t * 3 + i) - (1 - Math.min(1, k)) * 30); ctx.scale(k, k);
    otext(ctx, String(i + 1), 0, 0, P ? 76 : 84, ['#FFD84A', '#9BE7FF', '#FFB3C7'][i]); ctx.restore();
  });
  // a dragonfly zips in on "bugs" and hovers over the pond until dusk
  const AL0 = T.all ? T.all.t0 : g.tTree + 10, dk = prog(t, g.tBug - 0.1, g.tBug + 0.8) * (1 - prog(t, AL0 + 2, AL0 + 4));
  if (dk > 0.01) {
    const [dx0, dy0] = TU_DRAGON(), zx = dx0 + 60 * Math.sin(t * 0.9) + (1 - E.outCubic(dk)) * 400, zy = dy0 + 18 * Math.sin(t * 2.3), s = P ? 0.85 : 1;
    ctx.save(); ctx.globalAlpha = Math.min(1, dk * 1.5); ctx.translate(zx, zy); ctx.scale(s, s);
    for (const [wy, d] of [[-4, 1], [6, 1], [-4, -1], [6, -1]]) { ctx.save(); ctx.translate(-4, 0); ctx.rotate(d * (1.15 + 0.35 * Math.sin(t * 40 + wy)) + (wy > 0 ? d * 0.4 : 0)); aShape(ctx, () => ctx.ellipse(0, -26, 9, 26, 0, 0, TAU), 'rgba(220,245,255,0.8)', 2.5); ctx.restore(); }
    aShape(ctx, () => ctx.roundRect(-4, -5, 64, 10, 5), '#5AB8E8', 3);
    aShape(ctx, () => ctx.arc(-12, 0, 12, 0, TAU), '#4FA0D8', 3);
    ctx.fillStyle = A_INK; ctx.beginPath(); ctx.arc(-17, -4, 3, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // fireflies around the pond at night
  if (n > 0.3) {
    const [px, py, rx] = TU_POND(), a = prog(n, 0.3, 0.8) * (1 - 0.5 * prog(t, PAN0 + 2, PAN0 + 4));
    for (const [hx, hy, ph, sp] of TU_FLIES) {
      const fx = px + (hx - 0.6) * rx * 3.2 + 40 * Math.sin(t * 0.5 * sp + ph), fy = py - 60 - hy * (P ? 260 : 300) + 25 * Math.sin(t * 0.8 * sp + ph * 2);
      const gl = a * (0.5 + 0.5 * Math.sin(t * 3 * sp + ph));
      ctx.save(); ctx.translate(fx, fy); aGlow(ctx, 10, '255,240,120', 0.8 * gl); ctx.fillStyle = `rgba(255,250,190,${gl})`; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- kitten2: Little Kitty and the Dreams
const KD_BUB = () => (M.FORMAT.portrait ? [[285, 1140, 88], [545, 1020, 92], [810, 1125, 88], [545, 765, 84]] : [[1110, 545, 78], [1395, 450, 84], [1690, 540, 78], [830, 480, 74]]);   // yarn, sun, bird, star: x, y, r
const KD_FAIRY = () => (M.FORMAT.portrait ? [560, 1110, 135, [[690, 1360, 13], [640, 1270, 20]]] : [1460, 430, 122, [[1440, 640, 12], [1450, 568, 18]]]);
const KD_LABEL = () => (M.FORMAT.portrait ? [540, 790] : [800, 580]);
let _kdt = null;
function KD_T() {   // when the key words are sung
  if (_kdt) return _kdt;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const A1 = T.animal1 || { t0: 34, t1: 44 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16, lines: [] }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 }, AL = T.all || { t0: A2.t1 + 4, t1: A2.t1 + 24 };
  const tFairy = f('animal1', /^fairy/i) ?? A1.t0 + 1;
  const tPaint = f('animal1', /^paint/i) ?? tFairy + 1;
  const tPict = f('kara2', /^picture/i) ?? K2.t0 + 0.8;
  const tStory = f('kara2', /^stor/i) ?? (K2.lines && K2.lines[1] ? K2.lines[1].t0 : tPict + 4);
  const tString = f('animal2', /^string/i) ?? A2.t0 + 2;
  const tSun = Math.max(f('animal2', /^sun/i) ?? tString + 2, tString + 0.6);
  const tBird = Math.max(f('animal2', /^bird/i) ?? tSun + 1.5, tSun + 0.6);
  const tStar = f('all', /^stars?\b/i) ?? AL.t0 + 4;
  const a2 = (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
  return (_kdt = { tFairy, tPaint, tPict, tStory, tString, tSun, tBird, tStar, a2, A2, AL });
}
function kdCushion(ctx, t, n) {   // (inside ground's pan translate) the kitty's round purple cushion
  const [ax, ay] = APOS, s = ASC;
  ctx.save(); ctx.translate(ax, ay + 8 * s); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,20,60,0.18)'; ctx.beginPath(); ctx.ellipse(0, 34, 170, 22, 0, 0, TAU); ctx.fill();
  aShape(ctx, () => ctx.ellipse(0, 6, 160, 38, 0, 0, TAU), mixh('#B58CF0', '#6E5CB8', n * 0.6), 6);
  aShape(ctx, () => ctx.ellipse(0, -4, 140, 24, 0, 0, TAU), mixh('#CDB0FF', '#8574CC', n * 0.6), 0.01);
  for (const d of [-1, 1]) aShape(ctx, () => { ctx.moveTo(d * 156, 0); ctx.lineTo(d * 182, -14); ctx.lineTo(d * 178, 14); ctx.closePath(); }, mixh('#FFD166', '#C9A85E', n * 0.5), 4);
  ctx.restore();
}
function kdYarn(ctx, r, t) {   // a red ball of yarn with a loose string
  aShape(ctx, () => ctx.arc(0, 0, r, 0, TAU), '#FF6B7A', 4);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.strokeStyle = '#C93B55'; ctx.lineWidth = Math.max(1.5, r * 0.09);
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * r * 0.34, 0, r * 0.25, r * 1.1, 0.5, 0, TAU); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#FF6B7A'; ctx.lineWidth = Math.max(2, r * 0.1); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.7, r * 0.7); ctx.bezierCurveTo(r * 1.3, r * 1.0, r * 0.6 + 6 * Math.sin(t * 2), r * 1.5, r * 1.3, r * 1.6); ctx.stroke();
}
function kdBird(ctx, r, t) {   // a little round blue bird singing, with notes
  const fl = Math.sin(t * 9);
  ctx.save(); ctx.scale(r / 50, r / 50);
  aShape(ctx, () => ctx.ellipse(0, 6, 46, 40, 0, 0, TAU), '#6EC6FF', 4);
  aShape(ctx, () => ctx.ellipse(6, 20, 26, 18, 0, 0, TAU), '#E8F7FF', 0.01);
  ctx.save(); ctx.translate(18, 0); ctx.rotate(-0.4 - 0.4 * fl); aShape(ctx, () => ctx.ellipse(14, 0, 24, 12, 0.2, 0, TAU), '#3FA4E8', 4); ctx.restore();
  aShape(ctx, () => { ctx.moveTo(-42, -8); ctx.lineTo(-64, -2 - 4 * Math.abs(fl)); ctx.lineTo(-42, 6); ctx.closePath(); }, '#FFB347', 3);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-22, -10, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,120,150,0.5)'; ctx.beginPath(); ctx.ellipse(-14, 6, 7, 4, 0, 0, TAU); ctx.fill();
  ctx.restore();
  for (let j = 0; j < 2; j++) { const p = (t * 0.6 + j * 0.5) % 1, nx = -r * 0.75 - p * r * 0.4, ny = -r * 0.3 - p * r * 0.7, ns = r * 0.12; ctx.save(); ctx.globalAlpha *= Math.sin(Math.PI * p); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2, ns * 0.35); ctx.beginPath(); ctx.ellipse(nx, ny, ns, ns * 0.75, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(nx + ns * 0.85, ny); ctx.lineTo(nx + ns * 0.85, ny - ns * 3); ctx.quadraticCurveTo(nx + ns * 2, ny - ns * 2.4, nx + ns * 1.8, ny - ns * 1.6); ctx.stroke(); ctx.restore(); }
}
function kdDream(ctx, i, x, y, r, t, a) {   // one dream bubble: soft glowing glass, the dream picture inside
  if (a <= 0.01 || r < 6) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.35); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.6, 'rgba(225,215,255,0.5)'); g.addColorStop(1, 'rgba(200,180,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(240,235,255,0.55)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 3, 0, TAU); ctx.clip(); ctx.translate(x, y + r * 0.04 * Math.sin(t * 2 + i));
  if (i === 0) kdYarn(ctx, r * 0.5, t);
  if (i === 1) sun(ctx, 0, 0, r * 0.42, { t, happy: 1 });
  if (i === 2) kdBird(ctx, r * 0.5, t);
  if (i === 3) { star5(ctx, 0, 0, r * 0.5, '#FFE36B', 0.2 * Math.sin(t)); ctx.fillStyle = C.ink; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * r * 0.15, -r * 0.04, r * 0.05, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.arc(0, r * 0.06, r * 0.1, 0.2, Math.PI - 0.2); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(x - r * 0.45, y - r * 0.5, r * 0.18, r * 0.09, -0.7, 0, TAU); ctx.fill();
  ctx.restore();
}
function kdFairy(ctx, s, t) {   // the kitty's guess: a tiny fairy painting a rainbow "show"
  ctx.save(); ctx.scale(s, s);
  // the painted show: rainbow stripes appearing as she paints
  const p = 0.5 + 0.5 * Math.sin(t * 1.6);
  ['#FF6B7A', '#FFB347', '#FFE36B', '#7EDB7A', '#6EC6FF', '#B58CF0'].forEach((c, k) => { ctx.beginPath(); ctx.arc(-10, 70, 92 - k * 12, Math.PI, Math.PI + Math.PI * (0.45 + 0.55 * p)); ctx.lineWidth = 12; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke(); });
  // fairy: wings, dress, head, a paintbrush wand
  const f = Math.sin(t * 12);
  ctx.save(); ctx.translate(46, -6 + 6 * Math.sin(t * 2.5));
  for (const d of [-1, 1]) { ctx.save(); ctx.rotate(d * (0.5 + 0.15 * f)); aShape(ctx, () => ctx.ellipse(d * 24, -14, 24, 14, d * 0.3, 0, TAU), 'rgba(200,240,255,0.95)', 3); ctx.restore(); }
  aShape(ctx, () => { ctx.moveTo(-16, 26); ctx.lineTo(0, -6); ctx.lineTo(16, 26); ctx.closePath(); }, '#FF9EC4', 3);
  aShape(ctx, () => ctx.arc(0, -18, 14, 0, TAU), '#FFE3C8', 3);
  ctx.fillStyle = '#FFCE4A'; ctx.beginPath(); ctx.arc(0, -26, 12, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = C.ink; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 5, -17, 2.2, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(-12, 6); ctx.rotate(-0.9 + 0.35 * Math.sin(t * 3.2)); ctx.strokeStyle = '#8A5A3C'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -38); ctx.stroke(); aShape(ctx, () => ctx.ellipse(0, -44, 6, 10, 0, 0, TAU), '#B58CF0', 2.5); ctx.restore();
  ctx.restore();
  ctx.restore();
}
function kdBubblePos(i, t, g) {   // where dream bubble i is: rises out of the kitty's head, floats to its spot, bobs; drifts up a little at the end
  const B = KD_BUB()[i], [ax, ay] = APOS, hx = ax + 10 * ASC, hy = ay - 260 * ASC;
  const t0 = [g.tString, g.tSun, g.tBird, g.tStar][i], k = E.outCubic(prog(t, t0 - 0.15, t0 + 1.0));
  const rise = 90 * E.inOutSine(prog(t, g.a2 + 2, g.a2 + 14));
  return [lerp(hx, B[0], k) + 8 * Math.sin(t * 0.9 + i * 2), lerp(hy, B[1], k) + 10 * Math.sin(t * 1.3 + i) - rise, B[2]];
}
function kdSky(ctx, t, u, pan) {   // the fairy guess bubble, the labels, the dream bubbles that turn into stars
  if (KEY !== 'kitten2' || !T.kara2) return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, g = KD_T(), a2 = g.a2;
  // the guess: "maybe a fairy paints a show inside my head"
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = KD_FAIRY(), r = R0 * q;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 120;
      ctx.save(); ctx.translate(bx + 4 * cs, by + 2 * cs); kdFairy(ctx, cs * 1.08, t); ctx.restore();
      for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.62 + 0.12 * (j % 2)), by - r * (0.25 - 0.3 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
      ctx.restore();
    }
  }
  // words that explain it (Kara's verse), gone before the kitty's dreams
  {
    const [lx, ly] = KD_LABEL(), fs = P ? 72 : 64, end = g.A2.t0 + 0.2;
    ctx.save(); ctx.translate(0, dy);
    const s1 = 1 - prog(t, g.tStory - 0.3, g.tStory + 0.1);
    if (t > g.tPict - 0.1 && s1 > 0.01) { ctx.save(); ctx.globalAlpha *= s1; tuLabel(ctx, u, U(g.tPict) + 0.1, lx, ly, 'DREAMS', fs, '#C9B8FF', 'pictures your mind makes'); ctx.restore(); }
    const s2 = 1 - prog(t, end - 0.4, end);
    if (t > g.tStory - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha *= s2; tuLabel(ctx, u, U(g.tStory) + 0.1, lx, ly, 'WHILE YOU SLEEP', fs, '#9BE7FF', 'little stories in your head'); ctx.restore(); }
    ctx.restore();
  }
  // the dream bubbles; in the last chorus each one softens into a star of the night sky
  const toStar = E.inOutSine(prog(t, a2 + 1, a2 + 5));
  for (let i = 0; i < 4; i++) {
    const t0 = [g.tString, g.tSun, g.tBird, g.tStar][i]; if (t < t0 - 0.2) continue;
    const [x, y0, R] = kdBubblePos(i, t, g), y = skyY(y0, pan);
    const k = springU(u, U(t0) - 0.1, SPRING.bouncy), r = R * Math.max(0, k) * (1 - 0.55 * toStar);
    kdDream(ctx, i, x, y, r, t, 1 - toStar);
    if (toStar > 0.01) bigStar(ctx, x, y, (12 + 3 * (i % 2)) * Math.min(1, toStar * 1.5), Math.min(1, toStar * 1.3), t + i);
  }
}
function kdFore(ctx, t, u, pan) {   // sleepy z's over the kitty, and a few slow sparkles in the night
  if (KEY !== 'kitten2') return;
  const dy = pan * H * 0.9, [ax, ay] = APOS, n = nightK(t);
  ctx.save(); ctx.translate(0, dy);
  const s0 = T.outro ? T.outro.t0 + 1.6 : T.end + 0.6;
  if (t > s0) for (let i = 0; i < 3; i++) {
    if (t < s0 + i * 0.8) continue; const p = ((t - s0) / 2.6 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); otext(ctx, 'z', ax + 70 * ASC + p * 120 * ASC, ay - 300 * ASC - p * 170 * ASC, (40 + p * 34) * ASC / 1.0, '#E9E2FF'); ctx.restore();
  }
  if (n > 0.05) for (let i = 0; i < 7; i++) {
    const p = ((t * 0.07 + hash01(i, 811)) % 1), x = hash01(i, 812) * W, y = H * (0.95 - 0.7 * p) - 40;
    ctx.save(); ctx.globalAlpha = n * 0.7 * Math.sin(Math.PI * p); star5(ctx, x, y, 5 + 3 * hash01(i, 813), '#FFF4C7', t + i); ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- elephant: the wonderful trunk at the savanna waterhole
const EL_GEO = () => (M.FORMAT.portrait
  ? { pond: [968, 1676, 108, 30], flower: [660, 1655, 0.86], tree: [930, 1190, 0.78, 1500], bubble: [560, 1150, 135, [[720, 1405, 13], [668, 1320, 19]]],
      icons: { y: 1010, x0: 540, dx: 192, r: 62 }, header: [540, 868], fact: [540, 1000], moon: [880, 640, 54] }
  : { pond: [1652, 975, 190, 44], flower: [1222, 948, 1.08], tree: [1790, 560, 1.15, 872], bubble: [1040, 470, 150, [[1290, 690, 14], [1205, 615, 21]]],
      icons: { y: 595, x0: 900, dx: 152, r: 56 }, header: [900, 448], fact: [900, 545], moon: [1690, 290, 60] });
let _elt = null;
function EL_T() {   // when the key words are sung
  if (_elt) return _elt;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K2 = T.kara2 || { t0: 52, t1: 62 }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 11 };
  const tSmell = f('kara2', /^smell/i) ?? K2.t0 + 0.8, tDrink = f('kara2', /^drink/i) ?? tSmell + 1.2, tSpray = f('kara2', /^spray/i) ?? tDrink + 1.2;
  const tLift = f('kara2', /^lift/i) ?? tSpray + 1.8, tWave = f('kara2', /^wave/i) ?? tLift + 1.8, tHooray = f('kara2', /^hooray/i) ?? tWave + 0.6;
  const tSplash = f('animal2', /^splash/i) ?? A2.t0, tTrumpet = f('animal2', /^trumpet/i) ?? A2.t0 + 5;
  const tOne = f('animal2', /^one/i) ?? tTrumpet + 2, tTwo = f('animal2', /^two/i) ?? tOne + 0.5, tThree = f('animal2', /^three/i) ?? tTwo + 0.6;
  const tNose = f('animal1', /^nose/i), tTickle = f('animal1', /^tickle/i), tRose = f('animal1', /^rose/i), tSniff = f('animal1', /^sniff/i);
  return (_elt = { tSmell, tDrink, tSpray, tLift, tWave, tHooray, tSplash, tTrumpet, tOne, tTwo, tThree, tNose, tTickle, tRose, tSniff });
}
const elA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
// trunk pose events: [start word time, pose, hold seconds]; pose = { tu, td, tr, tw, sp, fr }
const EL_P = { wig: { tu: 0.25, tw: 0.55 }, reach: { tr: 1 }, down: { td: 1 }, spray: { tu: 1, sp: 1 }, lift: { tr: 0.85, fr: 1 }, wave: { tu: 0.9, tw: 1 }, up: { tu: 1 }, toot: { tu: 0.8 }, swing: { tu: 0.15, tw: 0.45 } };
let _elev = null;
function elEvents() {
  if (_elev) return _elev;
  const g = EL_T(), ev = [], w1 = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; }, add = (t0, p, hold) => { if (t0 != null) ev.push([t0, EL_P[p], hold]); };
  add(w1('kara1', /^trunk/i), 'wig', 1.3);
  add(g.tNose, 'wig', 1.2); add(g.tSniff, 'reach', 1.4);
  add(g.tSmell, 'reach', 1.2); add(g.tDrink, 'down', 1.2); add(g.tSpray, 'spray', 1.6); add(g.tLift, 'lift', 1.8); add(g.tWave, 'wave', 1.6);
  add(g.tSplash, 'spray', 4.4); add(g.tTrumpet, 'up', 1.5);
  if (T.all) {
    add(w1('all', /^toot/i, 0), 'toot', 0.8); add(w1('all', /^toot/i, 1), 'toot', 0.8); add(w1('all', /^swing/i), 'swing', 1.8);
    add(w1('all', /^smell/i), 'reach', 1.1); add(w1('all', /^drink/i), 'down', 1.0); add(w1('all', /^spray/i), 'spray', 1.2); add(w1('all', /^lift/i), 'lift', 1.3);
  }
  const A2L = LINES.filter((L) => L.section === 'all2'), w2 = (re, n = 0) => { const ws = []; for (const L of A2L) for (const w of L.words) if (re.test(w.w)) ws.push(w); return ws[n] ? ws[n].t0 : null; };
  add(w2(/^toot/i, 0), 'toot', 0.8); add(w2(/^toot/i, 1), 'toot', 0.8); add(w2(/^swing/i), 'swing', 1.8);
  if (T.outro) { add(wordsIn('outro', /^toot/i)[0]?.t0, 'toot', 0.7); }
  ev.sort((a, b) => a[0] - b[0]);
  return (_elev = ev.map(([t0, p, hold], i) => { const s = t0 - 0.25, nx = ev[i + 1] ? ev[i + 1][0] - 0.25 : 1e9; return [s, Math.min(nx, t0 + hold), p]; }));
}
function elPose(t) {
  const out = { tu: 0, td: 0, tr: 0, tw: 0, sp: 0, fr: 0 };
  for (const [s, e, p] of elEvents()) {
    if (t < s || t > e + 0.4) continue;
    const w = E.inOutSine(prog(t, s, s + 0.32)) * (1 - E.inOutSine(prog(t, e, e + 0.38)));
    for (const k in p) out[k] += w * p[k];
  }
  return out;
}
function elTip(t) {   // trunk tip in canvas coordinates (before the end pan)
  const p = elPose(t), [ax, ay] = APOS, st = { t, tu: p.tu, td: p.td, tr: p.tr, twave: p.tw, sleep: 0 };
  const [tx, ty] = elTrunkTip(st); return [ax + tx * ASC, ay + ty * ASC];
}
function elGround(ctx, t, n) {   // (inside ground's pan translate) dry grass tufts, the waterhole, the flower the elephant sniffs
  if (KEY !== 'elephant') return;
  const P = M.FORMAT.portrait, G = EL_GEO(), g = EL_T();
  // grass tufts
  for (let i = 0; i < 16; i++) {
    const x = hash01(i, 901) * W, y = (P ? 1560 : 905) + hash01(i, 902) * (P ? 330 : 160), h = 26 + 18 * hash01(i, 903), sw = 0.08 * Math.sin(t * 1.4 + i);
    if (Math.abs(x - APOS[0]) < 120 && Math.abs(y - APOS[1]) < 60) continue;
    ctx.strokeStyle = mixh(i % 2 ? '#E1C766' : '#A9BE55', '#2E3F78', n * 0.85); ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 6, y); ctx.quadraticCurveTo(x + d * 10, y - h * 0.6, x + d * 18 + sw * h, y - h * (1 - 0.15 * Math.abs(d))); ctx.stroke(); }
  }
  // the waterhole
  const [px, py, rx, ry] = G.pond;
  aShape(ctx, () => ctx.ellipse(px, py, rx + 14, ry + 10, 0, 0, TAU), mixh('#C9A86A', '#4A4670', n * 0.7), 5);
  const wg = ctx.createLinearGradient(0, py - ry, 0, py + ry); wg.addColorStop(0, mixh('#7FD6F0', '#22306E', n)); wg.addColorStop(1, mixh('#4FB3D9', '#18225A', n));
  aShape(ctx, () => ctx.ellipse(px, py + 3, rx, ry, 0, 0, TAU), wg, 4);
  ctx.save(); ctx.beginPath(); ctx.ellipse(px, py + 3, rx - 3, ry - 3, 0, 0, TAU); ctx.clip();
  ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - n)})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const lx = px + (hash01(i, 911) - 0.5) * rx * 1.4 + 14 * Math.sin(t * 0.8 + i), ly = py - ry * 0.5 + hash01(i, 912) * ry * 1.1; ctx.beginPath(); ctx.moveTo(lx - 20, ly); ctx.lineTo(lx + 20, ly); ctx.stroke(); }
  if (n > 0.05) for (let i = 0; i < 9; i++) { ctx.globalAlpha = n * (0.4 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.3))); star5(ctx, px + (hash01(i, 921) - 0.5) * rx * 1.7, py - ry * 0.6 + hash01(i, 922) * ry * 1.3, 4 + 3 * hash01(i, 923), '#FFF4C7', i); }
  ctx.globalAlpha = 1;
  // ripples where the trunk dips in to drink
  const pz = elPose(t);
  if (pz.td > 0.3) { const [tx] = elTip(t); for (let k = 0; k < 2; k++) { const q = ((t * 1.3 + k * 0.5) % 1); ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - q) * prog(pz.td, 0.3, 0.8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(tx + 6, py - ry * 0.55, Math.max(0.5, 10 + 40 * q), Math.max(0.5, 3 + 10 * q), 0, 0, TAU); ctx.stroke(); } }
  ctx.restore();
  // reeds at the back of the pond
  for (let i = 0; i < 4; i++) {
    const rx0 = px + rx * (0.45 + 0.13 * i), ry0 = py - ry * 0.4 + i * 4, h = (P ? 70 : 95) + 20 * hash01(i, 931), sw = 0.05 * Math.sin(t * 1.6 + i);
    ctx.save(); ctx.translate(rx0, ry0); ctx.rotate(sw);
    ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
    ctx.strokeStyle = mixh('#7CB85A', '#2E5A6E', n * 0.6); ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  // the flower the trunk sniffs (blooms open on "smell", nods to sleep at night)
  const [fx, fy, fs] = G.flower, nod = 0.35 * prog(n, 0.6, 1), sniff = Math.max(bump(t, g.tSmell + 0.3, 0.6), T.all ? bump(t, (wordsIn('all', /^smell/i)[0] || { t0: -9 }).t0 + 0.3, 0.6) : 0);
  ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs); ctx.rotate(0.04 * Math.sin(t * 1.8) - 0.12 * sniff);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -60, 0, -118); ctx.stroke();
  ctx.strokeStyle = mixh('#5DB55A', '#2E5A6E', n * 0.6); ctx.lineWidth = 5; ctx.stroke();
  for (const d of [-1, 1]) aShape(ctx, () => ctx.ellipse(d * 17, -44 - d * 8, 17, 7, d * -0.5, 0, TAU), mixh('#6CCB5F', '#2E6A63', n * 0.6), 3);
  ctx.translate(0, -124); ctx.rotate(nod);
  const pet = mixh('#FF8FB1', '#B07AB0', n * 0.5), op = 1 - 0.55 * prog(n, 0.6, 1);
  for (let k = 0; k < 6; k++) { ctx.save(); ctx.rotate(k * TAU / 6 + 0.3); ctx.scale(op, op); aShape(ctx, () => ctx.ellipse(0, -22, 13, 20, 0, 0, TAU), pet, 3); ctx.restore(); }
  aShape(ctx, () => ctx.arc(0, 0, 12, 0, TAU), mixh('#FFD84A', '#C9A85A', n * 0.4), 3);
  ctx.save(); ctx.translate(0, 2); cuteFace(ctx, 8, { happy: 1 }); ctx.restore();
  ctx.restore();
  if (sniff > 0.05) for (let j = 0; j < 4; j++) { const q = ((t * 0.9 + j / 4) % 1); ctx.save(); ctx.globalAlpha = sniff * Math.sin(Math.PI * q); ctx.strokeStyle = '#FF8FB1'; ctx.lineWidth = 4; ctx.lineCap = 'round'; const sx = fx + 10 + q * 40 * fs, sy = fy - 124 * fs - 20 - q * 50; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx + 8, sy - 8, sx - 8, sy - 16, sx, sy - 24); ctx.stroke(); ctx.restore(); }
}
function elIcon(ctx, i, r, t) {   // little pictures in the round badges: smell, drink, spray, lift, wave
  const s = r / 56; ctx.save(); ctx.scale(s, s);
  if (i === 0) {   // a flower with a sniff swirl
    ctx.strokeStyle = A_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-6, 34); ctx.lineTo(-6, 4); ctx.stroke();
    for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(-6, -6); ctx.rotate(k * TAU / 5); aShape(ctx, () => ctx.ellipse(0, -13, 8, 12, 0, 0, TAU), '#FF8FB1', 3); ctx.restore(); }
    aShape(ctx, () => ctx.arc(-6, -6, 7, 0, TAU), '#FFD84A', 3);
    ctx.strokeStyle = '#7FC8FF'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.bezierCurveTo(30, -8, 18, -18, 28, -28); ctx.stroke();
  } else if (i === 1) {   // a big water drop
    aShape(ctx, () => { ctx.moveTo(0, -34); ctx.bezierCurveTo(22, -6, 26, 8, 26, 14); ctx.arc(0, 14, 26, 0, Math.PI); ctx.bezierCurveTo(-26, 8, -22, -6, 0, -34); }, '#7FD6F0', 4);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-9, 10, 5, 9, 0.3, 0, TAU); ctx.fill();
  } else if (i === 2) {   // a fountain of drops
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.45, d = 22 + 6 * Math.sin(t * 6 + k); ctx.save(); ctx.translate(Math.cos(a) * d, 14 + Math.sin(a) * d); ctx.rotate(a + Math.PI / 2); aShape(ctx, () => { ctx.moveTo(0, -12); ctx.quadraticCurveTo(7, 0, 0, 7); ctx.quadraticCurveTo(-7, 0, 0, -12); }, '#8FDCFF', 2.5); ctx.restore(); }
    aShape(ctx, () => ctx.roundRect(-10, 18, 20, 18, 6), '#AEB9D6', 3);
  } else if (i === 3) { elApple(ctx, 0, 6, 24); }
  else {   // hooray: a waving star
    ctx.rotate(0.25 * Math.sin(t * 7)); star5(ctx, 0, 0, 30, '#FFD84A'); ctx.lineWidth = 3; ctx.strokeStyle = A_INK; ctx.stroke();
    ctx.save(); ctx.translate(0, 2); cuteFace(ctx, 16, { happy: 1 }); ctx.restore();
  }
  ctx.restore();
}
function elSky(ctx, t, u, pan) {   // the acacia tree, the moon at night, the thought bubble with the guess, the "what a trunk can do" badges, the fact label
  if (KEY !== 'elephant') return;
  const P = M.FORMAT.portrait, G = EL_GEO(), dy = pan * H * 0.9, n = nightK(t), g = EL_T(), a2 = elA2();
  // moon (rises with the night, stays in the sky for the end card)
  if (n > 0.02) { const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n); ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr, '255,246,200', 0.35); aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01); ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); } ctx.restore(); }
  // the acacia tree on the right, flat umbrella top
  const [tx, ty, ts, gy] = G.tree, dim = (c) => mixh(c, '#26346A', n * 0.75);
  ctx.save(); ctx.translate(0, dy);
  ctx.save(); ctx.translate(tx, ty); ctx.scale(ts, ts);
  aShape(ctx, () => { ctx.moveTo(-16, (gy - ty) / ts + 10); ctx.quadraticCurveTo(-10, 120, -40, 20); ctx.lineTo(-24, 14); ctx.quadraticCurveTo(-2, 70, 4, 60); ctx.quadraticCurveTo(10, 40, 46, 14); ctx.lineTo(58, 24); ctx.quadraticCurveTo(14, 90, 16, (gy - ty) / ts + 10); ctx.closePath(); }, dim('#9A6A44'), 5);
  for (const [dx, dyy, rx, ry] of [[-110, 4, 90, 34], [100, 0, 96, 36], [0, -14, 130, 44], [-40, -34, 80, 30], [56, -30, 80, 30]]) aShape(ctx, () => ctx.ellipse(dx, dyy, rx, ry, 0, 0, TAU), dim('#7DB85A'), 5);
  ctx.fillStyle = dim('#8FCB66'); for (const [dx, dyy, rx, ry] of [[-30, -40, 50, 12], [60, -36, 44, 10], [-120, -8, 40, 10]]) { ctx.beginPath(); ctx.ellipse(dx, dyy, rx, ry, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  if (!T.kara2) return;
  // the elephant's guess: "just a funny nose, to tickle my friends and sniff a rose" (a giggling bird and a rose in a thought bubble)
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.98), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 120;
      // first a big question mark: what is a trunk for?
      const qm = 1 - prog(t, (g.tTickle ?? T.animal1.t0 + 4) - 0.4, (g.tTickle ?? T.animal1.t0 + 4));
      if (qm > 0.01) { ctx.save(); ctx.globalAlpha *= qm; ctx.translate(bx, by + 34 * cs); ctx.rotate(0.12 * Math.sin(t * 3)); otext(ctx, '?', 0, 0, Math.max(10, 120 * cs), '#B8C4F0'); ctx.restore(); }
      // a little yellow bird, giggling as a trunk tip tickles it
      const kb = springU(u, U(g.tTickle ?? T.animal1.t0 + 4) - 0.2, SPRING.bouncy), gig = bump(t, (g.tTickle ?? 0) + 0.8, 1.2);
      if (kb > 0.01) {
        ctx.save(); ctx.translate(bx - 52 * cs, by + 16 * cs + 4 * Math.sin(t * 14) * gig); ctx.scale(cs * kb, cs * kb); ctx.rotate(0.12 * Math.sin(t * 12) * gig);
        aShape(ctx, () => ctx.ellipse(0, 0, 34, 30, 0, 0, TAU), '#FFD84A', 4);
        aShape(ctx, () => { ctx.moveTo(30, -4); ctx.lineTo(46, 2); ctx.lineTo(30, 8); ctx.closePath(); }, '#FF9F45', 3);
        aShape(ctx, () => ctx.ellipse(-8, 8, 16, 10, -0.4 + 0.5 * Math.sin(t * 16) * gig, 0, TAU), '#F5C23A', 3);
        ctx.strokeStyle = A_INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(8 + d * 9, -8, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,120,150,0.55)'; ctx.beginPath(); ctx.ellipse(18, 4, 6, 4, 0, 0, TAU); ctx.fill();
        ctx.restore();
        // the tickling trunk tip, wiggling in from the bottom
        ctx.save(); ctx.translate(bx - 40 * cs, by + 70 * cs); ctx.scale(cs, cs); ctx.rotate(-0.5 + 0.25 * Math.sin(t * 10));
        ctx.strokeStyle = A_INK; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, 40); ctx.quadraticCurveTo(-6, 20, 0, 0); ctx.stroke();
        ctx.strokeStyle = '#AEB9D6'; ctx.lineWidth = 17; ctx.stroke(); ctx.restore();
        if (gig > 0.05) { ctx.save(); ctx.globalAlpha *= gig; text(ctx, 'hee hee!', bx - 52 * cs, by - 34 * cs, font(Math.max(8, 26 * cs), 800, UI), '#FF7FA3', 'center', 3); ctx.restore(); }
      }
      // a red rose
      const kr = springU(u, U(g.tRose ?? T.animal1.t1 - 1) - 0.15, SPRING.bouncy);
      if (kr > 0.01) {
        ctx.save(); ctx.translate(bx + 56 * cs, by + 6 * cs); ctx.scale(cs * kr, cs * kr); ctx.rotate(0.06 * Math.sin(t * 2));
        ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 54); ctx.quadraticCurveTo(-4, 24, 0, 4); ctx.stroke(); ctx.strokeStyle = '#5DB55A'; ctx.lineWidth = 4; ctx.stroke();
        aShape(ctx, () => ctx.ellipse(12, 30, 13, 6, -0.6, 0, TAU), '#6CCB5F', 3);
        aShape(ctx, () => ctx.arc(0, -10, 24, 0, TAU), '#FF5E7A', 4);
        ctx.strokeStyle = '#C23B5C'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, -10, 14, 0.4, 4.6); ctx.stroke(); ctx.beginPath(); ctx.arc(2, -12, 6, 3, 7.5); ctx.stroke();
        ctx.restore();
      }
      for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.7 + 0.1 * (j % 2)), by - r * (0.3 - 0.4 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
      ctx.restore();
    }
  }
  if (t >= a2) return;
  const A2 = T.animal2 || { t0: g.tSplash, t1: g.tThree + 1 }, AL = T.all || { t0: A2.t1 + 9, t1: A2.t1 + 30 };
  ctx.save(); ctx.translate(0, dy);
  // "what can a trunk do?": a header and five badges that pop on smell / drink / spray / lift / wave
  const bOut = 1 - prog(t, A2.t0 + 0.6, A2.t0 + 1.4);
  if (bOut > 0.01 && t > T.kara2.t0 - 0.6) {
    ctx.save(); ctx.globalAlpha = bOut;
    const [hx, hy] = G.header; tuLabel(ctx, u, U(T.kara2.t0) - 0.4, hx, hy, 'WHAT CAN A TRUNK DO?', P ? 62 : 58, '#FFE36B');
    const I = G.icons, ts0 = [g.tSmell, g.tDrink, g.tSpray, g.tLift, g.tWave], names = ['SMELL', 'DRINK', 'SPRAY', 'LIFT', 'WAVE'], cols = ['#FFB3C7', '#9BE7FF', '#8FDCFF', '#FF9F9F', '#FFE36B'];
    ts0.forEach((t0, i) => {
      const k = springU(u, U(t0) - 0.05, SPRING.bouncy); if (k <= 0.01) return;
      const x = I.x0 + (i - 2) * I.dx, y = I.y + 6 * Math.sin(t * 2.4 + i), act = bump(t, t0 + 0.4, 0.7);
      ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + 0.12 * act), k * (1 + 0.12 * act));
      aShape(ctx, () => ctx.arc(0, 0, I.r, 0, TAU), '#FFFFFF', 6);
      ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(0, 0, I.r - 8, 0, TAU); ctx.fill(); ctx.restore();
      elIcon(ctx, i, I.r * 0.82, t);
      otext(ctx, names[i], 0, I.r + (P ? 46 : 40), P ? 36 : 32, cols[i], 'center', 0.24);
      ctx.restore();
    });
    ctx.restore();
  }
  // the fact, after the dialogue, faded out before the last chorus
  const f0 = A2.t1 + 0.8, fOut = 1 - prog(t, Math.min(a2, AL.t0 + 16) - 1.2, Math.min(a2, AL.t0 + 16));
  if (t > f0 - 0.2 && fOut > 0.01) {
    ctx.save(); ctx.globalAlpha = fOut; const [fx, fy] = G.fact;
    tuLabel(ctx, u, U(f0), fx, fy - (P ? 50 : 40), 'A TRUNK IS A NOSE', P ? 68 : 62, '#FFE36B');
    tuLabel(ctx, u, U(f0 + 1.1), fx, fy + (P ? 50 : 40), '+ AN UPPER LIP!', P ? 68 : 62, '#FFB3C7', 'all in one, super strong');
    ctx.restore();
  }
  ctx.restore();
}
const EL_FLIES = Array.from({ length: 10 }, (_, i) => [hash01(i, 941), hash01(i, 942), hash01(i, 943) * TAU, 0.6 + 0.6 * hash01(i, 944)]);
function elFore(ctx, t, u, pan) {   // splashes, trumpet notes and "TOOT!", the 1-2-3 numbers, the apple sparkle, fireflies at night
  if (KEY !== 'elephant') return;
  const P = M.FORMAT.portrait, g = EL_T(), dy = pan * H * 0.9, n = nightK(t);
  if (dy > H) return;
  ctx.save(); ctx.translate(0, dy);
  const [ax, ay] = APOS, [tx, ty] = elTip(t);
  // trumpet: notes fly out of the raised trunk and a big TOOT!
  const toots = [g.tTrumpet], tw = (sec, n0) => (wordsIn(sec, /^toot/i)[n0] || {}).t0;
  for (const tt of [tw('all', 0), tw('all', 1)]) if (tt != null) toots.push(tt);
  toots.forEach((t0, j) => {
    const big = j === 0, q = prog(t, t0 - 0.05, t0 + (big ? 2.2 : 1.4)); if (q <= 0 || q >= 1) return;
    const k = springU(u, U(t0), SPRING.bouncy) * (1 - prog(q, 0.75, 1));
    ctx.save(); ctx.translate(tx + (P ? 10 : -20), ty - (P ? 70 : 80) - 20 * q); ctx.scale(k, k); ctx.rotate(-0.08 + 0.05 * Math.sin(t * 10));
    otext(ctx, big ? 'TOOT!' : 'toot!', 0, 0, big ? (P ? 70 : 76) : (P ? 52 : 56), big ? '#FFE36B' : '#FFFFFF'); ctx.restore();
    for (let i = 0; i < (big ? 5 : 3); i++) {
      const p = clamp(q * 1.2 - i * 0.12); if (p <= 0 || p >= 1) continue;
      const x = tx + (-40 - 120 * p) * (i % 2 ? 1 : 0.6) + 20 * Math.sin(t * 5 + i), y = ty - 30 - 170 * p;
      ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); ctx.translate(x, y); ctx.rotate(0.2 * Math.sin(t * 6 + i));
      ctx.fillStyle = ['#FFE36B', '#FFB3C7', '#9BE7FF'][i % 3]; ctx.strokeStyle = A_INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 8, -0.4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillRect(7, -34, 4, 34); ctx.strokeRect(7, -34, 4, 34);
      ctx.restore();
    }
  });
  // "one, two, three": numbers pop over the elephant
  const nums = [g.tOne, g.tTwo, g.tThree], nEnd = (T.animal2 ? T.animal2.t1 : g.tThree) + 1.4;
  nums.forEach((t0, i) => {
    const k = springU(u, U(t0), SPRING.bouncy) * (1 - prog(t, nEnd - 0.3, nEnd + 0.3)); if (k <= 0.01) return;
    ctx.save(); ctx.translate(ax + (i - 1) * 110 * ASC + 10, ay - (P ? 345 : 350) * ASC - 12 * Math.sin(t * 3 + i) - (1 - Math.min(1, k)) * 30); ctx.scale(k, k);
    otext(ctx, String(i + 1), 0, 0, P ? 76 : 84, ['#FFD84A', '#9BE7FF', '#FFB3C7'][i]); ctx.restore();
  });
  // splash rings on the ground around the elephant while it showers
  const pz = elPose(t);
  if (pz.sp > 0.2) for (let k = 0; k < 3; k++) { const q = ((t * 1.4 + k / 3) % 1), sx = ax + (k - 1) * 70 * ASC; ctx.strokeStyle = `rgba(160,225,255,${0.7 * (1 - q) * pz.sp})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(sx, ay + 4, Math.max(0.5, 12 + 34 * q), Math.max(0.5, 3 + 8 * q), 0, 0, TAU); ctx.stroke(); }
  // sparkle when the apple appears
  for (const t0 of [g.tLift, T.all ? (wordsIn('all', /^lift/i)[0] || {}).t0 : null]) {
    if (t0 == null) continue; const sp = bump(t, t0 + 0.25, 0.5);
    if (sp > 0.02) for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + t * 2; star5(ctx, tx + Math.cos(a) * 46 * ASC, ty - 6 + Math.sin(a) * 46 * ASC, 10 * sp, '#FFD84A', t + j); }
  }
  // fireflies over the waterhole at night
  if (n > 0.3) {
    const [px, py, rx] = EL_GEO().pond, a = prog(n, 0.3, 0.8) * (1 - 0.5 * prog(t, PAN0 + 2, PAN0 + 4));
    for (const [hx, hy, ph, sp] of EL_FLIES) {
      const fx = px + (hx - 0.6) * rx * 2.6 + 40 * Math.sin(t * 0.5 * sp + ph), fy = py - 60 - hy * (P ? 240 : 280) + 25 * Math.sin(t * 0.8 * sp + ph * 2);
      const gl = a * (0.5 + 0.5 * Math.sin(t * 3 * sp + ph));
      ctx.save(); ctx.translate(fx, fy); aGlow(ctx, 10, '255,240,120', 0.8 * gl); ctx.fillStyle = `rgba(255,250,190,${gl})`; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- robin: Little Robin and the Cozy Nest
// A branch on a tree at the right: twig by twig a nest builds itself while Kara sings, three blue eggs appear,
// grass and feathers line it; before the chorus the robin hops in and sits on the eggs; night falls over the nest.
const RB_TREE = () => (M.FORMAT.portrait ? [985, 1010, 120, 1530] : [1795, 395, 150, 905]);   // canopy x, y, radius, ground y
const RB_NEST = () => (M.FORMAT.portrait ? [830, 1252, 0.82] : [1598, 713, 1.0]);           // nest bottom centre x, y (on the branch), scale
const RB_LABEL = () => (M.FORMAT.portrait ? [540, 820] : [860, 610]);
const RB_BUBBLE = () => (M.FORMAT.portrait ? [520, 1010, 130, [[600, 1160, 11], [560, 1100, 17]]] : [985, 445, 132, [[1222, 565, 11], [1150, 528, 17]]]);
const RB_CLOUD = () => (M.FORMAT.portrait ? [700, 900] : [1470, 440]);
const RB_NT = 18;   // twigs that build the nest while Kara sings
const RB_TW = Array.from({ length: RB_NT + 4 }, (_, i) => {   // each twig's final place in the nest (nest units): x, y, angle, length, back?
  const back = i % 3 === 1, x = (hash01(i, 801) - 0.5) * (back ? 170 : 180), y = back ? -54 - 6 * hash01(i, 802) : -12 - 34 * hash01(i, 802);
  return [x, y, (hash01(i, 803) - 0.5) * 0.7, 52 + 34 * hash01(i, 804), back];
});
let _rbt = null;
function RB_T() {   // when the key words are sung
  if (_rbt) return _rbt;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 15, t1: 25 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16, lines: [] }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const tEggs = f('kara2', /^eggs?/i) ?? K2.t0 + 1;
  const tWarm = f('kara2', /^warm/i) ?? tEggs + 1.5;
  const tWind = f('kara2', /^wind/i) ?? K2.t1 - 2, tStorm = f('kara2', /^storm/i) ?? tWind + 1;
  const tTwigs = f('animal2', /^twig/i) ?? A2.t0 + 0.2, tGrass = f('animal2', /^grass/i) ?? tTwigs + 0.8, tFeath = f('animal2', /^feather/i) ?? tGrass + 1;
  const tBabies = f('animal2', /^bab/i) ?? A2.t1 - 1;
  const AL = T.all || { t0: A2.t1 + 6 };
  const tMove = Math.max(A2.t1 + 1.2, AL.t0 - 2.2);
  const tA = K1.t0 - 1.5, tB = tEggs - 0.7;
  const land = Array.from({ length: RB_NT + 4 }, (_, i) => (i < RB_NT ? tA + (tB - tA) * (i / (RB_NT - 1)) : tTwigs + 0.15 + (i - RB_NT) * 0.22));
  return (_rbt = { tEggs, tWarm, tWind, tStorm, tTwigs, tGrass, tFeath, tBabies, tMove, land });
}
const rbA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
function rbMove(t) { const g = RB_T(); return E.inOutSine(prog(t, g.tMove, g.tMove + 1.0)); }
function rbPos(t) {   // robin feet position on screen (before the end pan)
  const [ax, ay] = APOS, [nx, ny, ns] = RB_NEST(), m = rbMove(t);
  return [lerp(ax, nx, m), lerp(ay, ny - 20 * ns, m) - 150 * ASC * Math.sin(Math.PI * m)];
}
function rbTwig(ctx, len, n, k = 1) {   // one twig with a little fork, centred at 0
  ctx.lineCap = 'round';
  ctx.strokeStyle = A_INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.lineTo(len / 2, 0); ctx.moveTo(len * 0.12, 0); ctx.lineTo(len * 0.3, -len * 0.18); ctx.stroke();
  ctx.strokeStyle = mixh(k ? '#A8703F' : '#8A5A34', '#5A4660', n * 0.6); ctx.lineWidth = 5; ctx.stroke();
}
function rbBranch(ctx, n) {   // the branch from the trunk to the left, with a few leaves
  const P = M.FORMAT.portrait, [tx, , , gy] = RB_TREE(), [nx, ny] = RB_NEST(), x0 = P ? 470 : 1135;
  const col = mixh('#8A5A3C', '#3E3A64', n * 0.6);
  aShape(ctx, () => { ctx.moveTo(tx - 10, ny - 4); ctx.quadraticCurveTo((tx + x0) / 2, ny + 2, x0, ny - 12); ctx.quadraticCurveTo(x0 - 12, ny, x0, ny + 6); ctx.quadraticCurveTo((tx + x0) / 2, ny + 26, tx - 10, ny + 40); ctx.closePath(); }, col, 5);
  ctx.strokeStyle = 'rgba(46,51,96,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const bx = x0 + 80 + i * (tx - x0 - 120) / 4; ctx.beginPath(); ctx.moveTo(bx, ny + 10); ctx.lineTo(bx + 34, ny + 12); ctx.stroke(); }
  // a little twig stub with leaves near the tip
  aShape(ctx, () => { ctx.moveTo(x0 + 70, ny - 6); ctx.quadraticCurveTo(x0 + 50, ny - 40, x0 + 20, ny - 58); ctx.lineTo(x0 + 28, ny - 64); ctx.quadraticCurveTo(x0 + 62, ny - 46, x0 + 84, ny - 6); ctx.closePath(); }, col, 4);
  const lc = mixh('#6CC760', '#2E5A6E', n * 0.6);
  for (const [lx, ly, r] of [[x0 + 18, ny - 66, -0.6], [x0 + 46, ny - 50, 0.5], [x0 - 6, ny - 8, -2.6], [x0 + 150, ny + 30, 2.2]]) aShape(ctx, () => ctx.ellipse(lx, ly, 22, 10, r, 0, TAU), lc, 3);
}
function rbNestLayer(ctx, t, u, n, front) {   // the nest at its place on the branch: back half (hollow, back twigs, eggs) or front wall
  const g = RB_T(), [nx, ny, ns] = RB_NEST();
  const landed = (i) => t >= g.land[i];
  let k = 0; for (let i = 0; i < RB_NT; i++) if (landed(i)) k++;
  const fr = k / RB_NT; if (fr <= 0) return;
  const bowl = clamp(fr * 3 - 0.1), wall = mixh('#B57E4A', '#5A4A6A', n * 0.6), hollow = mixh('#5E3A24', '#2A2448', n * 0.5);
  ctx.save(); ctx.translate(nx, ny); ctx.scale(ns, ns);
  if (!front) {
    if (bowl > 0.01) { ctx.save(); ctx.globalAlpha = bowl; aShape(ctx, () => ctx.ellipse(0, -54, 98, 24, 0, 0, TAU), hollow, 5); ctx.restore(); }
    RB_TW.forEach(([x, y, a, len, back], i) => { if (!back || !landed(i)) return; ctx.save(); ctx.translate(x, y); ctx.rotate(a); rbTwig(ctx, len, n, 0); ctx.restore(); });
    // feather lining (animal2 "feathers"): soft white feathers sticking up at the back of the rim
    const fk = prog(t, g.tFeath + 0.5, g.tFeath + 1.4);
    if (fk > 0) for (const [fx, fa] of [[-62, -0.5], [58, 0.45], [-10, -0.1]]) { ctx.save(); ctx.translate(fx, -58); ctx.rotate(fa + 0.06 * Math.sin(t * 2 + fx)); ctx.scale(E.outBack(fk), E.outBack(fk)); rbFeather(ctx, 46, n); ctx.restore(); }
    // three blue eggs, popping in one by one on "eggs"
    for (let i = 0; i < 3; i++) {
      const e = springU(u, U(g.tEggs) + i * 0.6, SPRING.bouncy); if (e <= 0.01) continue;
      const wig = 0.12 * bump(t, g.tBabies + 0.2 + i * 0.25, 0.3) * Math.sin(t * 30) + 0.04 * Math.sin(t * 2 + i);
      ctx.save(); ctx.translate(-36 + i * 36, -62 + (i === 1 ? -4 : 0)); ctx.rotate(wig); ctx.scale(e, e);
      aShape(ctx, () => ctx.ellipse(0, 0, 18, 24, 0, 0, TAU), mixh('#8FDCF0', '#5A7AB0', n * 0.45), 4);
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.ellipse(-6, -9, 5, 8, -0.4, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(46,51,96,0.35)'; for (const [sx, sy] of [[5, 2], [-3, 10], [8, -10]]) { ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  } else {
    if (bowl > 0.01) {
      ctx.save(); ctx.globalAlpha = bowl;
      aShape(ctx, () => { ctx.moveTo(-104, -54); ctx.quadraticCurveTo(-100, 6, 0, 8); ctx.quadraticCurveTo(100, 6, 104, -54); ctx.quadraticCurveTo(0, -24, -104, -54); ctx.closePath(); }, wall, 5);
      ctx.restore();
    }
    RB_TW.forEach(([x, y, a, len, back], i) => { if (back || !landed(i)) return; ctx.save(); ctx.translate(x * (0.55 + 0.45 * (1 - Math.abs(y + 30) / 40)), y); ctx.rotate(a); rbTwig(ctx, len, n, 1); ctx.restore(); });
    // grass (animal2 "grass"): green strands woven round the wall
    const gk = prog(t, g.tGrass, g.tGrass + 0.9);
    if (gk > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(1, gk * 1.5); ctx.lineCap = 'round';
      for (let j = 0; j < 6; j++) {
        const a0 = -96 + j * 32, h = -40 + 12 * (j % 2);
        ctx.strokeStyle = A_INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(a0, h); ctx.quadraticCurveTo(a0 + 18, h + 18 * gk, a0 + 36 * gk, h - 4); ctx.stroke();
        ctx.strokeStyle = mixh('#7ED957', '#3E6A6E', n * 0.6); ctx.lineWidth = 3.5; ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
function rbFeather(ctx, len, n) {   // a soft feather standing on its quill at (0, 0)
  aShape(ctx, () => { ctx.moveTo(0, 0); ctx.bezierCurveTo(-len * 0.32, -len * 0.3, -len * 0.22, -len * 0.85, 0, -len); ctx.bezierCurveTo(len * 0.22, -len * 0.85, len * 0.32, -len * 0.3, 0, 0); ctx.closePath(); }, mixh('#FFFFFF', '#D8D4F0', n * 0.4), 3);
  ctx.strokeStyle = 'rgba(46,51,96,0.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -len * 0.9); ctx.stroke();
}
function rbLabel(ctx, u, u0, x, y, s, size, col, sub) {   // like label(), but keeps the caller's fade for the small line too
  const k = springU(u, u0, SPRING.bouncy); if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); otext(ctx, s, 0, 0, size, col); ctx.restore();
  if (sub) { ctx.save(); ctx.globalAlpha *= Math.min(1, k); text(ctx, sub, x, y + size * 0.62, font(34, 800, UI), C.cyan, 'center', 3); ctx.restore(); }
}
function rbSky(ctx, t, u, pan) {   // the tree, the branch, the back of the nest, the robin's guess bubble, the storm cloud, the labels
  if (KEY !== 'robin') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t), g = RB_T(), a2 = rbA2();
  if (dy > H) return;
  const [tx, ty, R, gy] = RB_TREE(), dim = (c) => mixh(c, '#2E3C6E', n * 0.6);
  const storm = bump(t, (g.tWind + g.tStorm) / 2 + 0.4, 1.6), jig = 0.035 * storm * Math.sin(t * 16);
  ctx.save(); ctx.translate(0, dy);
  // trunk + canopy
  aShape(ctx, () => { ctx.moveTo(tx - 44, gy + 14); ctx.quadraticCurveTo(tx - 26, ty + R * 0.7, tx - 22, ty + 20); ctx.lineTo(tx + 22, ty + 20); ctx.quadraticCurveTo(tx + 30, ty + R * 0.7, tx + 48, gy + 14); ctx.closePath(); }, dim('#8A5A3C'), 5);
  ctx.save(); ctx.translate(tx, ty + R); ctx.rotate(jig); ctx.translate(-tx, -ty - R);
  for (const [ddx, ddy, r, c] of [[-0.6, 0.2, 0.6, '#5DB55A'], [0.6, 0.15, 0.6, '#5DB55A'], [0, -0.32, 0.72, '#6CC760'], [-0.28, 0.36, 0.55, '#4FA650'], [0.32, 0.4, 0.55, '#4FA650']]) aShape(ctx, () => ctx.arc(tx + ddx * R, ty + ddy * R, r * R, 0, TAU), dim(c), 5);
  ctx.restore();
  rbBranch(ctx, n);
  rbNestLayer(ctx, t, u, n, false);
  ctx.restore();
  // warm glow round the nest on "warm" (and softly again once the robin sits on the eggs)
  const [nx, ny, ns] = RB_NEST(), wg = Math.max(0.9 * bump(t, g.tWarm + 0.5, 1.2), 0.45 * prog(t, g.tMove + 1, g.tMove + 2.5) * (1 - prog(t, PAN0 + 1, PAN0 + 3)));
  if (wg > 0.01) { ctx.save(); ctx.translate(nx, ny - 60 * ns + dy); aGlow(ctx, 110 * ns, '255,214,120', 0.55 * wg); ctx.restore(); }
  if (!T.kara2) return;
  // the robin's guess: "maybe it's a hat I wear, to keep the wind out of my hair!"
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = RB_BUBBLE(), r = R0 * q;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 132;
      // wind swooshes blowing from the left
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.93), Math.max(0.5, r * 0.7), 0, 0, TAU); ctx.clip();
      ctx.strokeStyle = 'rgba(120,170,230,0.9)'; ctx.lineWidth = 5 * cs; ctx.lineCap = 'round';
      for (let j = 0; j < 3; j++) { const ph = ((t * 0.9 + j / 3) % 1), sx = bx - r * 1.1 + ph * r * 1.2, sy = by - r * 0.35 + j * r * 0.28; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 40 * cs, sy - 10 * cs, sx + 70 * cs, sy + 2 * cs); ctx.stroke(); }
      ctx.restore();
      robin(ctx, bx + 36 * cs, by + 92 * cs, 0.5 * cs, { t, hat: 1, look: -0.3, open: 0, blink: 0, wave: 0.2, sit: 1 });
      ctx.restore();
    }
  }
  // the little storm: a grey cloud huffs wind and a few drops at the nest, which holds tight
  if (storm > 0.01) {
    const [cx, cy] = RB_CLOUD(), cs = P ? 0.8 : 1;
    ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, storm * 1.4);
    ctx.save(); ctx.translate(cx + 30 * (1 - storm), cy); ctx.scale(cs, cs);
    for (const [ox, oy, rr] of [[-50, 10, 38], [0, -12, 50], [52, 6, 40], [10, 22, 40]]) aShape(ctx, () => ctx.arc(ox, oy, rr, 0, TAU), '#B8BFD6', 5);
    ctx.fillStyle = '#B8BFD6'; for (const [ox, oy, rr] of [[-50, 10, 34], [0, -12, 46], [52, 6, 36], [10, 22, 36]]) { ctx.beginPath(); ctx.arc(ox, oy, rr, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(-8, 8); cuteFace(ctx, 22, { open: 0.6 }); ctx.restore();
    ctx.strokeStyle = 'rgba(110,170,240,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let j = 0; j < 5; j++) { const ph = (t * 1.6 + j * 0.37) % 1; const dx0 = -40 + j * 22, dy0 = 60 + ph * 120; ctx.globalAlpha = Math.min(1, storm * 1.4) * (1 - ph); ctx.beginPath(); ctx.moveTo(dx0 + ph * 30, dy0); ctx.lineTo(dx0 + ph * 30 + 8, dy0 + 16); ctx.stroke(); }
    ctx.restore(); ctx.restore();
  }
  // words that explain it, in the clear space between Kara and the tree; gone before the last chorus
  if (t < a2) {
    const [lx, ly] = RB_LABEL(), fs = P ? 72 : 64, A2 = T.animal2 || { t0: g.tWind + 3, t1: g.tWind + 11 }, AL = T.all || { t0: A2.t1 + 2 };
    const fade = 1 - prog(t, Math.min(a2, AL.t0 + 3) - 1.2, Math.min(a2, AL.t0 + 3)); if (fade <= 0.01) return;
    ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = fade;
    const s1 = 1 - prog(t, g.tWind - 0.3, g.tWind + 0.1);
    if (s1 > 0.01) { ctx.save(); ctx.globalAlpha *= s1; rbLabel(ctx, u, U(g.tEggs) + 0.2, lx, ly, 'SAFE AND WARM', fs, '#FFB870', 'a cozy home for eggs'); ctx.restore(); }
    const s2 = 1 - prog(t, A2.t0 - 0.3, A2.t0 + 0.1);
    if (t > g.tWind - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha *= s2; rbLabel(ctx, u, U(g.tWind) + 0.1, lx, ly, 'WIND AND STORM', fs, '#9BE7FF', 'the nest holds tight'); ctx.restore(); }
    const s3 = 1 - prog(t, g.tBabies - 0.4, g.tBabies);
    if (t > A2.t0 - 0.3 && s3 > 0.01) {
      ctx.save(); ctx.globalAlpha *= s3;
      [['TWIGS', g.tTwigs, '#E0A868'], ['GRASS', g.tGrass, '#A6E77A'], ['FEATHERS', g.tFeath, '#FFFFFF']].forEach(([w, t0, c], i) => rbLabel(ctx, u, U(t0), lx + (i - 1) * 30, ly - 40 + (i - 1) * (P ? 86 : 74), w, fs * 0.82, c));
      ctx.restore();
    }
    if (t > g.tBabies - 0.4) rbLabel(ctx, u, U(g.tBabies), lx, ly, 'A HOME FOR BABIES', fs * 0.9, '#FFB3C7', 'baby birds hatch here');
    ctx.restore();
  }
}
function rbGround(ctx, t, n) {}
function rbFore(ctx, t, u, pan) {   // the front wall of the nest, the twigs flying in, little hearts, sparkles
  if (KEY !== 'robin') return;
  const P = M.FORMAT.portrait, g = RB_T(), dy = pan * H * 0.9, n = nightK(t);
  if (dy > H) return;
  ctx.save(); ctx.translate(0, dy);
  rbNestLayer(ctx, t, u, n, true);
  const [nx, ny, ns] = RB_NEST(), [tx, ty] = RB_TREE();
  // twigs flying in from the treetop and landing with a sparkle
  RB_TW.forEach(([x, y, a, len], i) => {
    const tl = g.land[i], fk = prog(t, tl - 0.75, tl);
    if (fk > 0 && fk < 1) {
      const e = E.inOutSine(fk), sx = tx - 40 + 120 * hash01(i, 811), sy = ty - 40, ex = nx + x * ns, ey = ny + y * ns;
      ctx.save(); ctx.translate(lerp(sx, ex, e), lerp(sy, ey, e) - 120 * Math.sin(Math.PI * e)); ctx.rotate(a + (1 - e) * 4 * (i % 2 ? 1 : -1)); ctx.scale(ns, ns); rbTwig(ctx, len, n, 1); ctx.restore();
    }
    const sp = bump(t, tl + 0.12, 0.18);
    if (sp > 0.05) for (let j = 0; j < 3; j++) { const ang = -Math.PI / 2 + (j - 1) * 0.9; star5(ctx, nx + x * ns + Math.cos(ang) * 34, ny + y * ns - 20 + Math.sin(ang) * 26, 8 * sp, '#FFD84A', t + j); }
  });
  // feathers drifting down onto the nest on "feathers"
  [[-62, 0], [58, 0.25], [-10, 0.5]].forEach(([fx, d], j) => {
    const fk = prog(t, g.tFeath - 0.4 + d * 0.6, g.tFeath + 0.5 + d * 0.6); if (fk <= 0 || fk >= 1) return;
    ctx.save(); ctx.translate(nx + fx * ns + 40 * Math.sin(fk * 7 + j) * (1 - fk), ny - 58 * ns - (1 - fk) * 260); ctx.rotate(0.6 * Math.sin(fk * 8 + j)); ctx.scale(ns, ns); rbFeather(ctx, 46, n); ctx.restore();
  });
  // hearts float up on "babies"
  const hk = prog(t, g.tBabies, g.tBabies + 2.2);
  if (hk > 0 && hk < 1) for (let j = 0; j < 3; j++) { const p = clamp(hk * 1.3 - j * 0.15); if (p <= 0 || p >= 1) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); ctx.translate(nx + (j - 1) * 50 * ns + 10 * Math.sin(t * 4 + j), ny - 90 * ns - p * 130); ctx.scale(0.9, 0.9); aShape(ctx, () => { ctx.moveTo(0, 10); ctx.bezierCurveTo(-26, -6, -14, -26, 0, -12); ctx.bezierCurveTo(14, -26, 26, -6, 0, 10); ctx.closePath(); }, '#FF8FB1', 3); ctx.restore(); }
  // a few slow sparkles round the sleeping robin at night
  if (n > 0.5) { const a = prog(n, 0.5, 0.9) * (1 - 0.6 * prog(t, PAN0 + 1, PAN0 + 3)); for (let j = 0; j < 5; j++) { const ang = j * TAU / 5 + t * 0.4; ctx.globalAlpha = a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + j * 1.7))); star5(ctx, nx + Math.cos(ang) * 150 * ns, ny - 120 * ns + Math.sin(ang) * 80 * ns, 7, '#FFF4C7', j); } ctx.globalAlpha = 1; }
  ctx.restore();
}
// ---------------------------------------------------------------- mole: Little Mole and the World Underground
// The right half of the meadow is a cut-away of the ground: soil layers and pebbles under the grass, a molehill.
// As Kara names them, wiggly worms, roots, a sleeping seed and the mole's tunnels appear underground; on "grow" the
// seed sprouts into a flower; in the chorus the mole digs down into its cosy burrow, where it sleeps under the night sky.
const MO_K = () => (M.FORMAT.portrait ? 0.88 : 1);
function MO_P(x, y) { return M.FORMAT.portrait ? [(x - 700) * 0.88, (y - 612) * 0.88 + 1330] : [x, y]; }   // scene (16:9 units) -> screen
function moXf(ctx) { if (M.FORMAT.portrait) { ctx.translate(-700 * 0.88, 1330 - 612 * 0.88); ctx.scale(0.88, 0.88); } }
const MO_SURF = (x) => 612 + 7 * Math.sin(x / 150);
const MO_HILL = [1530, 614];                   // molehill: hole centre on the surface
const MO_CH = [1668, 908, 186, 100];           // burrow chamber: centre x, y, radius x, y
const MO_SEED = [1080, 800];
const MO_FLOWERS = [[1745, '#FF8FB1'], [1885, '#FFD166']];
const MO_BUB = [905, 405, 128, [[1135, 455, 11], [1062, 432, 17]]];
const MO_LABEL = [840, 500];
function moPath(pts, n = 40) {   // sample a chain of cubic beziers [p0, c1, c2, p1, c1, c2, p2, ...] into points + cumulative length
  const out = [[pts[0][0], pts[0][1], 0]];
  for (let j = 0; j + 3 < pts.length; j += 3) for (let i = 1; i <= n; i++) {
    const u = i / n, v = 1 - u, P0 = pts[j], P1 = pts[j + 1], P2 = pts[j + 2], P3 = pts[j + 3];
    const x = v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], y = v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1];
    const L = out[out.length - 1]; out.push([x, y, L[2] + Math.hypot(x - L[0], y - L[1])]);
  }
  return out;
}
function moAt(path, f) {   // point + angle at fraction f of a sampled path
  const L = path[path.length - 1][2] * clamp(f); let i = 1; while (i < path.length - 1 && path[i][2] < L) i++;
  const a = path[i - 1], b = path[i], k = (L - a[2]) / Math.max(1e-6, b[2] - a[2]);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])];
}
function moStroke(ctx, path, f) { const L = path[path.length - 1][2] * f; ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]); for (let i = 1; i < path.length; i++) { if (path[i][2] > L) { const [x, y] = moAt(path, f); ctx.lineTo(x, y); break; } ctx.lineTo(path[i][0], path[i][1]); } }
const MO_TUN = [   // the mole's tunnels: from the molehill down to the chamber, from the chamber off to the left, and a short one to the right
  moPath([[1530, 628], [1500, 690], [1430, 760], [1505, 838]]),
  moPath([[1490, 940], [1380, 990], [1260, 960], [1170, 905], [1080, 850], [990, 860], [930, 940]]),
  moPath([[1846, 930], [1880, 960], [1910, 990], [1950, 1000]]),
];
const MO_ROOTS = MO_FLOWERS.map(([x], i) => [   // a main root and side roots under each flower
  moPath([[x, 618], [x - 8, 660], [x + 10, 700], [x - 4, 760]]),
  moPath([[x - 2, 650], [x - 24, 664], [x - 40, 690], [x - 52, 712]]),
  moPath([[x + 2, 676], [x + 22, 690], [x + 34, 712], [x + 40, 736]]),
  moPath([[x - 2, 712], [x - 18, 726], [x - 22, 748], [x - 30, 770]]),
]);
const MO_PEB = Array.from({ length: 26 }, (_, i) => [820 + hash01(i, 901) * 1100, 660 + hash01(i, 902) * 520, 6 + 9 * hash01(i, 903), hash01(i, 904) * 3]);
let _mot = null;
function MO_T() {   // when the key words are sung
  if (_mot) return _mot;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 15, t1: 25 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16 }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const tWorms = f('kara2', /^worm/i) ?? K2.t0, tRoots = f('kara2', /^root/i) ?? tWorms + 0.8, tSeeds = f('kara2', /^seed/i) ?? tRoots + 0.8;
  const tTunnels = f('kara2', /^tunnel/i) ?? K2.t0 + 3, tDeep = f('kara2', /^deep/i) ?? tTunnels + 1.5;
  const tWiggly = f('animal2', /^wiggl/i) ?? A2.t0, tGrow = f('animal2', /^grow/i) ?? A2.t0 + 2, tFriends = f('animal2', /^friend/i) ?? A2.t0 + 3.5;
  const AL = T.all || { t0: A2.t1 + 4, t1: A2.t1 + 14 };
  const digs = wordsIn('all', /^dig/i).map((w) => w.t0), tUnder = f('all', /^underground/i) ?? AL.t0 + 1.5;
  const tBeetle = f('all', /^beetle/i) ?? AL.t0 + 6;
  const a2 = LINES.find((L) => L.section === 'all2'), digs2 = a2 ? allWords(/^dig/i).map((w) => w.t0).filter((x) => x >= a2.t0 - 0.1) : [];
  const tPop = Math.max(6, K1.t0 - 1.9);
  return (_mot = { tPop, tWorms, tRoots, tSeeds, tTunnels, tDeep, tWiggly, tGrow, tFriends, digs, digs2, tUnder, tDive: tUnder - 0.2, tBeetle, a2: a2 ? a2.t0 : AL.t1 + 6 });
}
function moDive(t) { const g = MO_T(); return prog(t, g.tDive, g.tDive + 0.9); }            // 0..1 above ground -> into the hole
function moLand(t) { const g = MO_T(); return prog(t, g.tDive + 1.0, g.tDive + 1.6); }      // 0..1 drops into the chamber
function moMoleXY(t) {   // where the mole's feet are in scene units + its scale factor + which stage
  const g = MO_T(), d = moDive(t), l = moLand(t), [hx, hy] = MO_HILL;
  if (t < g.tPop + 1.3) {   // intro: hidden underground while the title shows, then pops out of the molehill and hops to its place
    const r = E.outBack(prog(t, g.tPop, g.tPop + 0.5), 1.4), h = E.inOutSine(prog(t, g.tPop + 0.5, g.tPop + 1.3));
    if (h <= 0) return [hx, hy - 36 + 270 * (1 - r), 1, -1];
    return [lerp(hx, 1290, h), lerp(hy - 36, 612, h) - 90 * Math.sin(Math.PI * h), 1, 0];
  }
  if (d <= 0) return [1290, 612, 1, 0];
  if (l <= 0) {
    const a = E.inOutSine(clamp(d / 0.55)), b = E.inCubic(clamp((d - 0.55) / 0.45));
    return [lerp(1290, hx, a), lerp(612, hy - 36, a) - 90 * Math.sin(Math.PI * a) + 270 * b, 1, 1];
  }
  const e = E.outBounce ? E.outBounce(l) : E.outBack(l, 1.2), [cx, cy, , ry] = MO_CH;
  return [lerp(1515, cx - 30, E.inOutSine(l)), lerp(800, cy + ry * 0.78, e), 0.72, 2];
}
function moSoilCol(n, c) { return mixh(c, '#2A2448', n * 0.62); }
function moSoilShape(ctx) {   // the raised meadow on the right with its cut-away face
  ctx.moveTo(760, 1500); ctx.lineTo(760, 905); ctx.bezierCurveTo(850, 860, 900, 640, 990, MO_SURF(990));
  for (let x = 1000; x <= 1940; x += 20) ctx.lineTo(x, MO_SURF(x));
  ctx.lineTo(1940, 1500); ctx.closePath();
}
function moGround(ctx, t, n) {   // soil, pebbles, roots, tunnels, chamber, seed, worms, molehill (inside ground()'s pan transform)
  if (KEY !== 'mole') return;
  const g = MO_T();
  ctx.save(); moXf(ctx);
  aShape(ctx, () => moSoilShape(ctx), moSoilCol(n, '#9A6A42'), 6);
  ctx.save(); ctx.beginPath(); moSoilShape(ctx); ctx.clip();
  // soil layers
  for (const [y0, c] of [[700, '#8A5C38'], [830, '#7A5032'], [960, '#6A452C']]) { ctx.fillStyle = moSoilCol(n, c); ctx.beginPath(); ctx.moveTo(700, 1500); ctx.lineTo(700, y0); for (let x = 700; x <= 1960; x += 40) ctx.lineTo(x, y0 + 14 * Math.sin(x / 90 + y0)); ctx.lineTo(1960, 1500); ctx.closePath(); ctx.fill(); }
  for (const [x, y, r, a] of MO_PEB) aShape(ctx, () => ctx.ellipse(x, y, r * 1.3, r, a, 0, TAU), moSoilCol(n, '#B9A48E'), 3);
  // grass rim along the top
  ctx.fillStyle = mixh('#6DBB68', '#243270', n);
  ctx.beginPath(); ctx.moveTo(700, 0); for (let x = 700; x <= 1960; x += 20) ctx.lineTo(x, Math.max(0, MO_SURF(x) + 26)); ctx.lineTo(1960, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  // grass tufts on the surface
  ctx.strokeStyle = mixh('#4E9E4C', '#22306A', n); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = 1000 + i * 36 + 10 * hash01(i, 911), y = MO_SURF(x) + 2; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x - 10, y - 14); ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 18); ctx.moveTo(x + 6, y); ctx.lineTo(x + 11, y - 13); ctx.stroke(); }
  // roots under the flowers grow down on "roots"
  const rk = prog(t, g.tRoots - 0.1, g.tRoots + 1.3);
  if (rk > 0) MO_ROOTS.forEach((rs) => rs.forEach((p, j) => {
    const f = clamp(rk * 1.6 - j * 0.2); if (f <= 0) return;
    ctx.lineCap = 'round'; ctx.strokeStyle = A_INK; ctx.lineWidth = j ? 9 : 13; moStroke(ctx, p, f); ctx.stroke();
    ctx.strokeStyle = moSoilCol(n, '#F2DDB0'); ctx.lineWidth = j ? 4 : 7; moStroke(ctx, p, f); ctx.stroke();
  }));
  // the tunnels dig themselves on "tunnels"; the burrow chamber (cosy room) opens at their end. Two passes (ink, then
  // inside) so the tunnels and the chamber join without lines between them.
  const tk = prog(t, g.tTunnels - 0.2, g.tDeep + 0.8), ck = prog(t, g.tTunnels + 0.4, g.tDeep + 1.0);
  const [cx, cy, rx, ry] = MO_CH, ce = ck > 0 ? E.outBack(ck, 1.2) : 0, inside = moSoilCol(n, '#4A2E1E');
  for (const pass of [0, 1]) {
    MO_TUN.forEach((p, j) => {
      const f = clamp(tk * 1.4 - j * 0.2); if (f <= 0) return;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = pass ? inside : A_INK; ctx.lineWidth = pass ? 52 : 62; moStroke(ctx, p, f); ctx.stroke();
    });
    if (ce > 0) { ctx.fillStyle = pass ? inside : A_INK; ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(0.5, (rx + (pass ? -2 : 4)) * ce), Math.max(0.5, (ry + (pass ? -2 : 4)) * ce), 0, 0, TAU); ctx.fill(); }
  }
  if (ck > 0) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(ce, ce);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx - 3, ry - 3, 0, 0, TAU); ctx.clip();
    const glow = prog(n, 0.4, 0.9); if (glow > 0) aGlow(ctx, 90, '255,196,110', 0.5 * glow);
    // leafy bed on the floor
    for (let i = 0; i < 9; i++) { const lx = -110 + i * 28, ly = ry * 0.78 + 4 * Math.sin(i * 2); aShape(ctx, () => ctx.ellipse(lx, ly, 30, 13, (i % 2 ? 0.4 : -0.4), 0, TAU), mixh(['#E8A64A', '#9CCB5A', '#D9774A'][i % 3], '#5A4A6A', n * 0.5), 3); }
    // a glowing mushroom lamp on the right
    ctx.save(); ctx.translate(rx * 0.68, ry * 0.7);
    aShape(ctx, () => { ctx.rect(-6, -34, 12, 34); }, '#F6E7CF', 3);
    const lampG = 0.35 + 0.65 * glow; aGlow(ctx, 24, '255,220,140', 0.7 * lampG);
    aShape(ctx, () => { ctx.ellipse(0, -36, 26, 18, 0, Math.PI, TAU); ctx.closePath(); }, mixh('#FF8A65', '#FFC46B', glow), 3);
    ctx.fillStyle = '#FFF4E0'; for (const [sx, sy] of [[-12, -42], [6, -46], [14, -38]]) { ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.restore(); ctx.restore();
  }
  // the sleeping seed: pops in on "seeds", snoozes, and sprouts on "grow" (a green shoot up to a new flower)
  const sk = springU(U(t), U(g.tSeeds), SPRING.bouncy), gk = prog(t, g.tGrow, g.tGrow + 1.6);
  if (sk > 0.01) {
    const [sx, sy] = MO_SEED;
    if (gk > 0) {   // shoot
      const top = lerp(sy - 30, MO_SURF(sx) - 70, E.outCubic(gk));
      ctx.lineCap = 'round'; ctx.strokeStyle = A_INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(sx, sy - 20); ctx.quadraticCurveTo(sx + 14, (sy + top) / 2, sx, top); ctx.stroke();
      ctx.strokeStyle = mixh('#6CC760', '#2E5A6E', n * 0.6); ctx.lineWidth = 6; ctx.stroke();
      for (const d of [-1, 1]) { const lk = clamp(gk * 2 - 0.6); if (lk > 0) { ctx.save(); ctx.translate(sx + 4, lerp(sy - 30, top, 0.55)); ctx.rotate(d * 0.9); ctx.scale(lk, lk); aShape(ctx, () => ctx.ellipse(d * 18, 0, 20, 9, 0, 0, TAU), mixh('#7ED957', '#2E5A6E', n * 0.6), 3); ctx.restore(); } }
      const fk = clamp(gk * 1.6 - 0.6); if (fk > 0) { ctx.save(); ctx.translate(sx, top); ctx.scale(E.outBack(fk, 1.6), E.outBack(fk, 1.6)); moFlower(ctx, '#C59BFF', n, t); ctx.restore(); }
      // little roots under the seed
      ctx.strokeStyle = moSoilCol(n, '#F2DDB0'); ctx.lineWidth = 4; for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(sx + d * 6, sy + 18); ctx.quadraticCurveTo(sx + d * 18, sy + 34, sx + d * 22, sy + 34 + 26 * gk); ctx.stroke(); }
    }
    ctx.save(); ctx.translate(sx, sy); ctx.scale(sk, sk); ctx.rotate(0.06 * Math.sin(t * 1.6));
    aShape(ctx, () => { ctx.moveTo(0, -30); ctx.bezierCurveTo(26, -22, 30, 16, 0, 24); ctx.bezierCurveTo(-30, 16, -26, -22, 0, -30); ctx.closePath(); }, moSoilCol(n * 0.5, '#C98B4E'), 4);
    ctx.strokeStyle = A_INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    const awake = gk > 0.15;
    for (const d of [-1, 1]) { ctx.beginPath(); if (awake) ctx.arc(d * 9, -2, 3.5, 0, TAU); else ctx.arc(d * 9, -4, 6, 0.25, Math.PI - 0.25); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 6, 5, 0.3, Math.PI - 0.3); ctx.stroke();
    aCheeks(ctx, 15, 4, 5);
    ctx.restore();
    if (!awake) for (let i = 0; i < 2; i++) { const p = ((t - g.tSeeds) / 2 + i / 2) % 1; if (t < g.tSeeds + 0.4) break; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * Math.min(1, sk); otext(ctx, 'z', sx + 30 + p * 40, sy - 30 - p * 50, 26 + p * 16, '#FFFFFF'); ctx.restore(); }
  }
  // wiggly worms (on "worms"), wiggling harder on "wiggly"
  const wk = springU(U(t), U(g.tWorms), SPRING.bouncy);
  if (wk > 0.01) [[1275, 728, 1, 0], [1010, 1000, -1, 1.7], [1790, 1050, 1, 3.1]].forEach(([wx, wy, dir, ph], i) => {
    const k = clamp(wk - i * 0.12) ; if (k <= 0.01) return;
    const ex = 1 + 1.2 * bump(t, g.tWiggly + 0.4, 1.4) + 0.8 * hopOn(allWords(/^(wiggl|worm)/i), t, 0.5);
    moWorm(ctx, wx + dir * 14 * Math.sin(t * 0.7 + ph), wy, dir, t * 3 * ex + ph, k, n, ex);
  });
  // molehill on the surface
  const [hx, hy] = MO_HILL;
  aShape(ctx, () => { ctx.moveTo(hx - 96, hy + 10); ctx.quadraticCurveTo(hx - 70, hy - 50, hx, hy - 56); ctx.quadraticCurveTo(hx + 70, hy - 50, hx + 96, hy + 10); ctx.closePath(); }, moSoilCol(n, '#8C5A34'), 5);
  ctx.fillStyle = moSoilCol(n, '#6E4428'); for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(hx - 60 + i * 20, hy - 6 - 30 * Math.sin(Math.PI * (i + 0.5) / 7), 5, 0, TAU); ctx.fill(); }
  aShape(ctx, () => ctx.ellipse(hx, hy - 40, 40, 13, 0, 0, TAU), moSoilCol(n, '#2E1C12'), 4);   // the hole
  // flowers on the surface (their roots are drawn above)
  MO_FLOWERS.forEach(([x, c], i) => { ctx.save(); ctx.translate(x, MO_SURF(x)); ctx.lineCap = 'round'; ctx.strokeStyle = A_INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -60); ctx.stroke(); ctx.strokeStyle = mixh('#6CC760', '#2E5A6E', n * 0.6); ctx.lineWidth = 5; ctx.stroke(); ctx.translate(0, -66); ctx.rotate(0.06 * Math.sin(t * 2 + i)); moFlower(ctx, c, n, t + i); ctx.restore(); });
  ctx.restore();
}
function moFlower(ctx, c, n, t) {
  const pc = mixh(c, '#5A5A90', n * 0.55);
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.1 * Math.sin(t); aShape(ctx, () => ctx.ellipse(Math.cos(a) * 17, Math.sin(a) * 17, 13, 10, a, 0, TAU), pc, 3); }
  aShape(ctx, () => ctx.arc(0, 0, 10, 0, TAU), mixh('#FFB347', '#8A7A70', n * 0.5), 3);
}
function moWorm(ctx, x, y, dir, ph, k, n, ex) {   // a pink earthworm: wavy segmented body, smiley head at one end
  const N = 9, pts = [];
  for (let i = 0; i < N; i++) pts.push([x - dir * i * 13 * k, y + 9 * Math.sin(ph - i * 0.8) * Math.min(1.4, ex)]);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < N; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  ctx.strokeStyle = A_INK; ctx.lineWidth = 24 * k; line(); ctx.stroke();
  ctx.strokeStyle = mixh('#FF9FB0', '#C07F9E', n * 0.45); ctx.lineWidth = 16 * k; line(); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,70,100,0.45)'; ctx.lineWidth = 2.5; for (let i = 2; i < N - 1; i += 2) { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1] - 7 * k); ctx.lineTo(pts[i][0], pts[i][1] + 7 * k); ctx.stroke(); }
  ctx.save(); ctx.translate(pts[0][0], pts[0][1]); ctx.scale(k, k);
  aShape(ctx, () => ctx.arc(0, 0, 13, 0, TAU), mixh('#FFB3C1', '#C890AA', n * 0.45), 3.5);
  ctx.fillStyle = '#16121C'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(dir * 3 + d * 5, -3, 2.6, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = A_INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(dir * 3, 2, 4, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.restore();
}
function moBeetle(ctx, x, y, a, s, n, t) {   // a round shiny blue-green beetle walking along a tunnel floor
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) for (const d of [-1, 1]) { const sw = 4 * Math.sin(t * 14 + i * 2 + d); ctx.beginPath(); ctx.moveTo(i * 12, d * 10); ctx.lineTo(i * 12 + sw, d * 24); ctx.stroke(); }
  aShape(ctx, () => ctx.ellipse(0, 0, 26, 19, 0, 0, TAU), mixh('#3FB3A0', '#3E5A8A', n * 0.4), 3.5);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(18, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-6, -8, 8, 4, -0.2, 0, TAU); ctx.fill();
  aShape(ctx, () => ctx.arc(26, 0, 11, 0, TAU), mixh('#24505A', '#2A3060', n * 0.4), 3);
  ctx.fillStyle = '#fff'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(30, d * 4.5, 3, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = A_INK; ctx.lineWidth = 2.5; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(34, d * 5); ctx.quadraticCurveTo(44, d * 10, 46, d * 18); ctx.stroke(); }
  ctx.restore();
}
function moLabel(ctx, u, u0, x, y, size, col, s, sub) {   // like label(), and the caller's globalAlpha also fades the small line
  const k = springU(u, u0, SPRING.bouncy); if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); otext(ctx, s, 0, 0, size, col); ctx.restore();
  if (sub) { ctx.save(); ctx.globalAlpha *= Math.min(1, k); text(ctx, sub, x, y + size * 0.62, font(32, 800, UI), C.cyan, 'center', 3); ctx.restore(); }
}
function moDragon(ctx, x, y, s, t) {   // the mole's silly guess: a round, friendly green dragon fast asleep and snoring
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const br = 1 + 0.05 * Math.sin(t * 2.4);
  aShape(ctx, () => { ctx.moveTo(70, 20); ctx.quadraticCurveTo(140, 10, 150, -30); ctx.quadraticCurveTo(160, -50, 172, -40); ctx.quadraticCurveTo(150, 30, 60, 40); ctx.closePath(); }, '#7FD48A', 4);   // tail
  aShape(ctx, () => { ctx.moveTo(-20, -40); ctx.quadraticCurveTo(10, -110, 60, -90); ctx.quadraticCurveTo(40, -70, 50, -50); ctx.quadraticCurveTo(20, -60, 10, -40); ctx.closePath(); }, '#B98CF0', 4);   // wing
  ctx.save(); ctx.scale(1, br); aShape(ctx, () => ctx.ellipse(20, 0, 90, 46, 0, 0, TAU), '#7FD48A', 5); ctx.restore();   // body
  aShape(ctx, () => ctx.ellipse(20, 14, 60, 26, 0, 0, TAU), '#E9F5B8', 4);
  for (let i = 0; i < 4; i++) aShape(ctx, () => { const sx = -30 + i * 28; ctx.moveTo(sx, -42 * br); ctx.lineTo(sx + 10, -62 * br); ctx.lineTo(sx + 20, -42 * br); ctx.closePath(); }, '#FFB35C', 3);   // spikes
  aShape(ctx, () => ctx.ellipse(-78, 6, 46, 38, -0.1, 0, TAU), '#7FD48A', 5);   // head resting on the ground
  for (const d of [-1, 1]) aShape(ctx, () => { ctx.moveTo(-84 + d * 18, -26); ctx.lineTo(-90 + d * 26, -52); ctx.lineTo(-74 + d * 18, -30); ctx.closePath(); }, '#FFB35C', 3);   // horns
  ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(-80 + d * 16, 0, 8, 0.2, Math.PI - 0.2); ctx.stroke(); }   // closed eyes
  aCheeks(ctx, 26, 16, 8);
  ctx.fillStyle = A_INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(-110 + d * 0, 14 + d * 6, 2.8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function moSky(ctx, t, u, pan) {   // behind the ground: the dragon guess bubble and the explaining words
  if (KEY !== 'mole') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, g = MO_T();
  if (dy > H) return;
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx0, by0, R0, tails0] = MO_BUB, [bx, by] = MO_P(bx0, by0), r = R0 * q * MO_K(), tails = tails0.map(([a, b, c]) => [...MO_P(a, b), c]);
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.78, by + Math.sin(ang) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 128;
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.93), Math.max(0.5, r * 0.7), 0, 0, TAU); ctx.clip();
      ctx.fillStyle = '#C9946A'; ctx.fillRect(bx - r, by + 40 * cs, 2 * r, r);   // a little underground floor
      moDragon(ctx, bx + 6 * cs, by + 22 * cs, 0.78 * cs, t);
      ctx.restore();
      for (let i = 0; i < 3; i++) { const p = ((t * 0.55) + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.min(1, q) * Math.sin(Math.PI * p); otext(ctx, 'Z', bx - 60 * cs - p * 50 * cs, by - 30 * cs - p * 70 * cs, (26 + 18 * p) * cs, '#7A6CFF'); ctx.restore(); }
      ctx.restore();
    }
  }
  // words that explain it, in the clear sky between Kara and the mole; gone before the last chorus
  if (t < g.a2) {
    const [lx, ly] = P ? [540, 900] : MO_LABEL, fs = P ? 70 : 62, A2 = T.animal2 || { t0: g.tGrow - 2, t1: g.tGrow + 3 }, AL = T.all || { t0: A2.t1 + 2, t1: A2.t1 + 12 };
    const fade = 1 - prog(t, Math.min(g.a2, AL.t1 + 1) - 1.2, Math.min(g.a2, AL.t1 + 1)); if (fade <= 0.01) return;
    ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = fade;
    const s1 = 1 - prog(t, A2.t0 - 0.4, A2.t0);
    if (T.kara2 && t > T.kara2.t0 - 0.5 && s1 > 0.01) { ctx.save(); ctx.globalAlpha *= s1; moLabel(ctx, u, U(T.kara2.t0), lx - 20, ly, fs * 0.92, '#FFB870', 'UNDER THE GROUND', 'roots, seeds, worms and tunnels'); ctx.restore(); }
    const s2 = 1 - prog(t, AL.t0 - 0.4, AL.t0);
    if (t > A2.t0 - 0.4 && s2 > 0.01) { ctx.save(); ctx.globalAlpha *= s2; moLabel(ctx, u, U(A2.t0), lx - 20, ly, fs * 0.8, '#FF9FB0', 'WORMS HELP PLANTS GROW', 'their tunnels let in air and water'); ctx.restore(); }
    if (t > AL.t0 - 0.4) moLabel(ctx, u, U(AL.t0), lx - 20, ly, fs * 0.92, '#9BE7FF', 'A BUSY WORLD BELOW!');
    ctx.restore();
  }
}
function moFore(ctx, t, u, pan) {   // in front of the mole: the beetle in the tunnel, dirt puffs when it digs, night sparkles over the burrow
  if (KEY !== 'mole') return;
  const g = MO_T(), dy = pan * H * 0.9, n = nightK(t);
  if (dy > H) return;
  ctx.save(); ctx.translate(0, dy); moXf(ctx);
  // the beetle trundles along the left tunnel in the chorus ("beetles too") and stays
  const bk = prog(t, g.tBeetle - 1.2, g.tBeetle + 3.5);
  if (bk > 0) { const [x, y, a] = moAt(MO_TUN[1], 1 - 0.72 * E.inOutSine(bk)); moBeetle(ctx, x, y + 8, a + Math.PI, 0.9, n, bk < 1 ? t : 0); }
  // dirt puffs at the molehill while the mole digs and dives
  const [hx, hy] = MO_HILL;
  const digT = [g.tPop, ...g.digs, g.tDive + 0.6];
  for (const d0 of digT) { const p = prog(t, d0, d0 + 0.8); if (p <= 0 || p >= 1) continue; for (let j = 0; j < 6; j++) { const a = -Math.PI / 2 + (j - 2.5) * 0.4; ctx.save(); ctx.globalAlpha = 1 - p; aShape(ctx, () => ctx.arc(hx + Math.cos(a) * 110 * p, hy - 44 + Math.sin(a) * 90 * p + 120 * p * p, 9 - 4 * p, 0, TAU), moSoilCol(n, '#8C5A34'), 3); ctx.restore(); } }
  // after the mole has dug down: dig dust in the chamber on every "dig", stars twinkling over the burrow at night
  if (moLand(t) > 0.9) {
    const [cx, cy, rx, ry] = MO_CH;
    for (const d0 of [...g.digs, ...g.digs2]) { const p = prog(t, d0, d0 + 0.7); if (p <= 0 || p >= 1) continue; for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * 0.5; ctx.save(); ctx.globalAlpha = 1 - p; ctx.fillStyle = moSoilCol(n, '#A0703F'); ctx.beginPath(); ctx.arc(cx - 30 + Math.cos(a) * 80 * p, cy + ry * 0.4 + Math.sin(a) * 60 * p + 60 * p * p, 6, 0, TAU); ctx.fill(); ctx.restore(); } }
    if (n > 0.5) { const a = prog(n, 0.5, 0.9) * (1 - 0.6 * prog(t, PAN0 + 1, PAN0 + 3)); for (let j = 0; j < 5; j++) { ctx.globalAlpha = a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + j * 1.7))); star5(ctx, cx - 150 + j * 75, MO_SURF(cx) - 60 - 30 * Math.sin(j * 1.3), 8, '#FFF4C7', j); } ctx.globalAlpha = 1; }
  }
  ctx.restore();
}
// ---------------------------------------------------------------- ladybug: Little Ladybug and the Spots
// A tall daisy grows on the right of the meadow; the ladybug sits on its big leaf. Kara asks about the spots, the
// ladybug guesses (thought bubble: it rolls into a paint pot and the splashes become dots); a bluebird flies close,
// sees the bright spots, pulls a yucky face and flies away; in the choruses big numbers pop up as each spot glows
// (1-2-3-4, then 5-6-7 on "count some more"); after the last chorus the ladybug flies up onto the daisy and sleeps.
function LB_P(x, y) { return M.FORMAT.portrait ? [(x - 700) * 0.88, (y - 612) * 0.88 + 1330] : [x, y]; }   // scene (16:9 units) -> screen
function lbXf(ctx) { if (M.FORMAT.portrait) { ctx.translate(-700 * 0.88, 1330 - 612 * 0.88); ctx.scale(0.88, 0.88); } }
const LB_K = () => (M.FORMAT.portrait ? 0.88 : 1);
const LB_STEM = [1645, 1010];             // stem foot (in the grass)
const LB_FLOWER = [1735, 470, 1];         // daisy centre x, y, scale
const LB_LEAF0 = [1628, 792], LB_LEAFTIP = [1205, 700];
const LB_SEAT = () => LB_P(1420, 700);    // ladybug's feet on the leaf
const LB_BED = () => LB_P(1735, 476);     // ladybug's feet on the daisy at night
const LB_BUBBLE = [985, 440];
const LB_LABEL = [905, 640];
const LB_NUMCOL = ['#FFD166', '#FF8FB1', '#9BE7FF', '#A6E77A', '#FFB870', '#C9B6FF', '#FFFFFF'];
const LB_NUMANG = [-2.2, -0.94, Math.PI, 0, 2.35, 0.79, Math.PI / 2];
let _lbt = null;
function LB_T() {   // when the key words are sung
  if (_lbt) return _lbt;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 19, t1: 26.5 }, A1 = T.animal1 || { t0: 37.5, t1: 44.3 }, K2 = T.kara2 || { t0: 56, t1: 64 }, A2 = T.animal2 || { t0: 74.4, t1: 81.3 };
  const tSpots1 = f('kara1', /^spots/i) ?? K1.t1 - 2;
  const tRoll = f('animal1', /^roll/i) ?? A1.t0 + 1.2, tPaint = f('animal1', /^paint/i) ?? A1.t0 + 2.8, tSplash = f('animal1', /^splash/i) ?? A1.t1 - 1.6, tDot = f('animal1', /^dot/i) ?? A1.t1 - 0.4;
  const tBright = f('kara2', /^bright/i) ?? K2.t0 + 0.5, tSay = f('kara2', /^say/i) ?? K2.t0 + 1.2, tDont = f('kara2', /^don/i) ?? K2.t0 + 2.3;
  const tBirds = f('kara2', /^birds/i) ?? K2.t0 + 4.6, tSafe = f('kara2', /^safe/i) ?? K2.t1 - 1.8;
  const tSpotty = f('animal2', /^spotty/i) ?? A2.t0 + 0.5, tSafe2 = f('animal2', /^safe/i) ?? A2.t1 - 1.7, tSmile = f('animal2', /^smile/i) ?? A2.t1 - 0.6;
  const bird0 = K2.t0 - 0.9, bird1 = tSay, bird2 = tBirds + 0.1, bird3 = bird2 + 2.6;
  const counts = [], shows = [];   // [time, spot index]; [section, from, to]
  for (const sec of ['all', 'all2']) {
    const S = sec === 'all' ? T.all : LINES.filter((L) => L.section === 'all2').length ? { lines: LINES.filter((L) => L.section === 'all2') } : null; if (!S) continue;
    const ws = S.lines.flatMap((L) => L.words), fw = (re) => { const w = ws.find((x) => re.test(x.w)); return w ? w.t0 : null; };
    const nums = [/^one/i, /^two/i, /^three/i, /^four/i].map(fw), more = fw(/^more/i), red = fw(/^red/i);
    nums.forEach((t0, i) => { if (t0 != null) counts.push([t0, i]); });
    if (more != null) for (let i = 4; i < 7; i++) counts.push([more + (i - 4) * 0.32, i]);
    if (nums[0] != null) shows.push([nums[0] - 0.3, (red ?? nums[0] + 9) - 0.2]);
  }
  const shiny = allWords(/^shiny/i).map((w) => w.t0);
  const A2L = LINES.filter((L) => L.section === 'all2'), endSing = A2L.length ? A2L[A2L.length - 1].t1 : (T.all ? T.all.t1 : 120);
  const O = T.outro || { t0: endSing + 10 };
  const tMove = Math.min(endSing + 1.6, O.t0 - 3.5);
  const tNight = wordT(/^goodnight/i) ?? O.t0 + 1.2;
  return (_lbt = { tSpots1, tRoll, tPaint, tSplash, tDot, tBright, tSay, tDont, tBirds, tSafe, tSpotty, tSafe2, tSmile, bird0, bird1, bird2, bird3, counts, shows, shiny, tMove, tNight });
}
function lbPos(t) {   // ladybug feet on screen (before the end pan): x, y, scale, flying (0..1)
  const g = LB_T(), [sx, sy] = LB_SEAT(), [bx, by] = LB_BED(), m = E.inOutSine(prog(t, g.tMove, g.tMove + 1.7));
  const fly = clamp(prog(t, g.tMove - 0.4, g.tMove)) * (1 - prog(t, g.tMove + 1.7, g.tMove + 2.1));
  return [lerp(sx, bx, m) + 30 * Math.sin(Math.PI * 2 * m) * LB_K(), lerp(sy, by, m) - 170 * LB_K() * Math.sin(Math.PI * m) - 14 * fly * Math.sin(t * 6), lerp(1, 0.6, m), fly];
}
function lbGlow(i, t) {   // how bright spot i glows right now
  const g = LB_T();
  let v = 0.9 * bump(t, g.tSpots1 + 0.15 + i * 0.13, 0.28) + 0.8 * bump(t, g.tSpotty + 0.15 + i * 0.13, 0.28);
  v = Math.max(v, 0.85 * prog(t, g.tBright - 0.1, g.tBright + 0.4) * (1 - prog(t, g.tBirds + 0.4, g.tBirds + 1.4)));
  for (const s of g.shiny) v = Math.max(v, 0.7 * bump(t, s + 0.1 + i * 0.1, 0.25));
  for (const [t0, j] of g.counts) if (j === i) v = Math.max(v, bump(t, t0 + 0.15, 0.4), 0.3 * (t > t0 && g.shows.some(([a, b]) => t0 >= a && t0 <= b && t < b) ? 1 : 0));
  return Math.min(1, v);
}
function lbBirdPos(t) {   // the bluebird: x, y (screen), facing right?, flap speed
  const g = LB_T(), K = LB_K();
  const A = LB_P(-140, 250), B = LB_P(1185, 505), C = LB_P(-220, 110);
  if (t < g.bird1) { const k = E.outCubic(prog(t, g.bird0, g.bird1)); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - 60 * K * Math.sin(Math.PI * k), true, 1]; }
  if (t < g.bird2) { const back = 34 * K * E.outBack(prog(t, g.tDont + 0.4, g.tDont + 0.9)); return [B[0] - back, B[1] + 10 * Math.sin(t * 5) - back * 0.6, true, 1]; }
  const k = E.inCubic(prog(t, g.bird2 + 0.2, g.bird3)); return [lerp(B[0] - 34 * K, C[0], k), lerp(B[1] - 20 * K, C[1], k) - 80 * K * Math.sin(Math.PI * k), false, 1];
}
function lbBird(ctx, x, y, s, st) {   // a little round bluebird seen from the side, facing right (st.right) or left; st.yuck pulls a face
  const t = st.t, yk = st.yuck || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(st.right ? s : -s, s);
  const blue = '#5AAAE8', blueD = '#3C86C9', belly = '#FFF1DC';
  aShape(ctx, () => { ctx.moveTo(-50, -6); ctx.lineTo(-100, -30); ctx.lineTo(-96, 4); ctx.lineTo(-104, 22); ctx.closePath(); }, blueD, 5);   // tail
  aShape(ctx, () => ctx.ellipse(0, 0, 62, 48, 0, 0, TAU), blue);                    // body
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 59, 45, 0, 0, TAU); ctx.clip(); ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(18, 30, 46, 32, 0, 0, TAU); ctx.fill(); ctx.restore();
  aShape(ctx, () => ctx.arc(46, -40, 36, 0, TAU), blue);                             // head
  aShape(ctx, () => { ctx.moveTo(76, -48); ctx.lineTo(104, -38 + 4 * yk); ctx.lineTo(76, -30); ctx.closePath(); }, '#FFB13D', 4);   // beak
  if (yk > 0.4) {   // squeezed-shut "yuck" eyes and a little tongue
    ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(48, -56); ctx.lineTo(60, -50); ctx.lineTo(48, -44); ctx.stroke();
    aShape(ctx, () => ctx.ellipse(92, -28, 8, 6, 0.5, 0, TAU), '#FF7FA3', 3);
  } else { ctx.fillStyle = '#16121C'; ctx.beginPath(); ctx.arc(56, -50, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(53, -53, 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,120,150,0.55)'; ctx.beginPath(); ctx.ellipse(50, -26, 9, 6, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(-6, -14); ctx.rotate(-0.3 - 0.75 * Math.sin(t * 22) * (st.flap ?? 1));                  // wing
  aShape(ctx, () => ctx.ellipse(-14, -26, 22, 44, -0.5, 0, TAU), blueD, 5); ctx.restore();
  ctx.restore();
}
function lbBubble(ctx, t, u, dy) {   // the ladybug's guess: it rolls into a paint pot and every splash becomes a dot
  if (!T.animal1) return;
  const g = LB_T(), q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
  if (q <= 0.01) return;
  const [bx, by] = LB_P(...LB_BUBBLE), K = LB_K(), r = 150 * q * K, tails = [LB_P(1240, 640), LB_P(1170, 588)];
  ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
  tails.forEach(([qx, qy], j) => aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, (j ? 18 : 11) * q * K), 0, TAU), '#FFFFFF', 4));
  ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const a = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * r * 0.78, by + Math.sin(a) * r * 0.58, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const a = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * r * 0.78, by + Math.sin(a) * r * 0.58, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.95), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
  const cs = r / 150;
  ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.93), Math.max(0.5, r * 0.7), 0, 0, TAU); ctx.clip();
  // the paint pot on the left, tipping over on "paint"
  const tip = E.outBack(prog(t, g.tPaint - 0.2, g.tPaint + 0.4)), px = bx - 78 * cs, py = by + 30 * cs;
  ctx.save(); ctx.translate(px, py + 40 * cs); ctx.rotate(1.1 * tip); ctx.translate(0, -40 * cs); ctx.scale(cs, cs);
  aShape(ctx, () => { ctx.moveTo(-30, -38); ctx.lineTo(30, -38); ctx.lineTo(26, 40); ctx.lineTo(-26, 40); ctx.closePath(); }, '#9BB8D9', 4);
  aShape(ctx, () => ctx.ellipse(0, -38, 30, 9, 0, 0, TAU), '#2A2638', 4);
  ctx.fillStyle = '#FFFFFF'; ctx.font = font(26, 800, UI); ctx.textAlign = 'center'; ctx.fillText('PAINT', 0, 10);
  ctx.restore();
  // black paint splashes flying from the pot onto the little ladybug
  const sp = prog(t, g.tSplash - 0.4, g.tDot + 0.4);
  if (sp > 0 && sp < 1) for (let j = 0; j < 7; j++) {
    const k = clamp(sp * 1.6 - j * 0.09); if (k <= 0 || k >= 1) continue;
    const [sx, sy] = LB_SPOTS[j], ex = bx + 40 * cs + sx * 0.36 * cs, ey = by + 62 * cs + sy * 0.36 * cs;
    ctx.fillStyle = '#2A2638'; ctx.beginPath(); ctx.arc(lerp(px + 20 * cs, ex, k), lerp(py - 10 * cs, ey, k) - 70 * cs * Math.sin(Math.PI * k), 7 * cs, 0, TAU); ctx.fill();
  }
  // the little ladybug: rolls on "rolled", its spots pop in one by one as the splashes land
  const roll = TAU * E.inOutSine(prog(t, g.tRoll - 0.1, g.tRoll + 1.0)), nSp = clamp(prog(t, g.tSplash, g.tDot + 0.3)) * 7;
  ladybug(ctx, bx + 40 * cs, by + 62 * cs, 0.36 * cs, { t, roll, spots: nSp, look: -0.4, blink: 0, open: 0, wave: 0.3 });
  ctx.restore(); ctx.restore();
}
function lbLabel(ctx, u, u0, x, y, s, size, col, sub) {   // like label(), but keeps the caller's fade for the small line too
  const k = springU(u, u0, SPRING.bouncy); if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); otext(ctx, s, 0, 0, size, col); ctx.restore();
  if (sub) { ctx.save(); ctx.globalAlpha *= Math.min(1, k); text(ctx, sub, x, y + size * 0.62, font(34, 800, UI), C.cyan, 'center', 3); ctx.restore(); }
}
function lbSky(ctx, t, u, pan) {   // thought bubble + the words that explain it (between Kara and the leaf)
  if (KEY !== 'ladybug') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, g = LB_T();
  if (dy > H) return;
  lbBubble(ctx, t, u, dy);
  if (!T.kara2 || !T.all) return;
  const [lx, ly] = LB_P(...LB_LABEL), fs = P ? 64 : 64;
  const fade = 1 - prog(t, T.all.t0 - 1.4, T.all.t0 - 0.4); if (fade <= 0.01) return;
  ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = fade;
  const s1 = 1 - prog(t, g.tBirds - 0.3, g.tBirds + 0.1);
  if (t > g.tBright - 0.4 && s1 > 0.01) { ctx.save(); ctx.globalAlpha *= s1; lbLabel(ctx, u, U(g.tBright), lx, ly, 'BRIGHT SPOTS', fs, '#FF8A8A', 'they say: please don\u2019t eat me!'); ctx.restore(); }
  const s2 = 1 - prog(t, T.animal2 ? T.animal2.t0 - 0.4 : g.tSafe + 6, T.animal2 ? T.animal2.t0 : g.tSafe + 6.4);
  if (t > g.tBirds - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha *= s2; lbLabel(ctx, u, U(g.tBirds) + 0.1, lx, ly, 'BIRDS FLY BY', fs, '#9BE7FF', 'ladybugs taste yucky to birds'); ctx.restore(); }
  const s3 = 1 - prog(t, g.tSafe2 - 0.4, g.tSafe2);
  if (T.animal2 && t > T.animal2.t0 - 0.4 && s3 > 0.01) { ctx.save(); ctx.globalAlpha *= s3; lbLabel(ctx, u, U(T.animal2.t0), lx, ly, 'RED AND SPOTTY', fs, '#FF8A8A', 'a warning coat'); ctx.restore(); }
  if (t > g.tSafe2 - 0.4) lbLabel(ctx, u, U(g.tSafe2), lx, ly, 'SAFE AND SOUND', fs, '#A6E77A', 'birds leave ladybugs alone');
  ctx.restore();
}
function lbPlant(ctx, t, n) {   // the tall daisy: stem, a second small leaf, the big leaf the ladybug sits on, the flower head
  if (KEY !== 'ladybug') return;
  ctx.save(); lbXf(ctx);
  const sw = 6 * Math.sin(t * 0.9), [fx0, fy0] = LB_FLOWER, fx = fx0 + sw, fy = fy0;
  const green = mixh('#5DB55A', '#2E5A6E', n * 0.6), greenL = mixh('#7ED36A', '#3A6A7A', n * 0.6), [x0, y0] = LB_STEM;
  // stem
  ctx.lineCap = 'round';
  ctx.strokeStyle = A_INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(1600, 700, fx, fy + 30); ctx.stroke();
  ctx.strokeStyle = green; ctx.lineWidth = 16; ctx.stroke();
  // small leaf on the right
  aShape(ctx, () => { ctx.moveTo(1622, 900); ctx.quadraticCurveTo(1720, 820, 1830, 850); ctx.quadraticCurveTo(1740, 930, 1622, 900); ctx.closePath(); }, green, 5);
  ctx.strokeStyle = 'rgba(46,51,96,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1630, 896); ctx.quadraticCurveTo(1720, 860, 1820, 852); ctx.stroke();
  // the big leaf the ladybug sits on
  const [lx0, ly0] = LB_LEAF0, [lx1, ly1] = LB_LEAFTIP;
  aShape(ctx, () => { ctx.moveTo(lx0, ly0); ctx.quadraticCurveTo(1420, 640, lx1, ly1); ctx.quadraticCurveTo(1430, 850, lx0, ly0); ctx.closePath(); }, greenL, 6);
  ctx.save(); ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.quadraticCurveTo(1420, 640, lx1, ly1); ctx.quadraticCurveTo(1430, 850, lx0, ly0); ctx.closePath(); ctx.clip();
  ctx.fillStyle = green; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(1430, 800, 260, 60, -0.15, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.restore();
  ctx.strokeStyle = 'rgba(46,51,96,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx0 - 10, ly0); ctx.quadraticCurveTo(1420, 735, lx1 + 20, ly1 + 2); ctx.stroke();
  ctx.lineWidth = 3; for (const k of [0.25, 0.5, 0.72]) { const vx = lerp(lx0, lx1, k), vy = lerp(ly0, ly1, k) - 4; ctx.beginPath(); ctx.moveTo(vx, vy + 22); ctx.lineTo(vx - 40, vy + 52); ctx.stroke(); }
  // the daisy: white petals round a big yellow middle; petals glow softly blue at night
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.03 * Math.sin(t * 0.9));
  const pet = mixh('#FFFFFF', '#C9C6EE', n * 0.6), mid = mixh('#FFC93D', '#D9B24E', n * 0.4);
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14; ctx.save(); ctx.rotate(a); aShape(ctx, () => ctx.ellipse(0, -78, 22, 50, 0, 0, TAU), pet, 4.5); ctx.restore(); }
  aShape(ctx, () => ctx.ellipse(0, 0, 52, 46, 0, 0, TAU), mid, 5);
  ctx.fillStyle = 'rgba(200,120,20,0.35)'; for (let i = 0; i < 12; i++) { const a = i * 2.4, rr = 8 + (i % 4) * 9; ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.85, 4, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.restore();
}
function lbFore(ctx, t, u, pan) {   // the bluebird, the counting numbers, sparkles, hearts, night sparkles
  if (KEY !== 'ladybug') return;
  const P = M.FORMAT.portrait, g = LB_T(), dy = pan * H * 0.9, n = nightK(t), K = LB_K();
  if (dy > H) return;
  ctx.save(); ctx.translate(0, dy);
  const [x, y, k] = lbPos(t), S = ASC * k, bob = 6 * Math.sin(t * 2.2), cx = x, cy = y + bob - 96 * S;
  // the bluebird comes close, sees the bright spots, says "yuck" and flies away
  if (t > g.bird0 && t < g.bird3) {
    const [bx, by, right] = lbBirdPos(t), yuck = prog(t, g.tDont + 0.45, g.tDont + 0.6);
    lbBird(ctx, bx, by, 0.95 * K, { t, right, yuck, flap: 1 });
    const ex = springU(u, U(g.tDont) + 0.2, SPRING.bouncy) * (1 - prog(t, g.bird2 - 0.3, g.bird2));
    if (ex > 0.01) { ctx.save(); ctx.translate(bx + 40 * K, by - 110 * K); ctx.scale(ex, ex); otext(ctx, '!', 0, 0, 90, '#FFD166'); ctx.restore(); }
    const yk = springU(u, U(g.tDont + 0.6), SPRING.bouncy) * (1 - prog(t, g.bird2, g.bird2 + 0.4));
    if (yk > 0.01) { ctx.save(); ctx.translate(bx - 120 * K, by - 70 * K); ctx.scale(yk, yk); ctx.rotate(-0.08); otext(ctx, 'YUCK!', 0, 0, 56, '#A6E77A'); ctx.restore(); }
  }
  // counting: a big number pops out next to each spot as it is sung (and 5, 6, 7 on "count some more")
  for (const [a, b] of g.shows) {
    if (t < a || t > b + 0.6) continue;
    const fo = 1 - prog(t, b, b + 0.5);
    for (const [t0, i] of g.counts) {
      if (t0 < a || t0 > b) continue;
      const pk = springU(u, U(t0), SPRING.bouncy); if (pk <= 0.01) continue;
      const ang = LB_NUMANG[i], R = (i === 6 ? 130 : 160) * S / 0.78, nx = cx + Math.cos(ang) * R, ny = cy + Math.sin(ang) * R * 0.92 + 30;
      ctx.save(); ctx.globalAlpha = fo; ctx.translate(nx, ny); ctx.scale(pk, pk); ctx.rotate(0.08 * Math.sin(t * 3 + i)); otext(ctx, String(i + 1), 0, 0, 92, LB_NUMCOL[i]); ctx.restore();
    }
  }
  // sparkles on "shiny"
  for (const s of g.shiny) {
    const sp = prog(t, s, s + 1.4); if (sp <= 0 || sp >= 1) continue;
    for (let j = 0; j < 5; j++) { const a = -2.6 + j * 0.55, rr = 120 * S / 0.78 + 30 * sp; star5(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 12 * Math.sin(Math.PI * clamp(sp * 1.4 - j * 0.08)), '#FFF1A8', t + j); }
  }
  // hearts float up on "smile"
  const hk = prog(t, g.tSmile, g.tSmile + 2.2);
  if (hk > 0 && hk < 1) for (let j = 0; j < 3; j++) { const p = clamp(hk * 1.3 - j * 0.15); if (p <= 0 || p >= 1) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); ctx.translate(cx + (j - 1) * 70 + 10 * Math.sin(t * 4 + j), cy - 140 - p * 130); aShape(ctx, () => { ctx.moveTo(0, 10); ctx.bezierCurveTo(-26, -6, -14, -26, 0, -12); ctx.bezierCurveTo(14, -26, 26, -6, 0, 10); ctx.closePath(); }, '#FF8FB1', 3); ctx.restore(); }
  // slow sparkles round the sleeping ladybug at night
  if (n > 0.5 && t > g.tMove + 1.8) { const a = prog(t, g.tMove + 1.8, g.tMove + 3) * (1 - 0.6 * prog(t, PAN0 + 1, PAN0 + 3)); for (let j = 0; j < 6; j++) { const ang = j * TAU / 6 + t * 0.4; ctx.globalAlpha = a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + j * 1.7))); star5(ctx, cx + Math.cos(ang) * 150 * K, cy - 10 + Math.sin(ang) * 95 * K, 7, '#FFF4C7', j); } ctx.globalAlpha = 1; }
  ctx.restore();
}

// ---------------------------------------------------------------- giraffe: Little Giraffe and the Tall Trees (savanna at sunset)
// A tall acacia on the right; the giraffe's guess (stretching to count stars, peek at the moon and Mars) in a thought bubble;
// on "neck" it stretches right up into the treetop and munches the top leaves; in the last chorus it lies down under the tree.
const GI_GEO = () => (M.FORMAT.portrait
  ? { tree: [800, 1150, 0.9, 1520], far: [[200, 1490, 0.3], [470, 1470, 0.24]], bubble: [470, 1060, 130, [[640, 1300, 12], [580, 1215, 18]]],
      header: [540, 820], fact: [540, 940], moon: [300, 640, 54], top: [930, 1050] }
  : { tree: [1730, 470, 1.25, 885], far: [[560, 860, 0.34], [930, 842, 0.26], [180, 880, 0.3]], bubble: [1010, 470, 140, [[1230, 610, 13], [1150, 548, 19]]],
      header: [860, 580], fact: [860, 590], moon: [1120, 350, 56], top: [1575, 330] });
let _git = null;
function GI_T() {   // when the key words are sung
  if (_git) return _git;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 20, t1: 30 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16 }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const tNeck1 = f('kara1', /^neck/i) ?? K1.t0 + 3, tSky1 = f('kara1', /^sky/i) ?? K1.t1 - 0.5;
  const tStretch = f('animal1', /^stretch/i) ?? A1.t0 + 0.8, tCount = f('animal1', /^count/i) ?? tStretch + 1, tStars = f('animal1', /^stars?/i) ?? tCount + 0.6;
  const tPeek = f('animal1', /^peek/i) ?? A1.t1 - 2.5, tMoon = f('animal1', /^moon/i) ?? tPeek + 1, tMars = f('animal1', /^mars/i) ?? tMoon + 0.8;
  const tNeck2 = f('kara2', /^neck/i) ?? K2.t0 + 1.4, tTrees = f('kara2', /^trees?/i) ?? tNeck2 + 1.5;
  const tMunch = f('kara2', /^munch/i) ?? K2.t1 - 3, tTop = f('kara2', /^top/i) ?? tMunch + 0.8, tNobody = f('kara2', /^nobody/i) ?? tTop + 1;
  const tYummy = f('animal2', /^yumm/i) ?? A2.t0, tHigh2 = f('animal2', /^high/i) ?? tYummy + 2, tSleepy = f('animal2', /^sleep/i) ?? A2.t1 - 2.5;
  const A2L = LINES.filter((L) => L.section === 'all2'), w2 = (re, n = 0) => { const ws = []; for (const L of A2L) for (const w of L.words) if (re.test(w.w)) ws.push(w); return ws[n] ? ws[n].t0 : null; };
  const tLie2 = w2(/^lie/i) ?? (A2L.length ? A2L[A2L.length - 1].t0 : (T.outro ? T.outro.t0 - 3 : T.end - 3));
  const tLie1 = f('all', /^lie/i);
  return (_git = { tNeck1, tSky1, tStretch, tCount, tStars, tPeek, tMoon, tMars, tNeck2, tTrees, tMunch, tTop, tNobody, tYummy, tHigh2, tSleepy, tLie1, tLie2, A2L, w2 });
}
const giA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
let _gimunch = null;
function giMunches() {   // [t0, t1] chewing windows
  if (_gimunch) return _gimunch;
  const g = GI_T(), out = [[g.tMunch - 0.1, (T.kara2 ? T.kara2.t1 : g.tMunch + 2) + 2.5], [g.tYummy - 3, g.tHigh2 + 1.0]];
  for (const w of [...wordsIn('all', /^nibbl/i), ...g.A2L.flatMap((L) => L.words.filter((x) => /^nibbl/i.test(x.w)))]) out.push([w.t0 - 0.1, w.t0 + 1.6]);
  for (const w of wordsIn('outro', /^munch/i)) out.push([w.t0 - 0.05, w.t0 + 0.7]);
  return (_gimunch = out);
}
const giMunchK = (t) => { let m = 0; for (const [a, b] of giMunches()) m = Math.max(m, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b))); return m; };
let _giev = null;
function giEvents() {   // [start, end, {stretch, lean}] neck poses
  if (_giev) return _giev;
  const g = GI_T(), ev = [], add = (t0, t1, p) => { if (t0 != null && t1 != null && t1 > t0) ev.push([t0 - 0.3, t1, p]); };
  add(g.tSky1, g.tSky1 + 1.6, { stretch: 0.35, lean: 0 });
  if (T.animal1) add(g.tStretch, T.animal1.t1 + 0.6, { stretch: 0.55, lean: -0.25 });
  add(g.tNeck2, g.tSleepy, { stretch: 1, lean: 0.8 });
  const sw = [...wordsIn('all', /^stretch/i), ...g.A2L.flatMap((L) => L.words.filter((x) => /^stretch/i.test(x.w)))];
  const all = T.all ? T.all : null;
  const firsts = [];   // "tall, tall giraffe, reaching up so high": reach on "reaching"
  for (const w of [...wordsIn('all', /^reach/i), ...g.A2L.flatMap((L) => L.words.filter((x) => /^reach/i.test(x.w)))]) add(w.t0, w.t0 + 1.8, { stretch: 0.85, lean: 0.7 });
  for (const w of sw) add(w.t0, w.t0 + 0.9, { stretch: 0.75, lean: 0.35 });
  ev.sort((a, b) => a[0] - b[0]);
  return (_giev = ev);
}
function giPose(t) {
  const out = { stretch: 0, lean: 0 };
  for (const [s, e, p] of giEvents()) {
    if (t < s || t > e + 0.6) continue;
    const w = E.inOutSine(prog(t, s, s + 0.55)) * (1 - E.inOutSine(prog(t, e, e + 0.6)));
    out.stretch = Math.max(out.stretch, w * p.stretch); out.lean += w * p.lean;
  }
  out.lean = clamp(out.lean, -1, 1);
  return out;
}
function giLie(t) {
  const g = GI_T(); let k = 0;
  if (g.tLie1 != null && g.tLie1 < giA2() - 3) k = Math.max(k, 0.3 * E.inOutSine(prog(t, g.tLie1, g.tLie1 + 0.8)) * (1 - E.inOutSine(prog(t, g.tLie1 + 2.6, g.tLie1 + 3.6))));
  k = Math.max(k, E.inOutSine(prog(t, g.tLie2, g.tLie2 + 1.4)));
  return k;
}
function giState(t) {   // the giraffe's state for head-position maths (no wobble terms that matter)
  const p = giPose(t), lie = giLie(t), sleep = T.outro ? prog(t, T.outro.t0 + 1.2, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4);
  return { t, stretch: p.stretch * (1 - lie), lean: p.lean * (1 - lie), lie, sleep };
}
function giHeadXY(t) { const [hx, hy] = giHead(giState(t)), [ax, ay] = APOS; return [ax + hx * ASC, ay + hy * ASC]; }
function giTree(ctx, x, y, s, gy, n, big) {   // an acacia: forked trunk and a flat umbrella crown
  const dim = (c) => mixh(c, '#26346A', n * 0.75);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  aShape(ctx, () => { ctx.moveTo(-18, (gy - y) / s + 10); ctx.quadraticCurveTo(-12, 140, -44, 20); ctx.lineTo(-26, 14); ctx.quadraticCurveTo(-2, 78, 4, 66); ctx.quadraticCurveTo(10, 44, 50, 14); ctx.lineTo(62, 24); ctx.quadraticCurveTo(16, 100, 18, (gy - y) / s + 10); ctx.closePath(); }, dim('#9A6A44'), big ? 5 : 6);
  for (const [dx, dyy, rx, ry] of [[-120, 6, 96, 36], [108, 2, 100, 38], [0, -14, 138, 46], [-44, -38, 84, 32], [60, -34, 86, 32]]) aShape(ctx, () => ctx.ellipse(dx, dyy, rx, ry, 0, 0, TAU), dim('#7DB85A'), big ? 5 : 7);
  ctx.fillStyle = dim('#94CF6A'); for (const [dx, dyy, rx, ry] of [[-30, -46, 54, 12], [64, -40, 46, 10], [-128, -8, 42, 10]]) { ctx.beginPath(); ctx.ellipse(dx, dyy, rx, ry, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const GI_LEAVES = [[-180, -52, -0.5], [-156, -70, 0.3], [-130, -58, -0.2], [-190, -26, 0.6], [-166, -40, -0.9], [-142, -80, 0.1], [-118, -74, 0.7]];   // tasty top leaves near where the giraffe reaches (tree units)
function giEaten(t) {   // how many top leaves have been eaten (grows while munching)
  let s = 0; for (const [a, b] of giMunches()) s += Math.max(0, Math.min(t, b) - a);
  return Math.min(GI_LEAVES.length - 2, Math.floor(s / 1.6));
}
function giGround(ctx, t, n) {   // (inside ground's pan translate) dry grass tufts and a few pebbles
  if (KEY !== 'giraffe') return;
  const P = M.FORMAT.portrait;
  for (let i = 0; i < 18; i++) {
    const x = hash01(i, 961) * W, y = (P ? 1560 : 905) + hash01(i, 962) * (P ? 330 : 160), h = 24 + 20 * hash01(i, 963), sw = 0.08 * Math.sin(t * 1.4 + i);
    if (Math.abs(x - APOS[0]) < 130 && Math.abs(y - APOS[1]) < 70) continue;
    if (x < 560 && y > 930) continue;   // under Kara's cloud
    ctx.strokeStyle = mixh(i % 2 ? '#E1C766' : '#A9BE55', '#2E3F78', n * 0.85); ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 6, y); ctx.quadraticCurveTo(x + d * 10, y - h * 0.6, x + d * 18 + sw * h, y - h * (1 - 0.15 * Math.abs(d))); ctx.stroke(); }
  }
  // a low bush on the left of the giraffe (short animals' food)
  const bx = P ? 380 : 980, by = P ? 1585 : 930;
  for (const [dx, dyy, r] of [[-46, -18, 34], [0, -34, 42], [46, -16, 32]]) aShape(ctx, () => ctx.arc(bx + dx, by + dyy, r, 0, TAU), mixh('#86C25E', '#2C4B6E', n * 0.75), 5);
  ctx.fillStyle = mixh('#A3D676', '#3A5C7E', n * 0.75); ctx.beginPath(); ctx.ellipse(bx - 6, by - 52, 22, 8, 0, 0, TAU); ctx.fill();
}
function giSky(ctx, t, u, pan) {   // far acacias, the moon, the big tree with its top leaves, the guess bubble, the labels
  if (KEY !== 'giraffe') return;
  const P = M.FORMAT.portrait, G = GI_GEO(), dy = pan * H * 0.9, n = nightK(t), g = GI_T(), a2 = giA2();
  // moon (rises with the night, stays for the end card)
  if (n > 0.02) { const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n); ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr, '255,246,200', 0.35); aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01); ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); } ctx.restore(); }
  ctx.save(); ctx.translate(0, dy);
  for (const [fx, fy, fs] of G.far) giTree(ctx, fx, fy - 150 * fs, fs, fy, Math.min(1, n + 0.25), false);
  const [tx, ty, ts, gy] = G.tree;
  // sparkle the tree on "trees"
  const tsp = bump(t, g.tTrees + 0.3, 0.7);
  giTree(ctx, tx, ty, ts, gy, n, true);
  // the tasty top leaves (they get eaten while the giraffe munches)
  const eaten = giEaten(t);
  GI_LEAVES.forEach(([lx, ly, la], i) => {
    if (i < eaten) return;
    const kp = springU(u, U(g.tNeck2 + 0.1 * i) - 0.2, SPRING.bouncy); if (kp <= 0.01) return;   // the top leaves sprout when Kara sings about the neck
    const x = tx + lx * ts, y = ty + ly * ts + 2 * Math.sin(t * 2 + i), glow = bump(t, g.tTop + 0.4 + i * 0.05, 0.8);
    ctx.save(); if (glow > 0.02) { ctx.translate(x, y); aGlow(ctx, 16, '255,240,150', 0.7 * glow); ctx.translate(-x, -y); }
    giLeaf(ctx, x, y, 17 * ts * kp, la + 0.1 * Math.sin(t * 1.7 + i), mixh('#A6E36E', '#3F6E80', n * 0.75)); ctx.restore();
  });
  if (tsp > 0.02) for (let j = 0; j < 7; j++) { const a = j * TAU / 7 + t; star5(ctx, tx + Math.cos(a) * 200 * ts, ty - 10 + Math.sin(a) * 70 * ts, 13 * tsp, '#FFE36B', t + j); }
  // a few stars twinkle right above the treetop at night ("beneath the starry sky")
  if (n > 0.3) for (let j = 0; j < 5; j++) { ctx.save(); ctx.globalAlpha = prog(n, 0.3, 0.9) * (0.5 + 0.5 * Math.sin(t * 2.6 + j * 1.7)); star5(ctx, tx + (j - 2) * 90 * ts, ty - 110 * ts - 30 * (j % 2), 9 + 3 * (j % 2), '#FFF4C7', j); ctx.restore(); }
  ctx.restore();
  if (!T.kara2) return;
  // the giraffe's guess: stretching up to count the stars and peek at the moon and Mars
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.98), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 120;
      // inside: a little night sky
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.86), Math.max(0.5, r * 0.6), 0, 0, TAU); ctx.clip();
      const sg = ctx.createLinearGradient(0, by - r * 0.6, 0, by + r * 0.6); sg.addColorStop(0, '#1B2370'); sg.addColorStop(1, '#4A3FA8'); ctx.fillStyle = sg; ctx.fillRect(bx - r, by - r, 2 * r, 2 * r);
      // counted stars 1-2-3
      const sx = [[-58, -38], [-14, -56], [30, -36]];
      sx.forEach(([px, py], i) => {
        const k = springU(u, U(g.tCount + i * 0.45) - 0.1, SPRING.bouncy); if (k <= 0.01) return;
        star5(ctx, bx + px * cs, by + py * cs, 13 * cs * k * (1 + 0.1 * Math.sin(t * 5 + i)), '#FFE36B', t * 0.5 + i);
        if (t < g.tPeek) { ctx.save(); ctx.globalAlpha *= Math.min(1, k); text(ctx, String(i + 1), bx + px * cs, by + (py + 30) * cs, font(Math.max(8, 22 * cs), 800, UI), '#FFFFFF', 'center', 3); ctx.restore(); }
      });
      // the moon and red Mars peek out
      const km = springU(u, U(g.tMoon) - 0.1, SPRING.bouncy);
      if (km > 0.01) { ctx.save(); ctx.translate(bx + 70 * cs, by - 24 * cs); ctx.scale(cs * km, cs * km); aShape(ctx, () => { ctx.arc(0, 0, 24, 0.9, 5.4); ctx.arc(10, -4, 20, 5.0, 1.3, true); ctx.closePath(); }, '#FFF3C4', 3); ctx.restore(); }
      const kM = springU(u, U(g.tMars) - 0.1, SPRING.bouncy);
      if (kM > 0.01) { ctx.save(); ctx.translate(bx + 92 * cs, by + 22 * cs); ctx.scale(cs * kM, cs * kM); aShape(ctx, () => ctx.arc(0, 0, 14, 0, TAU), '#FF6B4A', 3); ctx.fillStyle = 'rgba(160,40,30,0.5)'; ctx.beginPath(); ctx.arc(-4, -3, 4, 0, TAU); ctx.arc(5, 5, 3, 0, TAU); ctx.fill(); ctx.restore(); }
      // a tiny giraffe stretching up from the bottom of the bubble
      const ks = E.inOutSine(prog(t, g.tStretch - 0.2, g.tStretch + 0.8));
      giraffe(ctx, bx - 40 * cs, by + 140 * cs, 0.3 * cs, { t, stretch: 0.3 + 0.7 * ks, lean: 0.25, look: 0.6, blink: 0 });
      ctx.restore();
      ctx.restore();
    }
  }
  if (t >= a2) return;
  const A2 = T.animal2 || { t0: g.tYummy, t1: g.tSleepy + 2 }, AL = T.all || { t0: A2.t1 + 9, t1: A2.t1 + 30 };
  ctx.save(); ctx.translate(0, dy);
  // Kara's answer: "a long, long neck" ... "the top leaves!" with an arrow up to the treetop
  const kOut = 1 - prog(t, A2.t1 + 0.1, A2.t1 + 0.8);
  if (kOut > 0.01 && t > g.tNeck2 - 0.6) {
    ctx.save(); ctx.globalAlpha = kOut;
    const [hx, hy] = G.header;
    tuLabel(ctx, u, U(g.tNeck2) - 0.1, hx, hy - 40, 'A LONG, LONG NECK', P ? 62 : 60, '#FFE36B');
    tuLabel(ctx, u, U(g.tTop) - 0.1, hx, hy + 44, 'REACHES THE TOP LEAVES!', P ? 52 : 50, '#A6E36E');
    // a dotted arrow from the ground up to the treetop
    const ka = E.outCubic(prog(t, g.tNeck2, g.tNeck2 + 1.2));
    if (ka > 0.01) {
      const [ax0, ay0] = P ? [960, 1500] : [1855, 870], [ax1, ay1] = P ? [960, 1080] : [1855, 385], yy = lerp(ay0, ay1, ka);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax0, ay0); ctx.lineTo(ax1, yy); ctx.stroke(); ctx.setLineDash([]);
      aShape(ctx, () => { ctx.moveTo(ax1, yy - 22); ctx.lineTo(ax1 + 16, yy + 4); ctx.lineTo(ax1 - 16, yy + 4); ctx.closePath(); }, '#FFFFFF', 4);
    }
    ctx.restore();
  }
  // the fact, after the dialogue, faded out before the last chorus
  const f0 = A2.t1 + 0.9, fOut = 1 - prog(t, Math.min(a2, AL.t0 + 16) - 1.2, Math.min(a2, AL.t0 + 16));
  if (t > f0 - 0.2 && fOut > 0.01) {
    ctx.save(); ctx.globalAlpha = fOut; const [fx, fy] = G.fact;
    tuLabel(ctx, u, U(f0), fx, fy - 44, 'A LONG NECK REACHES', P ? 60 : 58, '#FFE36B');
    tuLabel(ctx, u, U(f0 + 1.1), fx, fy + 40, 'THE TREETOPS!', P ? 66 : 64, '#A6E36E', "where other animals can't reach");
    ctx.restore();
  }
  ctx.restore();
}
const GI_FLIES = Array.from({ length: 10 }, (_, i) => [hash01(i, 971), hash01(i, 972), hash01(i, 973) * TAU, 0.6 + 0.6 * hash01(i, 974)]);
function giFore(ctx, t, u, pan) {   // leaf bits while munching, "munch!", little hearts on "neck", fireflies at night, z's when asleep
  if (KEY !== 'giraffe') return;
  const P = M.FORMAT.portrait, g = GI_T(), dy = pan * H * 0.9, n = nightK(t);
  if (dy > H) return;
  ctx.save(); ctx.translate(0, dy);
  const [hx, hy] = giHeadXY(t), m = giMunchK(t);
  // leaf crumbs falling from the mouth
  if (m > 0.05) for (let i = 0; i < 4; i++) {
    const p = ((t * 0.9 + i / 4) % 1), x = hx + 30 * ASC + 24 * Math.sin(t * 3 + i * 2) + i * 6, y = hy + 40 * ASC + p * 160;
    ctx.save(); ctx.globalAlpha = m * (1 - p); giLeaf(ctx, x, y, 8, t * 3 + i, mixh('#A6E36E', '#3F6E80', n * 0.75)); ctx.restore();
  }
  // "munch!" pops
  for (const t0 of [g.tMunch, ...wordsIn('outro', /^munch/i).map((w) => w.t0)]) {
    if (t0 == null) continue; const q = prog(t, t0 - 0.05, t0 + 1.2); if (q <= 0 || q >= 1) continue;
    const k = springU(u, U(t0), SPRING.bouncy) * (1 - prog(q, 0.7, 1));
    ctx.save(); ctx.translate(hx + 110 * ASC, hy - 40 - 30 * q); ctx.scale(k, k); ctx.rotate(0.08 * Math.sin(t * 9)); otext(ctx, 'munch!', 0, 0, P ? 50 : 54, '#A6E36E'); ctx.restore();
  }
  // little hearts float up along the neck when Kara sings about it
  for (const t0 of [g.tNeck1]) {
    const q = prog(t, t0, t0 + 2.2); if (q <= 0 || q >= 1) continue;
    const [ax, ay] = APOS;
    for (let i = 0; i < 4; i++) { const p = clamp(q * 1.3 - i * 0.12); if (p <= 0 || p >= 1) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); ctx.translate(ax + (i % 2 ? 40 : -40) * ASC + 10 * Math.sin(t * 4 + i), ay - (180 + p * 220) * ASC); ctx.scale(0.8, 0.8); ctx.fillStyle = '#FF8FB1'; ctx.strokeStyle = A_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-18, -6, -10, -20, 0, -10); ctx.bezierCurveTo(10, -20, 18, -6, 0, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  // fireflies around the tree at night
  if (n > 0.3) {
    const [tx, , , gy] = GI_GEO().tree, a = prog(n, 0.3, 0.8) * (1 - 0.5 * prog(t, PAN0 + 2, PAN0 + 4));
    for (const [fx0, fy0, ph, sp] of GI_FLIES) {
      const fx = tx + (fx0 - 0.5) * (P ? 420 : 520) + 40 * Math.sin(t * 0.5 * sp + ph), fy = gy - 60 - fy0 * (P ? 260 : 300) + 25 * Math.sin(t * 0.8 * sp + ph * 2);
      const gl = a * (0.5 + 0.5 * Math.sin(t * 3 * sp + ph));
      ctx.save(); ctx.translate(fx, fy); aGlow(ctx, 10, '255,240,120', 0.8 * gl); ctx.fillStyle = `rgba(255,250,190,${gl})`; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  // z's over the sleeping giraffe
  const st = giState(t);
  if (st.sleep > 0.5) for (let i = 0; i < 3; i++) { const p = ((t - T.end) / 2.4 + i / 3) % 1; if (p < 0) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * prog(st.sleep, 0.5, 1); otext(ctx, 'z', hx + 50 * ASC + p * 70, hy - 50 * ASC - p * 130, 34 + p * 26, C.white); ctx.restore(); }
  ctx.restore();
}
// ---- whale: a calm ocean at sunset turning to a moonlit night; the little whale's song travels through the water to Mama far away, she sings back and swims close
const WH_GEO = () => (M.FORMAT.portrait
  ? { hz: 1400, far: [300, 1408, 0.26], near: [430, 1690, 0.78], moon: [820, 560, 54], bubble: [520, 1060, 130, [[700, 1330, 12], [640, 1240, 18]]], header: [540, 900] }
  : { hz: 800, far: [720, 806, 0.32], near: [1010, 985, 1.02], moon: [1600, 290, 56], bubble: [940, 460, 165, [[1190, 705, 13], [1105, 635, 20]]], header: [840, 470] });
let _wht = null;
function WH_T() {   // when the key words are sung
  if (_wht) return _wht;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 20, t1: 30 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16 }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const tFamily = f('kara1', /^family/i) ?? K1.t1 - 0.8;
  const tNote = f('animal1', /^note/i) ?? A1.t0 + 1.5, tBoat = f('animal1', /^boat/i) ?? A1.t1 - 0.8;
  const tLetter = f('animal1', /^letter/i) ?? tBoat - 1.2;
  const tSing = f('kara2', /^sing/i) ?? K2.t0 + 0.3, tFar = f('kara2', /^far/i) ?? tSing + 2, tWater = f('kara2', /^water/i) ?? (K2.lines[1] || K2.lines[0]).t0 + 0.6;
  const tMama = f('animal2', /^mama/i) ?? A2.t0 + 0.6, tLow = f('animal2', /^low/i) ?? tMama + 1.5, tRock = f('animal2', /^rock/i) ?? A2.t1 - 1;
  const AL = T.all || { t0: A2.t1 + 6, t1: A2.t1 + 26 };
  return (_wht = { K1, A1, K2, A2, AL, tFamily, tNote, tBoat, tLetter, tSing, tFar, tWater, tMama, tLow, tRock });
}
function whMamaPos(t) {   // Mama whale: far away on the horizon, swims close during the first chorus
  const G = WH_GEO(), g = WH_T(), k = E.inOutSine(prog(t, g.AL.t0 + 0.5, g.AL.t1 - 1));
  return [lerp(G.far[0], G.near[0], k), lerp(G.far[1], G.near[1], E.inQuad(k)), lerp(G.far[2], G.near[2], E.inQuad(k)), k];
}
function whMouth(isMama, t) {   // screen position of a whale's mouth (before the pan)
  if (isMama) { const [x, y, s] = whMamaPos(t); return [x + 62 * s, y - 76 * s]; }
  const [ax, ay] = APOS; return [ax - 62 * ASC, ay - 76 * ASC];
}
function whRock(t) { const g = WH_T(); return 0.07 * Math.sin(t * 1.5) * prog(t, g.AL.t0, g.AL.t0 + 3); }
function whSleep(t) { return T.outro ? prog(t, T.outro.t0 + 1.0, T.end + 0.6) : prog(t, T.end + 0.2, T.end + 1.4); }
function whNote(ctx, x, y, r, col, rot = 0, two = false) {   // a little music note
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineWidth = Math.max(2, r * 0.22); ctx.strokeStyle = C.ink; ctx.lineJoin = 'round';
  const heads = two ? [[-r * 0.9, 0], [r * 0.9, -r * 0.4]] : [[0, 0]];
  ctx.fillStyle = col;
  if (two) { ctx.beginPath(); ctx.moveTo(-r * 0.9 + r * 0.55, -r * 2.4); ctx.lineTo(r * 0.9 + r * 0.55, -r * 2.8); ctx.lineTo(r * 0.9 + r * 0.55, -r * 2.2); ctx.lineTo(-r * 0.9 + r * 0.55, -r * 1.8); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  for (const [hx, hy] of heads) {
    ctx.beginPath(); ctx.moveTo(hx + r * 0.55, hy); ctx.lineTo(hx + r * 0.55, hy - r * 2.4); ctx.stroke();
    if (!two) { ctx.beginPath(); ctx.moveTo(hx + r * 0.55, hy - r * 2.4); ctx.quadraticCurveTo(hx + r * 1.5, hy - r * 1.9, hx + r * 1.2, hy - r * 1.1); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(hx, hy, r * 0.7, r * 0.5, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function whWaves(ctx, t, from, to, t0, t1, rgb, sizeA = 1) {   // glowing song waves travelling along the water from one whale to the other
  if (t < t0 - 0.1 || t > t1 + 2.6) return;
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), travel = 2.4;
  for (let i = 0; ; i++) {
    const ts = t0 + i * 0.42; if (ts > t1) break;
    const p = (t - ts) / travel; if (p <= 0 || p >= 1) continue;
    const x = from[0] + dx * p, y = from[1] + dy * p, r = (22 + 34 * Math.sin(Math.PI * Math.min(1, p * 1.4))) * sizeA, a = Math.min(1, p * 6, (1 - p) * 5);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${rgb},${0.25 * a})`; ctx.lineWidth = 16 * sizeA; ctx.beginPath(); ctx.arc(-r, 0, r, -0.75, 0.75); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb},${0.95 * a})`; ctx.lineWidth = 6 * sizeA; ctx.beginPath(); ctx.arc(-r, 0, r, -0.75, 0.75); ctx.stroke();
    ctx.restore();
    if (i % 3 === 0) { ctx.save(); ctx.globalAlpha = a; whNote(ctx, x + 8 * Math.sin(t * 3 + i), y - 34 * sizeA - 14 * Math.sin(p * Math.PI), 9 * sizeA + 3, `rgb(${rgb})`, 0.2 * Math.sin(t * 2 + i), i % 2 === 1); ctx.restore(); }
  }
}
function whHeart(ctx, x, y, k, col = '#FF8FB1') {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-26, -8, -14, -30, 0, -14); ctx.bezierCurveTo(14, -30, 26, -8, 0, 12); ctx.fill(); ctx.stroke(); ctx.restore();
}
function whSea(ctx, t, n) {   // (inside ground's pan translate) the open sea, sun glitter by day, moon path and reflected stars at night, Mama whale and the song waves
  const P = M.FORMAT.portrait, G = WH_GEO(), hz = G.hz;
  const gr = ctx.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, mixh('#8FDBF6', '#2B3D8A', n)); gr.addColorStop(1, mixh('#2E8ED0', '#141D58', n));
  ctx.fillStyle = gr; ctx.fillRect(0, hz, W, H + 400 - hz);
  ctx.fillStyle = `rgba(255,255,255,${0.55 - 0.35 * n})`; ctx.fillRect(0, hz - 2, W, 5);
  const sy = lerp(pick(420, 880), pick(1150, 1900), E.inOutSine(prog(t, NIGHT0 - 15, NIGHT0 + 25))), sx = pick(1500, 820);
  const sa = (1 - n) * clamp((hz + 60 - sy) / 200 + 0.6) * clamp((hz + 120 - sy) / 120);
  if (sa > 0.01) for (let i = 0; i < 16; i++) { const yy = hz + 12 + i * (P ? 22 : 13), wd = (30 + i * 9) * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7)); ctx.fillStyle = `rgba(255,220,130,${sa * (0.75 - i * 0.035)})`; ctx.fillRect(sx - wd / 2 + 12 * Math.sin(t * 1.3 + i), yy, wd, 4); }
  // silver moon path at night
  if (n > 0.05) { const mx = G.moon[0]; for (let i = 0; i < 34; i++) { const yy = hz + 8 + i * (P ? 15 : 8), wd = (30 + i * 5) * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9)); ctx.fillStyle = `rgba(255,246,200,${n * (0.42 - i * 0.011)})`; ctx.beginPath(); ctx.ellipse(mx + 10 * Math.sin(t * 1.1 + i), yy, Math.max(0.5, wd / 2), 2.2, 0, 0, TAU); ctx.fill(); } }
  ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const y = hz + 24 + hash01(i, 721) * (H - hz - 30), x = ((hash01(i, 722) * W + t * (6 + 8 * hash01(i, 723))) % (W + 200)) - 100, w = 22 + 40 * (y - hz) / (H - hz);
    ctx.strokeStyle = `rgba(255,255,255,${(0.35 + 0.25 * Math.sin(t * 1.4 + i)) * (1 - 0.6 * n)})`; ctx.lineWidth = 3 + 3 * (y - hz) / (H - hz);
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 8, x + w, y); ctx.stroke();
  }
  if (n > 0.01) for (let i = 0; i < 26; i++) { ctx.globalAlpha = n * (0.35 + 0.45 * Math.sin(t * 2 + i * 1.3)); star5(ctx, hash01(i, 731) * W, hz + 18 + hash01(i, 732) * (H - hz - 20), 3 + 3 * hash01(i, 733), '#FFF4C7', t * 0.3 + i); }
  ctx.globalAlpha = 1;
  if (!T.kara2) return;
  const g = WH_T(), [mx, my, ms, mk] = whMamaPos(t), u = U(t);
  // Mama whale (fades in on the horizon when the song reaches her)
  const vis = mk > 0 ? 1 : E.outCubic(prog(t, g.tSing + 0.6, g.tSing + 2.0));
  if (vis > 0.01) {
    const answer = Math.max(bump(t, g.tLow + 0.6, 0.9), T.all ? 0.8 * bump(t, (T.all.lines[0] || T.all).t0 + 0.6, 0.9) : 0);
    const st = { t: t + 1.3, mama: true, flip: true, night: n, look: -0.6, blink: ((t + 1.1) % 3.7) < 0.13 ? 1 : 0, open: answer * (0.75 + 0.25 * Math.sin(t * 7)),
      spout: bump(t, g.tWater + 0.9, 1.0) + bump(t, g.AL.t1 - 0.4, 1.0), rock: whRock(t + 0.4), sleep: whSleep(t), wave: 0.4 * bump(t, g.tLow + 0.8, 1.0) };
    ctx.save(); ctx.globalAlpha = vis; whale(ctx, mx, my + 3 * Math.sin(t * 1.4), ms, st); ctx.restore();
  }
  // the little whale's song goes out to Mama; hers comes back
  const bm = whMouth(false, t), mm = whMouth(true, t);
  whWaves(ctx, t, [bm[0] - 20, bm[1] + 30], [mm[0] + 20, mm[1] + 6], g.tSing - 0.1, g.K2.t1 - 0.6, '170,235,255', 1);
  whWaves(ctx, t, [bm[0] - 20, bm[1] + 30], [mm[0] + 20, mm[1] + 6], g.tMama - 0.2, g.tLow + 0.3, '170,235,255', 0.9);
  whWaves(ctx, t, [mm[0] + 16, mm[1] + 6], [bm[0] - 30, bm[1] + 30], g.tLow + 0.6, g.A2.t1 + 0.8, '255,190,215', 0.9);
  // hearts: when the song arrives, and when the whales are together
  const hk = springU(u, U(g.A2.t1 + 2.0), SPRING.bouncy) * (1 - prog(t, g.A2.t1 + 4.5, g.A2.t1 + 5.3));
  whHeart(ctx, bm[0] - 30, bm[1] - 150 * ASC, hk);
  const hk2 = springU(u, U(g.AL.t1 - 0.5), SPRING.bouncy) * (1 - prog(t, g.AL.t1 + 3.5, g.AL.t1 + 4.3));
  whHeart(ctx, (bm[0] + mm[0]) / 2, Math.min(bm[1], mm[1]) - 170, hk2 * 1.3);
}
const WH_GULLS = [[0.32, 0.36, 0], [0.42, 0.3, 1.7], [0.62, 0.4, 3.1]];
function whSky(ctx, t, u, pan) {   // the moon, seagulls by day, the guess bubble, the labels
  if (KEY !== 'whale') return;
  const P = M.FORMAT.portrait, G = WH_GEO(), dy = pan * H * 0.9, n = nightK(t);
  if (n > 0.02) { const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n); ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr, '255,246,200', 0.35); aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01); ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); } ctx.restore(); }
  // seagulls gliding while it is still day
  const ga = 1 - nightK(t + 6);
  if (ga > 0.01) WH_GULLS.forEach(([gx, gy, ph], i) => {
    const x = ((gx * W + t * 28 + 60 * Math.sin(t * 0.3 + ph)) % (W + 200)) - 100, y = gy * H * (P ? 0.7 : 1) + 18 * Math.sin(t * 0.8 + ph), f = 10 * Math.sin(t * 4 + ph);
    ctx.save(); ctx.globalAlpha = ga; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - 30, y - 6 - f); ctx.quadraticCurveTo(x - 14, y - 16 - f * 0.5, x, y); ctx.quadraticCurveTo(x + 14, y - 16 - f * 0.5, x + 30, y - 6 - f); ctx.stroke(); ctx.restore();
  });
  if (!T.kara2) return;
  const g = WH_T(), a2 = a2T();
  // the whale's guess: a bubble note floating up, then a letter sailing on a little paper boat
  if (T.animal1) {
    const q = springU(u, U(T.animal1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, T.animal1.t1 + 0.8, T.animal1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
      ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.98), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
      const cs = r / 120;
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.88), Math.max(0.5, r * 0.62), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const sg = ctx.createLinearGradient(0, -80, 0, 80); sg.addColorStop(0, '#FFE6B0'); sg.addColorStop(1, '#FFC4A0'); ctx.fillStyle = sg; ctx.fillRect(-130, -90, 260, 180);
      // little sea
      ctx.fillStyle = '#5EC0EA'; ctx.beginPath(); ctx.moveTo(-140, 90); ctx.lineTo(-140, 30); for (let i = 0; i < 7; i++) { const xx = -140 + i * 40; ctx.quadraticCurveTo(xx + 20, 18 + 6 * Math.sin(t * 3 + i), xx + 40, 30); } ctx.lineTo(150, 90); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      // a tiny whale in the corner
      whale(ctx, -62, 40, 0.3, { t, look: 0.7, open: 0.3 + 0.3 * Math.sin(t * 6), night: 0 });
      // bubble note: a soap bubble with a folded note inside, floating up and away
      const kn = prog(t, g.tNote - 0.5, g.tNote + 2.6), nb = kn > 0 && kn < 1 ? 1 : 0;
      if (nb) {
        const x = -20 + 60 * kn + 8 * Math.sin(t * 3), y = 10 - 110 * kn, rr = 30;
        ctx.save(); ctx.globalAlpha *= Math.min(1, kn * 8, (1 - kn) * 5);
        ctx.fillStyle = 'rgba(190,235,255,0.45)'; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7FC8EE'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - 11, y - 12, 7, 4, -0.6, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(x, y + 2); ctx.rotate(0.15 * Math.sin(t * 2)); aShape(ctx, () => ctx.rect(-14, -10, 28, 20), '#FFFFFF', 2.5); ctx.strokeStyle = '#8A93C8'; ctx.lineWidth = 2; for (const ly of [-4, 1, 6]) { ctx.beginPath(); ctx.moveTo(-9, ly); ctx.lineTo(9, ly); ctx.stroke(); } ctx.restore();
        ctx.restore();
      }
      // paper boat with a letter, bobbing along the waves
      const kb = springU(u, U(g.tLetter) - 0.2, SPRING.bouncy);
      if (kb > 0.01) {
        const x = 40 + 30 * prog(t, g.tLetter, g.tLetter + 4) , y = 24 + 4 * Math.sin(t * 3);
        ctx.save(); ctx.translate(x, y); ctx.rotate(0.08 * Math.sin(t * 3)); ctx.scale(kb, kb);
        aShape(ctx, () => { ctx.moveTo(-40, -6); ctx.lineTo(40, -6); ctx.lineTo(26, 14); ctx.lineTo(-26, 14); ctx.closePath(); }, '#FFFFFF', 3.5);
        aShape(ctx, () => { ctx.moveTo(-22, -6); ctx.lineTo(0, -40); ctx.lineTo(22, -6); ctx.closePath(); }, '#F2F4FF', 3.5);
        ctx.save(); ctx.translate(2, -20); ctx.rotate(-0.12); aShape(ctx, () => ctx.rect(-15, -10, 30, 20), '#FFE08A', 2.5); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(0, 2); ctx.lineTo(15, -10); ctx.stroke(); whHeart(ctx, 0, 4, 0.22); ctx.restore();
        ctx.restore();
      }
      ctx.restore();
      for (let j = 0; j < 4; j++) star5(ctx, bx + (j < 2 ? -1 : 1) * r * (0.64 + 0.12 * (j % 2)), by - r * (0.25 - 0.3 * (j % 2)), 9 * cs * (0.8 + 0.3 * Math.sin(t * 5 + j)), '#FFD84A', t + j);
      ctx.restore();
    }
  }
  if (t >= a2) return;
  ctx.save(); ctx.translate(0, dy);
  const [hx, hy] = G.header, A2 = g.A2;
  // Kara's answer: whales SING
  const k1 = 1 - prog(t, A2.t0 - 0.4, A2.t0 + 0.2);
  if (k1 > 0.01 && t > g.tSing - 0.6) { ctx.save(); ctx.globalAlpha = k1; tuLabel(ctx, u, U(g.tSing) - 0.1, hx, hy - 30, 'WHALES SING!', P ? 70 : 68, '#9FE0FF', 'their songs travel far through the water'); ctx.restore(); }
  // Mama hears it and sings back
  const k2 = 1 - prog(t, A2.t1 + 0.5, A2.t1 + 1.1);
  if (k2 > 0.01 && t > A2.t0 - 0.2) { ctx.save(); ctx.globalAlpha = k2; tuLabel(ctx, u, U(g.tLow) + 0.4, hx, hy - 30, 'MAMA SINGS BACK!', P ? 64 : 62, '#FFB3CF', 'she hears her baby from far away'); ctx.restore(); }
  // the fact, after the dialogue; gone before the last chorus
  const f0 = A2.t1 + 1.3, fOut = 1 - prog(t, Math.min(a2, g.AL.t0 + 16) - 1.2, Math.min(a2, g.AL.t0 + 16));
  if (t > f0 - 0.2 && fOut > 0.01) {
    ctx.save(); ctx.globalAlpha = fOut;
    tuLabel(ctx, u, U(f0), hx, hy - 50, 'WHALES TALK', P ? 60 : 60, '#FFE36B');
    tuLabel(ctx, u, U(f0 + 1.0), hx, hy + 30, 'WITH SONGS!', P ? 66 : 64, '#9FE0FF', 'they can be heard very, very far away');
    ctx.restore();
  }
  ctx.restore();
}
function whFore(ctx, t, u, pan) {   // music notes when the little whale sings, z's when the whales are asleep
  if (KEY !== 'whale') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9; if (dy > H) return;
  const sc = sectionAt(t), sing = (sc === 'animal' || sc === 'all') ? 1 : 0;
  ctx.save(); ctx.translate(0, dy);
  const [mx, my] = whMouth(false, t);
  if (sing) {
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.45 + i / 5) % 1, x = mx - 30 - p * 120 + 20 * Math.sin(t * 2 + i * 2), y = my - 60 - p * 170;
      ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * 0.95; whNote(ctx, x, y, 11, ['#FFE36B', '#9FE0FF', '#FFB3CF'][i % 3], 0.25 * Math.sin(t * 2 + i), i % 2 === 0); ctx.restore();
    }
  }
  const sl = whSleep(t);
  if (sl > 0.5) for (let i = 0; i < 3; i++) { const p = ((t - T.end) / 2.4 + i / 3) % 1; if (p < 0) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * prog(sl, 0.5, 1); otext(ctx, 'z', APOS[0] + 40 * ASC + p * 70, APOS[1] - 230 * ASC - p * 130, 34 + p * 26, C.white); ctx.restore(); }
  ctx.restore();
}
// ---------------------------------------------------------------- rooster: Little Rooster and the Morning Sun
// A farm: red barn on the right, a wooden fence behind the little rooster. Kara asks why he sings so loud; his guess
// (calling the cows to play, a party for the sun) pops up in a bubble; Kara explains the body clock: a glowing clock
// lights up on his tummy and a sunrise picture shows him crowing at dawn. At "night" he flutters up onto a fence post,
// the moon rises, he crows the choruses from the post and falls asleep there under the stars.
const RO_GEO = () => (M.FORMAT.portrait
  ? { barn: [760, 1520, 0.8], fence: [430, 1080, 1440], post: [900, 1430], bubble: [560, 1100, 140, [[720, 1380, 13], [670, 1300, 20]]],
      kbubble: [560, 1100, 150, [[380, 1380, 13], [430, 1300, 20]]], label: [540, 880], fact: [540, 900], moon: [860, 640, 54] }
  : { barn: [1790, 872, 1.0], fence: [990, 1640, 830], post: [1562, 772], bubble: [985, 448, 138, [[1222, 640, 13], [1150, 575, 20]]],
      kbubble: [985, 440, 150, [[640, 640, 13], [720, 580, 20]]], label: [860, 690], fact: [860, 640], moon: [1690, 345, 56] });
let _rot = null;
function RO_T() {   // when the key words are sung
  if (_rot) return _rot;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 15, t1: 25 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16, lines: [] }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const AL = T.all || { t0: A2.t1 + 6, t1: A2.t1 + 20 };
  const tCows = f('animal1', /^cow/i) ?? A1.t0 + 1.5, tSun = f('animal1', /^sun/i) ?? A1.t1 - 2, tParty = f('animal1', /^party/i) ?? tSun + 0.8;
  const tBody = f('kara2', /^body/i) ?? K2.t0 + 0.4, tCrow = f('kara2', /^crow/i) ?? K2.t0 + 4, tWake = f('kara2', /^wake/i) ?? tCrow + 0.6, tDay = f('kara2', /^day/i) ?? tWake + 1.2;
  const tNight = f('animal2', /^night/i) ?? A2.t0 + 0.6, tSunrise = f('animal2', /^sunrise/i) ?? A2.t1 - 1, tCrow2 = f('animal2', /^crow/i) ?? tSunrise - 1;
  const tPerch = tNight + 0.4;
  const cocks = allWords(/^cock/i).map((w) => w.t0).filter((x) => x > A2.t1);
  const moons = allWords(/^moon/i).map((w) => w.t0);
  return (_rot = { K1, A1, K2, A2, AL, tCows, tSun, tParty, tBody, tCrow, tWake, tDay, tNight, tSunrise, tCrow2, tPerch, cocks, moons });
}
const roA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
function roMove(t) { const g = RO_T(); return E.inOutSine(prog(t, g.tPerch, g.tPerch + 1.1)); }
function roPos(t) {   // rooster feet on screen (before the end pan) and its scale factor
  const [ax, ay] = APOS, [px, py] = RO_GEO().post, m = roMove(t);
  return [lerp(ax, px, m), lerp(ay, py, m) - 170 * ASC * Math.sin(Math.PI * m), lerp(1, 0.86, m)];
}
function roCrowK(t) {   // how much he is crowing: once at the start, on "crow"/"wake" in Kara's answer, on every "cock-a-doodle-doo" in the choruses
  const g = RO_T(), sl = roSleep(t);
  let k = bump(t, Math.min(4.2, g.K1.t0 - 2), 0.9);
  k = Math.max(k, bump(t, g.tCrow + 0.35, 0.5), bump(t, g.tWake + 0.4, 0.55), 0.7 * bump(t, g.tCrow2 + 0.3, 0.45));
  for (const c of g.cocks) { const out = T.outro && c > T.outro.t0 - 0.2 ? 0.55 : 1; k = Math.max(k, out * clamp(prog(t, c - 0.15, c + 0.1) * (1 - prog(t, c + 1.7, c + 2.1)))); }
  return k * (1 - sl);
}
function roSleep(t) { return T.outro ? prog(t, T.outro.t0 + 2.6, T.end + 0.8) : prog(t, T.end + 0.2, T.end + 1.4); }
function roClockK(t, u) {   // the body clock on the tummy: in Kara's answer, and again on "sunrise"
  const g = RO_T();
  const a = springU(u, U(g.tBody) - 0.1, SPRING.bouncy) * (1 - prog(t, g.tCrow - 0.2, g.tCrow + 0.3));
  const b = springU(u, U(g.tSunrise) - 0.1, SPRING.bouncy) * (1 - prog(t, g.tSunrise + 2.2, g.tSunrise + 2.8));
  return Math.max(a, b);
}
function roBeak(t) {   // where the beak is on screen (before the pan)
  const [x, y, k] = roPos(t), s = ASC * k, cr = roCrowK(t);
  return [x, y - (182 + 14 * cr) * s];
}
function roBubble(ctx, bx, by, r, q, tails) {   // white cloud-shaped thought bubble with trailing dots
  for (const [qx, qy, rr] of tails) aShape(ctx, () => ctx.arc(lerp(bx, qx, q), lerp(by, qy, q), Math.max(0.5, rr * q), 0, TAU), '#FFFFFF', 4);
  ctx.fillStyle = C.ink; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 + 3), 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFFFFF'; for (let j = 0; j < 8; j++) { const ang = j * TAU / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * r * 0.8, by + Math.sin(ang) * r * 0.56, Math.max(0.5, r * 0.42 - 3), 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.98), Math.max(0.5, r * 0.72), 0, 0, TAU); ctx.fill();
}
function roCow(ctx, x, y, s, t, hop) {   // a little black-and-white cow seen from the front, jumping for joy
  ctx.save(); ctx.translate(x, y - hop * 40 * s); ctx.scale(s, s); ctx.rotate(0.12 * hop * Math.sin(t * 9));
  ctx.strokeStyle = A_INK; ctx.lineCap = 'round';
  for (const d of [-1, 1]) { ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(d * 30, -40); ctx.lineTo(d * (34 + 10 * hop), -2); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = A_INK; }
  aShape(ctx, () => ctx.ellipse(0, -70, 62, 48, 0, 0, TAU), '#FFFFFF', 5);
  ctx.fillStyle = '#2E3360'; ctx.beginPath(); ctx.ellipse(-30, -80, 18, 14, 0.4, 0, TAU); ctx.ellipse(34, -58, 14, 11, -0.3, 0, TAU); ctx.fill();
  for (const d of [-1, 1]) { aShape(ctx, () => ctx.ellipse(d * 56, -148, 22, 11, d * 0.4, 0, TAU), '#FFFFFF', 4); aShape(ctx, () => { ctx.moveTo(d * 22, -168); ctx.quadraticCurveTo(d * 30, -192, d * 40, -196); ctx.quadraticCurveTo(d * 38, -180, d * 32, -164); ctx.closePath(); }, '#FFE6A8', 3.5); }
  aShape(ctx, () => ctx.ellipse(0, -140, 44, 42, 0, 0, TAU), '#FFFFFF', 5);
  ctx.fillStyle = '#2E3360'; ctx.beginPath(); ctx.ellipse(22, -158, 14, 12, 0.3, 0, TAU); ctx.fill();
  aShape(ctx, () => ctx.ellipse(0, -112, 30, 20, 0, 0, TAU), '#FFB3C7', 4);
  ctx.fillStyle = A_INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 10, -112, 4, 0, TAU); ctx.fill(); }
  aEyes(ctx, 18, -146, 8, { look: 0.2 });
  ctx.restore();
}
function roSunFace(ctx, x, y, r, t, hat) {   // a smiling sun with rays, optionally wearing a party hat
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#FFB830'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * 0.6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); ctx.lineTo(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6); ctx.stroke(); }
  aShape(ctx, () => ctx.arc(0, 0, r, 0, TAU), '#FFD84A', 4);
  cuteFace(ctx, r, { open: 0.25 + 0.2 * Math.sin(t * 5) });
  if (hat > 0.01) {
    ctx.save(); ctx.translate(r * 0.25, -r * 0.82); ctx.rotate(0.3); ctx.scale(hat, hat);
    aShape(ctx, () => { ctx.moveTo(-r * 0.5, 0); ctx.lineTo(0, -r * 1.2); ctx.lineTo(r * 0.5, 0); ctx.closePath(); }, '#FF6FA8', 3.5);
    ctx.fillStyle = '#FFFFFF'; for (const k of [0.25, 0.55]) { ctx.beginPath(); ctx.arc(0, -r * 1.2 * k, r * 0.08, 0, TAU); ctx.fill(); }
    aShape(ctx, () => ctx.arc(0, -r * 1.22, r * 0.14, 0, TAU), '#9BE7FF', 3);
    ctx.restore();
  }
  ctx.restore();
}
function roFence(ctx, n) {   // wooden fence behind the rooster, from behind Kara's cloud to the barn
  const [x0, x1, y0] = RO_GEO().fence, P = M.FORMAT.portrait, wood = mixh('#C8935C', '#4A4470', n * 0.7), dark = mixh('#9A6A40', '#3A3560', n * 0.7);
  for (const ry of [y0 - 10, y0 + 36]) aShape(ctx, () => ctx.rect(x0 - 40, ry, x1 - x0 + 60, 18), wood, 4);
  const [px] = RO_GEO().post;
  for (let x = x0; x <= x1 + 1; x += P ? 150 : 143) {
    const tall = Math.abs(x - px) < 40, top = y0 - (tall ? 58 : 50);
    aShape(ctx, () => { ctx.moveTo(x - 17, y0 + 110); ctx.lineTo(x - 17, top + 8); ctx.quadraticCurveTo(x, top - 6, x + 17, top + 8); ctx.lineTo(x + 17, y0 + 110); ctx.closePath(); }, wood, 4);
    ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 5, top + 20); ctx.lineTo(x - 5, top + 60); ctx.stroke();
  }
}
function roBarn(ctx, t, n) {   // a red barn with white trim, hay-loft window and big X door
  const [bx, by, bs] = RO_GEO().barn, dim = (c) => mixh(c, '#2E3C6E', n * 0.62);
  ctx.save(); ctx.translate(bx, by); ctx.scale(bs, bs);
  aShape(ctx, () => { ctx.moveTo(-200, 10); ctx.lineTo(-200, -220); ctx.lineTo(0, -350); ctx.lineTo(200, -220); ctx.lineTo(200, 10); ctx.closePath(); }, dim('#D9484A'), 6);
  ctx.strokeStyle = dim('#B83A40'); ctx.lineWidth = 3; for (let x = -170; x < 200; x += 34) { ctx.beginPath(); ctx.moveTo(x, -200 - (170 - Math.abs(x)) * 0.0); ctx.lineTo(x, 0); ctx.stroke(); }
  // roof
  aShape(ctx, () => { ctx.moveTo(-232, -206); ctx.lineTo(0, -372); ctx.lineTo(232, -206); ctx.lineTo(214, -192); ctx.lineTo(0, -344); ctx.lineTo(-214, -192); ctx.closePath(); }, dim('#6E4E7A'), 5);
  // hay-loft window with a little hay
  aShape(ctx, () => ctx.rect(-40, -270, 80, 64), dim('#FFF3DC'), 5);
  ctx.fillStyle = dim('#F2C45A'); ctx.beginPath(); ctx.moveTo(-34, -212); ctx.quadraticCurveTo(0, -246, 34, -212); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -270); ctx.lineTo(40, -206); ctx.moveTo(40, -270); ctx.lineTo(-40, -206); ctx.stroke();
  // big door with white X trim
  aShape(ctx, () => ctx.rect(-110, -150, 220, 160), dim('#B83A40'), 5);
  ctx.strokeStyle = dim('#FFF3DC'); ctx.lineWidth = 12; ctx.lineCap = 'butt';
  ctx.strokeRect(-104, -144, 208, 148); ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, 8);
  for (const d of [-1, 1]) { ctx.moveTo(d * 104, -144); ctx.lineTo(0, 4); ctx.moveTo(d * 104, 4); ctx.lineTo(0, -144); }
  ctx.stroke();
  ctx.strokeStyle = dim('#FFF3DC'); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-200, -214); ctx.lineTo(0, -342); ctx.lineTo(200, -214); ctx.stroke();
  // a warm lamp over the door at night
  if (n > 0.3) { ctx.save(); ctx.translate(0, -176); aGlow(ctx, 30, '255,220,140', 0.6 * prog(n, 0.3, 0.8)); ctx.restore(); }
  aShape(ctx, () => ctx.arc(0, -176, 12, 0, TAU), mixh('#FFE9A8', '#FFE08A', n), 4);
  ctx.restore();
}
function roGround(ctx, t, n) {   // behind the rooster: the barn and the fence (a hay bale and two sunflowers by the fence)
  if (KEY !== 'rooster') return;
  const P = M.FORMAT.portrait, [x0, x1, y0] = RO_GEO().fence;
  roBarn(ctx, t, n);
  roFence(ctx, n);
  // hay bale leaning on the fence
  const hx = P ? 500 : 1070, hy = P ? 1205 : 935;
  aShape(ctx, () => { ctx.moveTo(hx - 70, hy); ctx.lineTo(hx - 64, hy - 70); ctx.quadraticCurveTo(hx, hy - 84, hx + 64, hy - 70); ctx.lineTo(hx + 70, hy); ctx.closePath(); }, mixh('#F2C45A', '#5C5470', n * 0.7), 5);
  ctx.strokeStyle = mixh('#C99A30', '#45405C', n * 0.7); ctx.lineWidth = 3; for (const k of [-36, 0, 36]) { ctx.beginPath(); ctx.moveTo(hx + k, hy - 74); ctx.lineTo(hx + k * 1.05, hy - 4); ctx.stroke(); }
  // two sunflowers that open by day and droop at night
  for (const [sx, sy, sh] of (P ? [[310, 1160, 150]] : [[1205, 905, 150], [1660, 905, 130]])) {
    const droop = n * 0.5, hx2 = sx + 10 * droop * 4, hy2 = sy - sh + 18 * droop;
    ctx.strokeStyle = A_INK; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy + 10); ctx.quadraticCurveTo(sx - 6, sy - sh * 0.5, hx2, hy2); ctx.stroke();
    ctx.strokeStyle = mixh('#5DB55A', '#2E4E6E', n * 0.7); ctx.lineWidth = 5; ctx.stroke();
    aShape(ctx, () => ctx.ellipse(sx - 22, sy - sh * 0.45, 20, 9, 0.5, 0, TAU), mixh('#6CC760', '#2E4E6E', n * 0.7), 3.5);
    ctx.save(); ctx.translate(hx2, hy2); ctx.rotate(0.15 * Math.sin(t * 1.5 + sx) + droop * 0.6);
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12; aShape(ctx, () => ctx.ellipse(Math.cos(a) * 30, Math.sin(a) * 30, 18 * (1 - 0.3 * droop), 8, a, 0, TAU), mixh('#FFD23F', '#7A6A70', n * 0.65), 3); }
    aShape(ctx, () => ctx.arc(0, 0, 22, 0, TAU), mixh('#8A5A34', '#3E3550', n * 0.6), 4);
    ctx.restore();
  }
}
function roSky(ctx, t, u, pan) {   // the moon, the rooster's guess bubble, Kara's sunrise picture, the labels and the fact
  if (KEY !== 'rooster') return;
  const P = M.FORMAT.portrait, G = RO_GEO(), dy = pan * H * 0.9, n = nightK(t), g = RO_T(), a2 = roA2();
  // moon: rises with the night, glows on "moon", stays in the sky for the end card
  if (n > 0.02) {
    const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n), gl = Math.max(0, ...g.moons.map((m) => bump(t, m + 0.4, 1.0)));
    ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr * (1 + 0.4 * gl), '255,246,200', 0.35 + 0.35 * gl);
    aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01);
    ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  if (!T.kara2) return;
  // the rooster's guess: calling the cows to play, a party day for the sun
  {
    const q = springU(u, U(g.A1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, g.A1.t1 + 0.8, g.A1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q, cs = r / 138;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.9), Math.max(0.5, r * 0.64), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const sg = ctx.createLinearGradient(0, -90, 0, 90); sg.addColorStop(0, '#9FDCFF'); sg.addColorStop(1, '#D8F3FF'); ctx.fillStyle = sg; ctx.fillRect(-140, -100, 280, 200);
      ctx.fillStyle = '#86CF7E'; ctx.beginPath(); ctx.moveTo(-150, 100); ctx.lineTo(-150, 40); ctx.quadraticCurveTo(0, 14, 150, 36); ctx.lineTo(150, 100); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      // the cow comes bouncing in on "cows" and keeps jumping to the beat
      const kc = springU(u, U(g.tCows) - 0.2, SPRING.bouncy);
      if (kc > 0.01) roCow(ctx, -44, 66, 0.42 * kc, t, Math.abs(Math.sin(TAU * u / 2)));
      // the sun puts on a party hat on "sun"; confetti on "party"
      const ks = springU(u, U(g.tSun) - 0.3, SPRING.bouncy);
      if (ks > 0.01) roSunFace(ctx, 56, -30, 28 * ks, t, springU(u, U(g.tParty) - 0.2, SPRING.bouncy));
      const kp = prog(t, g.tParty - 0.1, g.tParty + 2.4);
      if (kp > 0) for (let i = 0; i < 16; i++) {
        const p = (kp * 1.3 + hash01(i, 931) * 0.6) % 1, x = -120 + 240 * hash01(i, 932) + 14 * Math.sin(t * 3 + i), y = -96 + p * 190, c = ['#FF6FA8', '#FFD84A', '#7FE3FF', '#8BE08A'][i % 4];
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.fillStyle = c; ctx.fillRect(-5, -3, 10, 6); ctx.restore();
      }
      // a tiny rooster crowing at the edge
      rooster(ctx, 96, 92, 0.24, { t, crow: 0.5 + 0.5 * Math.sin(t * 3), look: -0.5 });
      ctx.restore();
      ctx.restore();
    }
  }
  // Kara's answer: the sunrise picture. Dark early sky, the sun peeks over the hill, the little rooster crows: wake up!
  {
    const q = springU(u, U(g.tCrow) - 0.9, SPRING.bouncy) * (1 - prog(t, g.A2.t0 + 0.3, g.A2.t0 + 1.0));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.kbubble, r = R0 * q, cs = r / 150;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.9), Math.max(0.5, r * 0.64), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const rise = E.outCubic(prog(t, g.tCrow - 0.6, g.tWake + 0.6));
      const sg = ctx.createLinearGradient(0, -100, 0, 100); sg.addColorStop(0, mixh('#3A3A8E', '#7FC8FF', rise)); sg.addColorStop(0.7, mixh('#8E5AA8', '#FFD9A0', rise)); sg.addColorStop(1, mixh('#E0708A', '#FFF0C0', rise));
      ctx.fillStyle = sg; ctx.fillRect(-150, -110, 300, 220);
      // fading stars
      for (let i = 0; i < 7; i++) { ctx.globalAlpha = Math.min(1, q) * (1 - rise); star5(ctx, -120 + i * 38, -70 + 30 * hash01(i, 941), 5, '#FFF4C7', i); }
      ctx.globalAlpha = Math.min(1, q);
      // the sun climbing over the hill, rays turning
      const sy = lerp(70, -10, rise);
      ctx.save(); ctx.translate(20, sy); aGlow(ctx, 40, '255,220,120', 0.7 * rise); ctx.restore();
      roSunFace(ctx, 20, sy, 36, t, 0);
      ctx.fillStyle = mixh('#3E6A5E', '#86CF7E', rise); ctx.beginPath(); ctx.moveTo(-160, 110); ctx.lineTo(-160, 36); ctx.quadraticCurveTo(10, 4, 160, 40); ctx.lineTo(160, 110); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      // a fence post with the little rooster crowing on top
      aShape(ctx, () => ctx.rect(-104, 14, 22, 80), mixh('#7A5A50', '#C8935C', rise), 3.5);
      const cr = clamp(Math.max(bump(t, g.tCrow + 0.35, 0.6), bump(t, g.tWake + 0.4, 0.7), 0.6 * bump(t, g.tDay + 0.3, 0.5)));
      rooster(ctx, -93, 16, 0.3, { t, crow: cr, look: 0.5, night: 0.6 * (1 - rise) });
      // little sound waves from his beak
      if (cr > 0.2) { ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let j = 0; j < 3; j++) { const p = (t * 1.8 + j / 3) % 1; ctx.globalAlpha = Math.min(1, q) * cr * (1 - p); ctx.beginPath(); ctx.arc(-93, -42, 18 + p * 60, -1.2, 0.2); ctx.stroke(); } ctx.globalAlpha = Math.min(1, q); }
      ctx.restore();
      ctx.restore();
    }
  }
  // words that explain it, in the clear space between Kara and the rooster; gone before the last chorus
  if (t < a2) {
    const [lx, ly] = G.label, fs = P ? 70 : 62, AL = g.AL;
    ctx.save(); ctx.translate(0, dy);
    const s1 = 1 - prog(t, g.tCrow - 0.5, g.tCrow - 0.1);
    if (t > g.tBody - 0.3 && s1 > 0.01) { ctx.save(); ctx.globalAlpha = s1; tuLabel(ctx, u, U(g.tBody) + 0.1, lx, ly, 'A CLOCK INSIDE!', fs, '#FFE36B', 'his body knows when morning is near'); ctx.restore(); }
    const s2 = 1 - prog(t, g.A2.t0 + 0.2, g.A2.t0 + 0.7);
    if (t > g.tCrow - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha = s2; tuLabel(ctx, u, U(g.tCrow), lx, ly, 'SUN UP: WAKE UP!', fs, '#FFB870', 'the rooster crows at sunrise'); ctx.restore(); }
    const s3 = 1 - prog(t, g.tSunrise - 0.5, g.tSunrise - 0.1);
    if (t > g.tNight - 0.3 && s3 > 0.01) { ctx.save(); ctx.globalAlpha = s3; tuLabel(ctx, u, U(g.tNight), lx, ly, 'NIGHT: SLEEP TIME', fs, '#B9C6FF', 'roosters rest when it is dark'); ctx.restore(); }
    const s4 = 1 - prog(t, g.A2.t1 + 0.6, g.A2.t1 + 1.1);
    if (t > g.tSunrise - 0.3 && s4 > 0.01) { ctx.save(); ctx.globalAlpha = s4; tuLabel(ctx, u, U(g.tSunrise), lx, ly, 'MORNING: CROW AGAIN!', fs * 0.94, '#FFE36B', 'cock-a-doodle-doo!'); ctx.restore(); }
    // the fact, after the dialogue
    const f0 = g.A2.t1 + 1.2, fOut = 1 - prog(t, Math.min(a2, AL.t0 + 16) - 1.2, Math.min(a2, AL.t0 + 16));
    if (t > f0 - 0.2 && fOut > 0.01) {
      const [fx, fy] = G.fact;
      ctx.save(); ctx.globalAlpha = fOut;
      tuLabel(ctx, u, U(f0), fx, fy - 44, 'ROOSTERS HAVE', P ? 60 : 58, '#FFE36B');
      tuLabel(ctx, u, U(f0 + 1.0), fx, fy + 40, 'A BODY CLOCK!', P ? 66 : 64, '#FFB870', 'so they crow when the sun comes up');
      ctx.restore();
    }
    ctx.restore();
  }
}
function roFore(ctx, t, u, pan) {   // sound waves and notes when he crows, sparkles on the tummy clock, z's when asleep
  if (KEY !== 'rooster') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9; if (dy > H) return;
  ctx.save(); ctx.translate(0, dy);
  const cr = roCrowK(t), [bx, by] = roBeak(t), [, , k] = roPos(t);
  if (cr > 0.15) {
    ctx.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const p = (t * 1.7 + j / 3) % 1, r = (40 + p * 150) * k;
      ctx.globalAlpha = cr * (1 - p) * 0.95; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7 - 3 * p;
      ctx.beginPath(); ctx.arc(bx, by, r, Math.PI * 0.95, Math.PI * 1.45); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, r, Math.PI * 1.55, Math.PI * 1.98); ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.7 + i / 3) % 1, x = bx + (i - 1) * 80 * k + 20 * Math.sin(t * 3 + i), y = by - 70 * k - p * 140;
      ctx.save(); ctx.globalAlpha = cr * Math.sin(Math.PI * p); ctx.translate(x, y); ctx.rotate(0.2 * Math.sin(t * 2 + i));
      const c = ['#FFE36B', '#FF9E6B', '#9FE0FF'][i];
      aShape(ctx, () => ctx.ellipse(0, 0, 11, 8, -0.4, 0, TAU), c, 3.5); ctx.strokeStyle = A_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(9, -3); ctx.lineTo(9, -34); ctx.lineTo(20, -28); ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const sl = roSleep(t);
  if (sl > 0.5) for (let i = 0; i < 3; i++) { const p = ((t - T.end) / 2.4 + i / 3) % 1; if (p < 0) continue; const [x, y, kk] = roPos(t); ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * prog(sl, 0.5, 1); otext(ctx, 'z', x + 50 * ASC * kk + p * 70, y - 250 * ASC * kk - p * 130, 34 + p * 26, C.white); ctx.restore(); }
  ctx.restore();
}

// ---------------------------------------------------------------- Little Bat and the Echoes
// A meadow at sunset with an old tree on the right. The little bat sleeps hanging from the long branch, wakes at dusk
// and flutters down to Kara. Her question: how do you see without light? Its guess (a head-lamp, glasses, a camp)
// pops up in a bubble. Kara's answer: squeak rings fly out to the tree and gold echo rings bounce back to the big ears
// (the tree lights up as if "seen"); a dotted track shows the way home. In the choruses it loops through the starry
// sky squeaking; in the outro it flies home to the branch, hangs upside down, wraps its wings and sleeps.
const BT_GEO = () => (M.FORMAT.portrait
  ? { tree: [930, 1520], home: [760, 1132], trunkX: 880, bubble: [520, 1060, 140, [[650, 1330, 13], [600, 1260, 20]]], label: [540, 900], fact: [540, 880], moon: [300, 640, 52] }
  : { tree: [1760, 905], home: [1450, 512], trunkX: 1700, bubble: [900, 470, 168, [[1150, 650, 13], [1080, 590, 21]]], label: [800, 562], fact: [820, 515], moon: [640, 300, 52] });
let _btt = null;
function BT_T() {   // when the key words are sung
  if (_btt) return _btt;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 23, t1: 33 }, A1 = T.animal1 || { t0: K1.t1 + 10, t1: K1.t1 + 22 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16 }, A2 = T.animal2 || { t0: K2.t1 + 12, t1: K2.t1 + 22 };
  const AL = T.all || { t0: A2.t1 + 12, t1: A2.t1 + 28 }, AL2s = LINES.filter((L) => L.section === 'all2'), AL2 = AL2s.length ? { t0: AL2s[0].t0, t1: AL2s[AL2s.length - 1].t1 } : null;
  const tLamp = f('animal1', /^lamp/i) ?? A1.t0 + 3, tGlasses = f('animal1', /^glasses/i) ?? A1.t0 + 5.5, tCamp = f('animal1', /^camp/i) ?? A1.t1 - 0.8;
  const tSq = f('kara2', /^squeak/i) ?? K2.t0 + 0.3, tEcho = f('kara2', /^echo/i) ?? tSq + 1, tBounce = f('kara2', /^bounce/i) ?? tEcho + 1.2;
  const tWay = f('kara2', /^way/i) ?? K2.t1 - 3, tTrack = f('kara2', /^track/i) ?? K2.t1 - 0.5;
  const tSq2 = f('animal2', /^squeak/i) ?? A2.t0 + 0.2, tListen = f('animal2', /^listen/i) ?? tSq2 + 0.8, tHome = f('animal2', /^home/i) ?? A2.t1 - 4;
  const squeaks = allWords(/^squeak/i).map((w) => w.t0);
  const emits = [tSq, tEcho, tBounce, ...squeaks.filter((x) => x > A2.t0 - 1 && x < (T.outro ? T.outro.t0 - 0.5 : 1e9)), ...allWords(/^echo/i).map((w) => w.t0).filter((x) => x > A2.t1)].sort((a, b) => a - b)
    .filter((x, i, a) => i === 0 || x - a[i - 1] > 0.3);
  const tOut = T.outro ? T.outro.t0 : T.end - 4;
  return (_btt = { K1, A1, K2, A2, AL, AL2, tLamp, tGlasses, tCamp, tSq, tEcho, tBounce, tWay, tTrack, tSq2, tListen, tHome, squeaks, emits, tOut,
    tWake: Math.min(12, K1.t0 - 9), tDrop: K1.t0 - 2.7, tFly0: tOut - 0.3, tFly1: tOut + 1.9 });
}
const btA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
function btHover(t) { const [ax, ay] = APOS; return [ax + 16 * Math.sin(t * 1.3), ay - 12 - 14 * Math.sin(t * 2.0)]; }
function btPos(t) {   // where the bat's feet are (screen, before the end pan) + pose
  const g = BT_T(), [hx, hy] = BT_GEO().home, [ax, ay] = APOS;
  let x, y, hang = 0, fly = 1, flap = 9, roll = 0, wrap = 0, sleep = 0;
  if (t < g.tDrop) {   // asleep on the branch, then awake and ready
    x = hx; y = hy; hang = 1; fly = 0; roll = 0.05 * Math.sin(t * 1.2);
    wrap = 1 - E.inOutSine(prog(t, g.tWake, g.tWake + 1.2)); sleep = 1 - prog(t, g.tWake - 0.4, g.tWake);
    roll += 0.12 * bump(t, g.tWake + 1.6, 0.5) * Math.sin(t * 9);   // a little wiggle when it wakes
  } else if (t < g.tFly0) {
    const [vx, vy] = btHover(t);
    x = vx; y = vy;
    const k = E.inOutSine(prog(t, g.tDrop, g.tDrop + 2.6));
    if (k < 1) {   // lets go, flips over and swoops down to Kara
      x = lerp(hx, vx, k) - 170 * Math.sin(Math.PI * k); y = lerp(hy + 40 * prog(t, g.tDrop, g.tDrop + 0.5), vy, k);
      hang = 1 - E.inOutSine(prog(t, g.tDrop, g.tDrop + 0.8)); fly = prog(t, g.tDrop + 0.15, g.tDrop + 0.6); roll = -0.25 * Math.sin(Math.PI * k);
    }
    // loops through the sky in the two choruses (a small one in the first, a bigger one in the second)
    const loops = [[g.AL.t0 - 0.5, g.AL.t1 + 0.4, 260, 150, 1], ...(g.AL2 ? [[g.AL2.t0 - 0.5, g.AL2.t1 + 0.4, 330, 170, 0]] : [])];
    for (const [a, b, rx, ry, right] of loops) {
      const p = E.inOutSine(prog(t, a, b)); if (p <= 0 || p >= 1) continue;
      x += right ? rx * 0.5 * (Math.sin(TAU * p) + 1 - Math.cos(TAU * p)) : rx * Math.sin(TAU * p);   // the first loop stays right of the fact label y -= ry * (1 - Math.cos(TAU * p)); roll = 0.22 * Math.cos(TAU * p) * Math.sin(Math.PI * p);
    }
    if (t > g.tHome - 0.2 && t < g.A2.t1 + 1) flap = 6;   // "nice and slow"
  } else {   // flies home to the branch, hangs upside down, wraps its wings and sleeps
    const [vx, vy] = btHover(g.tFly0), k = E.inOutSine(prog(t, g.tFly0, g.tFly1));
    x = lerp(vx, hx, k) - 70 * Math.sin(Math.PI * k); y = lerp(vy, hy, k) - 130 * Math.sin(Math.PI * k);
    hang = E.inOutSine(prog(t, g.tFly1 - 0.5, g.tFly1 + 0.5)); fly = 1 - prog(t, g.tFly1 - 0.1, g.tFly1 + 0.5); roll = -0.15 * Math.sin(Math.PI * k);
    wrap = E.inOutSine(prog(t, g.tFly1 + 0.6, g.tFly1 + 1.6)); sleep = prog(t, g.tFly1 + 1.3, g.tFly1 + 1.8);
    roll += 0.04 * Math.sin(t * 1.2) * hang;
    flap = 7;
  }
  const sc = lerp(1, 0.84, clamp((ay - y) / (ay - hy)));
  return { x, y, hang, fly, flap, roll, wrap, sleep, sc };
}
function btMouth(t) { const p = btPos(t), s = ASC * p.sc, up = 1 - 2 * p.hang; return [p.x, p.y - 140 * s * up]; }
function btSqueakK(t) { let k = 0; for (const s of BT_T().squeaks) k = Math.max(k, bump(t, s + 0.1, 0.3)); return k; }
const BT_V = 820;   // speed of the sound rings, px/s
function btEcho(te) {   // one squeak: where it starts, where it bounces (the tree trunk), how far
  const [sx, sy] = btMouth(te), tx = BT_GEO().trunkX, ty = clamp(sy, M.FORMAT.portrait ? 1150 : 560, M.FORMAT.portrait ? 1480 : 860);
  const D = Math.hypot(tx - sx, ty - sy);
  return { sx, sy, tx, ty, D, a: Math.atan2(ty - sy, tx - sx) };
}
function btEarGlow(t) { let k = 0; for (const te of BT_T().emits) { const e = btEcho(te); if (e.D < 130) continue; k = Math.max(k, bump(t, te + 2 * e.D / BT_V + 0.2, 0.5)); } return k; }
function btTreeGlow(t) { let k = 0; for (const te of BT_T().emits) { const e = btEcho(te); if (e.D < 130) continue; k = Math.max(k, bump(t, te + e.D / BT_V + 0.25, 0.55)); } return k; }
function btTreePath(ctx) {   // trunk + long branch to the left, one outline (tree units: base centre at 0, 0)
  ctx.moveTo(-70, 0); ctx.quadraticCurveTo(-48, -150, -46, -300); ctx.lineTo(-46, -360);
  ctx.quadraticCurveTo(-140, -392, -258, -400); ctx.quadraticCurveTo(-380, -400, -470, -384); ctx.quadraticCurveTo(-478, -398, -462, -406);
  ctx.quadraticCurveTo(-360, -426, -250, -424); ctx.quadraticCurveTo(-120, -420, -40, -400);
  ctx.quadraticCurveTo(-36, -470, -50, -540); ctx.lineTo(48, -540); ctx.quadraticCurveTo(44, -300, 60, -150); ctx.quadraticCurveTo(70, -40, 90, 0); ctx.closePath();
}
function btTree(ctx, t, n) {   // the old tree on the right (behind the bat): trunk, long branch, a hollow, leafy crown
  if (KEY !== 'bat') return;
  const [bx, by] = BT_GEO().tree, s = M.FORMAT.portrait ? 0.8 : 1, gl = btTreeGlow(t);
  const bark = mixh('#8A5E3C', '#3A3262', n * 0.75), barkD = mixh('#6E4A2E', '#2C2650', n * 0.75), leaf = mixh('#5DB55A', '#23406A', n * 0.7), leafL = mixh('#7CCB66', '#2E5280', n * 0.7);
  ctx.save(); ctx.translate(bx, by); ctx.scale(s, s);
  // roots
  for (const d of [-1, 1]) aShape(ctx, () => { ctx.moveTo(d * 40, -40); ctx.quadraticCurveTo(d * 90, -10, d * 130, 6); ctx.lineTo(d * 60, 8); ctx.closePath(); }, bark, 5);
  aShape(ctx, () => btTreePath(ctx), bark, 6);
  // bark lines + the hollow
  ctx.strokeStyle = barkD; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1] of [[-14, -60, -22, -170], [22, -120, 18, -240], [-20, -260, -12, -330], [-200, -410, -320, -406]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 8, (y0 + y1) / 2, x1, y1); ctx.stroke(); }
  aShape(ctx, () => ctx.ellipse(8, -200, 20, 30, 0, 0, TAU), mixh('#3A2618', '#14122E', n), 4);
  // a little twig with two leaves on the branch
  ctx.strokeStyle = bark; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-190, -420); ctx.quadraticCurveTo(-200, -446, -212, -468); ctx.stroke();
  for (const [lx, ly, r] of [[-218, -478, 0.6], [-196, -472, -0.7]]) aShape(ctx, () => ctx.ellipse(lx, ly, 16, 8, r, 0, TAU), leafL, 3.5);
  // the "seen by sound" glow: the tree outline lights up when an echo bounces off it
  if (gl > 0.01) { ctx.save(); ctx.globalAlpha = gl; ctx.shadowColor = 'rgba(160,240,255,0.9)'; ctx.shadowBlur = 24; ctx.beginPath(); btTreePath(ctx); ctx.lineWidth = 7; ctx.strokeStyle = '#BFF3FF'; ctx.stroke(); ctx.restore(); }
  // leafy crown (sways a little)
  const sw = 4 * Math.sin(t * 0.9);
  for (const [cx, cy, r, c] of [[-120, -560, 100, leaf], [40, -640, 132, leaf], [150, -540, 116, leaf], [-40, -520, 96, leafL], [100, -470, 92, leafL], [-110, -470, 74, leafL]]) aShape(ctx, () => ctx.arc(cx + sw, cy, r, 0, TAU), c, 6);
  if (gl > 0.01) { ctx.save(); ctx.globalAlpha = gl * 0.5; for (const [cx, cy, r] of [[-120, -560, 100], [40, -640, 132], [150, -540, 116]]) { ctx.beginPath(); ctx.arc(cx + sw, cy, r, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = '#BFF3FF'; ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
function btTent(ctx, x, y, s, t, fire) {   // a little tent with a tiny campfire (the bat's "night-time camp")
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  aShape(ctx, () => { ctx.moveTo(-60, 0); ctx.lineTo(0, -80); ctx.lineTo(60, 0); ctx.closePath(); }, '#FF8A5C', 4);
  aShape(ctx, () => { ctx.moveTo(-16, 0); ctx.lineTo(0, -44); ctx.lineTo(16, 0); ctx.closePath(); }, '#7A3A3A', 3);
  if (fire > 0.01) {
    ctx.translate(96, 0); ctx.scale(fire, fire);
    ctx.strokeStyle = '#7A4A2A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, -8); ctx.moveTo(20, 0); ctx.lineTo(-20, -8); ctx.stroke();
    aGlow(ctx, 24, '255,200,90', 0.6);
    const fl = 1 + 0.15 * Math.sin(t * 13);
    aShape(ctx, () => { ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-16, -30 * fl, 0, -46 * fl); ctx.quadraticCurveTo(16, -30 * fl, 14, -6); ctx.closePath(); }, '#FFB830', 3);
    ctx.fillStyle = '#FFF1A0'; ctx.beginPath(); ctx.ellipse(0, -16, 6, 12 * fl, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function btSky(ctx, t, u, pan) {   // the moon, the bat's guess bubble, the labels and the fact
  if (KEY !== 'bat') return;
  const P = M.FORMAT.portrait, G = BT_GEO(), dy = pan * H * 0.9, n = nightK(t), g = BT_T(), a2 = btA2();
  if (n > 0.02) {   // the moon rises with the night and stays for the end card
    const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n);
    ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr, '255,246,200', 0.4);
    aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01);
    ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  if (!T.kara2) return;
  // the bat's guess: a tiny head-lamp, glasses, a night-time camp
  {
    const q = springU(u, U(g.A1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, g.A1.t1 + 0.8, g.A1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q, cs = r / 145;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.9), Math.max(0.5, r * 0.64), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const sg = ctx.createLinearGradient(0, -100, 0, 100); sg.addColorStop(0, '#2E2F86'); sg.addColorStop(1, '#6A4FA8'); ctx.fillStyle = sg; ctx.fillRect(-150, -110, 300, 220);
      for (let i = 0; i < 9; i++) { ctx.globalAlpha = Math.min(1, q) * (0.5 + 0.5 * Math.sin(t * 2 + i)); star5(ctx, -120 + 240 * hash01(i, 951), -80 + 70 * hash01(i, 952), 4 + 2 * hash01(i, 953), '#FFF4C7', i); }
      ctx.globalAlpha = Math.min(1, q);
      ctx.fillStyle = '#4E7A5E'; ctx.beginPath(); ctx.moveTo(-160, 110); ctx.lineTo(-160, 50); ctx.quadraticCurveTo(0, 26, 160, 48); ctx.lineTo(160, 110); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      const kc = springU(u, U(g.tCamp) - 0.3, SPRING.bouncy);
      if (kc > 0.01) btTent(ctx, -96, 50, 0.62 * kc, t, kc);
      const kl = springU(u, U(g.tLamp) - 0.2, SPRING.bouncy), kg = springU(u, U(g.tGlasses) - 0.2, SPRING.bouncy);
      bat(ctx, 58, 62 - 8 * Math.sin(t * 2.4), 0.4, { t, fly: 1, flap: 8, look: -0.4, lamp: Math.min(1, kl), beam: Math.min(1, kl) * (0.75 + 0.25 * Math.sin(t * 3)), glasses: kg > 0.5, open: 0.2 + 0.2 * Math.sin(t * 5) });
      ctx.restore();
      ctx.restore();
    }
  }
  // words that explain it, between Kara and the bat; gone before the last chorus
  if (t < a2) {
    const [lx, ly] = G.label, fs = P ? 70 : 56, AL = g.AL;
    ctx.save(); ctx.translate(0, dy);
    const s1 = 1 - prog(t, g.tEcho - 0.4, g.tEcho);
    if (t > g.tSq - 0.3 && s1 > 0.01) { ctx.save(); ctx.globalAlpha = s1; tuLabel(ctx, u, U(g.tSq), lx, ly, 'SQUEAK!', fs * 1.1, '#FFE36B', 'a tiny, high little sound'); ctx.restore(); }
    const s2 = 1 - prog(t, g.tWay - 0.5, g.tWay - 0.1);
    if (t > g.tEcho - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha = s2; tuLabel(ctx, u, U(g.tEcho) + 0.2, lx, ly, 'ECHOES BOUNCE BACK!', fs * 0.92, '#BFF3FF', 'from the tree back to the big ears'); ctx.restore(); }
    const s3 = 1 - prog(t, g.K2.t1 + 1.6, g.K2.t1 + 2.2);
    if (t > g.tWay - 0.3 && s3 > 0.01) { ctx.save(); ctx.globalAlpha = s3; tuLabel(ctx, u, U(g.tWay), lx, ly, 'THEY SHOW THE WAY!', fs * 0.92, '#FFB870', 'now the bat knows where the tree is'); ctx.restore(); }
    const s4 = 1 - prog(t, g.tHome - 0.5, g.tHome - 0.1);
    if (t > g.tListen - 0.3 && s4 > 0.01) { ctx.save(); ctx.globalAlpha = s4; tuLabel(ctx, u, U(g.tListen), lx, ly, 'LISTEN...', fs, '#C9A2FF', 'the echo tells where things are'); ctx.restore(); }
    const f0 = g.A2.t1 + 1.2, fOut = 1 - prog(t, Math.min(a2, AL.t0 + 12) - 1.2, Math.min(a2, AL.t0 + 12));
    if (t > f0 - 0.2 && fOut > 0.01) {
      const [fx, fy] = G.fact;
      ctx.save(); ctx.globalAlpha = fOut;
      tuLabel(ctx, u, U(f0), fx, fy - 40, 'BATS SEE', P ? 62 : 56, '#FFE36B');
      tuLabel(ctx, u, U(f0 + 1.0), fx, fy + 36, 'WITH SOUND!', P ? 66 : 60, '#BFF3FF', 'squeaks + echoes = echolocation');
      ctx.restore();
    }
    ctx.restore();
  }
}
function btTrack(ctx, t, t0, t1, n) {   // a dotted glowing track from the bat up to its home on the branch
  const k = E.outCubic(prog(t, t0, t0 + 1.4)) * (1 - prog(t, t1, t1 + 0.6)); if (k <= 0.01) return;
  const [mx, my] = btMouth(t0), [hx, hy] = BT_GEO().home, cx = (mx + hx) / 2 - 220, cy = Math.min(my, hy) - 40;
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5) * (1 - prog(t, t1, t1 + 0.6));
  const N = 22;
  for (let i = 0; i <= N * k; i++) {
    const q = i / N, x = (1 - q) * (1 - q) * (mx - 40) + 2 * q * (1 - q) * cx + q * q * hx, y = (1 - q) * (1 - q) * (my - 60) + 2 * q * (1 - q) * cy + q * q * (hy + 30);
    ctx.fillStyle = '#FFE36B'; ctx.beginPath(); ctx.arc(x, y, 6 + 1.5 * Math.sin(t * 6 - i), 0, TAU); ctx.fill();
  }
  if (k > 0.95) bigStar(ctx, hx, hy + 30, 12, 1, t);
  ctx.restore();
}
function btFore(ctx, t, u, pan) {   // squeak rings out to the tree, gold echoes back to the ears, the track home, z's when asleep
  if (KEY !== 'bat') return;
  const dy = pan * H * 0.9, n = nightK(t), g = BT_T(); if (dy > H) return;
  ctx.save(); ctx.translate(0, dy); ctx.lineCap = 'round';
  for (const te of g.emits) {
    if (t < te || t > te + 4) continue;
    const e = btEcho(te), HW = 0.55;
    for (let k = 0; k < 3; k++) {
      const r = BT_V * (t - te - k * 0.14);
      if (r > 8 && r < e.D) { ctx.globalAlpha = 1 - 0.45 * r / e.D; ctx.strokeStyle = C.ink; ctx.lineWidth = 16 - 5 * r / e.D; ctx.beginPath(); ctx.arc(e.sx, e.sy, r, e.a - HW, e.a + HW); ctx.stroke(); ctx.strokeStyle = '#9FEBFF'; ctx.lineWidth = 9 - 3 * r / e.D; ctx.beginPath(); ctx.arc(e.sx, e.sy, r, e.a - HW, e.a + HW); ctx.stroke(); }
      const r2 = r - e.D;
      if (e.D > 130 && r2 > 4 && r2 < e.D - 60) { ctx.globalAlpha = 1 - 0.4 * r2 / e.D; ctx.strokeStyle = C.ink; ctx.lineWidth = 16 - 5 * r2 / e.D; ctx.beginPath(); ctx.arc(e.tx, e.ty, r2, e.a + Math.PI - HW * 0.8, e.a + Math.PI + HW * 0.8); ctx.stroke(); ctx.strokeStyle = '#FFE36B'; ctx.lineWidth = 9 - 3 * r2 / e.D; ctx.beginPath(); ctx.arc(e.tx, e.ty, r2, e.a + Math.PI - HW * 0.8, e.a + Math.PI + HW * 0.8); ctx.stroke(); }
    }
    const hit = bump(t, te + e.D / BT_V + 0.15, 0.35);
    if (hit > 0.01 && e.D > 130) { ctx.globalAlpha = hit; ctx.save(); ctx.translate(e.tx, e.ty); aGlow(ctx, 40, '255,236,140', 0.8); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
  btTrack(ctx, t, g.tWay - 0.1, g.K2.t1 + 1.6, n);
  btTrack(ctx, t, g.tHome - 0.1, g.A2.t1 + 1.2, n);
  // little "squeak" notes popping out of the mouth on every squeak
  for (const s of g.squeaks) {
    const p = prog(t, s, s + 1.1); if (p <= 0 || p >= 1) continue;
    const [mx, my] = btMouth(s);
    ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); otext(ctx, 'squeak!', mx - 40 - 40 * p, my - 90 - 70 * p, 30 + 8 * p, '#FFFFFF'); ctx.restore();
  }
  const p = btPos(t);
  if (p.sleep > 0.5) for (let i = 0; i < 3; i++) { const q = ((t - g.tFly1) / 2.4 + i / 3) % 1; if (q < 0) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * q) * prog(p.sleep, 0.5, 1); otext(ctx, 'z', p.x + 60 * ASC + q * 70, p.y + 60 - q * 130, 32 + q * 24, C.white); ctx.restore(); }
  ctx.restore();
}

// ---------------------------------------------------------------- sheep: Little Sheep and the Warm Sweater
// A green meadow with a wooden spinning wheel and a wool basket on the right. Kara asks where sweaters come from; the
// sheep's guess (sweaters growing on a tree, sweaters falling from a cloud in a winter breeze) pops up in a bubble.
// Kara's answer: friendly round scissors give the sheep a gentle haircut and the wool flies into the basket ("SNIP"),
// the wheel spins it into a ball of yarn ("SPIN"), and in a big bubble two needles knit a cosy star sweater ("KNIT").
// The sheep hops over for a woolly hug; its wool grows back during the choruses; at night it lies down and sleeps.
const SH_GEO = () => (M.FORMAT.portrait
  ? { wheel: [860, 1500, 0.72], basket: [610, 1560, 0.8], bubble: [560, 1060, 140, [[690, 1330, 13], [640, 1260, 20]]],
      kbubble: [560, 1060, 160, [[380, 1360, 13], [430, 1280, 20]]], label: [540, 870], fact: [540, 880], moon: [860, 640, 54] }
  : { wheel: [1712, 935, 0.92], basket: [1508, 968, 0.9], bubble: [985, 450, 140, [[1205, 680, 13], [1135, 605, 20]]],
      kbubble: [910, 445, 165, [[600, 650, 13], [680, 590, 20]]], label: [850, 705], fact: [830, 650], moon: [1660, 300, 56] });
let _sht = null;
function SH_T() {   // when the key words are sung
  if (_sht) return _sht;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 15, t1: 25 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16, lines: [] }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const AL = T.all || { t0: A2.t1 + 6, t1: A2.t1 + 20 };
  const tSweater = f('animal1', /^sweater/i) ?? A1.t0 + 1.5, tTrees = f('animal1', /^trees/i) ?? tSweater + 0.6, tClouds = f('animal1', /^clouds?/i) ?? A1.t1 - 3, tBreeze = f('animal1', /^breeze/i) ?? A1.t1 - 1;
  const tClip = f('kara2', /^clipped/i) ?? K2.t0 + 1.5, tCare = f('kara2', /^care/i) ?? tClip + 1, tSpun = f('kara2', /^spun/i) ?? K2.t1 - 4, tKnit = f('kara2', /^knitted/i) ?? tSpun + 1, tWear = f('kara2', /^wear/i) ?? K2.t1 - 0.5;
  const tWarm = f('animal2', /^warm/i) ?? A2.t0 + 1.2, tGood = f('animal2', /^goodnight/i) ?? A2.t1 - 3, tHug = f('animal2', /^hug/i) ?? A2.t1 - 0.6;
  const snips = allWords(/^snip/i).map((w) => w.t0), spins = allWords(/^spin/i).map((w) => w.t0), knits = allWords(/^knit$/i).map((w) => w.t0);
  const moons = allWords(/^(night|goodnight)/i).map((w) => w.t0);
  return (_sht = { K1, A1, K2, A2, AL, tSweater, tTrees, tClouds, tBreeze, tClip, tCare, tSpun, tKnit, tWear, tWarm, tGood, tHug, snips, spins, knits, moons });
}
const shA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
function shShorn(t) { const g = SH_T(); return E.inOutSine(prog(t, g.tClip - 0.15, g.tClip + 1.9)) * (1 - E.inOutSine(prog(t, g.AL.t0, shA2()))); }
function shSleep(t) { return T.outro ? prog(t, T.outro.t0 + 1.4, T.end + 1.0) : prog(t, T.end + 0.2, T.end + 1.4); }
function shHugMove(t) { const g = SH_T(); return E.inOutSine(prog(t, g.tGood - 0.2, g.tGood + 0.6)) * (1 - E.inOutSine(prog(t, g.tHug + 1.4, g.tHug + 2.4))); }
function shWheelA(t) {   // spinning-wheel angle: slow turn by day, fast on "spun" and on every "spin"
  const g = SH_T(); let a = t * 0.6;
  a += 9 * E.inOutSine(prog(t, g.tSpun - 0.3, g.tKnit + 2.2));
  for (const s of g.spins) a += 5 * E.inOutSine(prog(t, s - 0.1, s + 1.2));
  return a * (1 - 0.0 * nightK(t));
}
function shYarn(t) { const g = SH_T(); return E.outCubic(prog(t, g.tSpun - 0.2, g.tKnit + 2.0)); }   // the yarn ball on the wheel grows while it spins
function shKnit(t) { const g = SH_T(); return E.inOutSine(prog(t, g.tKnit - 0.2, g.tWear + 2.2)); }   // how much of the sweater is knitted
function shScissors(ctx, x, y, s, open, rot = 0) {   // friendly round-tipped scissors with orange handles
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const d of [-1, 1]) {
    ctx.save(); ctx.rotate(d * open * 0.42);
    aShape(ctx, () => { ctx.moveTo(-4, 0); ctx.lineTo(-10, -18 * d); ctx.quadraticCurveTo(-60, -10 * d, -96, -2 * d); ctx.arc(-96, 2 * d * 0 - 0, 6, -Math.PI / 2, Math.PI / 2, d < 0); ctx.quadraticCurveTo(-50, 6 * d, -4, 0); ctx.closePath(); }, '#DCE6F2', 4);
    aShape(ctx, () => ctx.ellipse(30, 14 * d, 22, 15, 0.2 * d, 0, TAU), '#FF9A3C', 4.5);
    ctx.fillStyle = '#FFF4E0'; ctx.beginPath(); ctx.ellipse(30, 14 * d, 11, 7, 0.2 * d, 0, TAU); ctx.fill();
    ctx.restore();
  }
  aShape(ctx, () => ctx.arc(0, 0, 7, 0, TAU), '#FFD23F', 3.5);
  ctx.restore();
}
function shTuft(ctx, x, y, r, rot = 0) {   // a little cloud of wool
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const ps = [[-r * 0.6, r * 0.1, r * 0.55], [0, -r * 0.25, r * 0.7], [r * 0.6, r * 0.1, r * 0.55], [0, r * 0.25, r * 0.55]];
  ctx.fillStyle = A_INK; for (const [px, py, pr] of ps) { ctx.beginPath(); ctx.arc(px, py, pr + 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFF9EE'; for (const [px, py, pr] of ps) { ctx.beginPath(); ctx.arc(px, py, Math.max(0.5, pr - 1.5), 0, TAU); ctx.fill(); }
  ctx.restore();
}
function shYarnBall(ctx, x, y, r, rot, col = '#C79BFF', dark = '#9C6FE0') {   // a ball of yarn with wound lines
  if (r < 1) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  aShape(ctx, () => ctx.arc(0, 0, r, 0, TAU), col, Math.min(5, 1.5 + r * 0.12));
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, TAU); ctx.clip(); ctx.strokeStyle = dark; ctx.lineWidth = Math.max(1.5, r * 0.09);
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(i * r * 0.22, 0, r * 0.35, r * 1.1, 0.6, 0, TAU); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}
function shSweater(ctx, x, y, s, p, t, glow = 0) {   // a cosy purple sweater with a yellow star; p (0..1) = knitted rows from the bottom
  if (p <= 0.005) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0.01) aGlow(ctx, 90, '255,200,120', 0.45 * glow);
  const path = () => {
    ctx.moveTo(-58, 86); ctx.lineTo(-58, -20); ctx.lineTo(-92, 26); ctx.lineTo(-122, 0); ctx.lineTo(-74, -70); ctx.quadraticCurveTo(-50, -84, -30, -86);
    ctx.quadraticCurveTo(0, -66, 30, -86); ctx.quadraticCurveTo(50, -84, 74, -70); ctx.lineTo(122, 0); ctx.lineTo(92, 26); ctx.lineTo(58, -20); ctx.lineTo(58, 86); ctx.closePath();
  };
  const top = lerp(92, -92, p);
  ctx.save(); ctx.beginPath(); ctx.rect(-140, top, 280, 200); ctx.clip();
  aShape(ctx, path, '#A77BEA', 6);
  ctx.save(); ctx.beginPath(); path(); ctx.clip();
  ctx.fillStyle = '#8A5CD6'; for (const yy of [64, 76]) ctx.fillRect(-140, yy, 280, 6);   // ribbed hem
  ctx.fillStyle = '#FF8FB8'; ctx.fillRect(-140, 30, 280, 10); ctx.fillRect(-140, -30, 280, 10);   // pink stripes
  ctx.strokeStyle = 'rgba(70,40,120,0.22)'; ctx.lineWidth = 2.5;   // little knit V stitches
  for (let yy = -80; yy < 90; yy += 14) for (let xx = -120; xx < 124; xx += 14) { ctx.beginPath(); ctx.moveTo(xx - 4, yy - 3); ctx.lineTo(xx, yy + 3); ctx.lineTo(xx + 4, yy - 3); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.translate(0, 2); star5(ctx, 0, 0, 30, A_INK, 0); star5(ctx, 0, 0, 25, '#FFD84A', 0); ctx.restore();
  ctx.strokeStyle = '#8A5CD6'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-30, -84); ctx.quadraticCurveTo(0, -62, 30, -84); ctx.stroke();
  ctx.restore();
  // the knitting needles and the yarn, clicking along the top row while it is being knitted
  if (p < 0.999) {
    const ny = top, c = Math.sin(t * 14) * 0.22;
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(d * 14, ny); ctx.rotate(d * (0.55 + c * d));
      ctx.strokeStyle = A_INK; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, -104); ctx.stroke();
      ctx.strokeStyle = '#E8B070'; ctx.lineWidth = 6; ctx.stroke();
      aShape(ctx, () => ctx.arc(0, -108, 10, 0, TAU), d < 0 ? '#FF8FB8' : '#7FE3FF', 3.5);
      ctx.restore();
    }
    ctx.strokeStyle = '#A77BEA'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, ny); ctx.bezierCurveTo(60, ny - 20, 110, ny + 60, 150, 70); ctx.stroke();
    shYarnBall(ctx, 150, 72, 22, t * 2);
  }
  ctx.restore();
}
function shWheel(ctx, t, n) {   // a wooden spinning wheel: big spoked wheel, treadle, bench and the bobbin with the yarn on the left
  const [wx, wy, ws] = SH_GEO().wheel, wood = mixh('#C98A52', '#4E4774', n * 0.65), dark = mixh('#9A6038', '#3C3662', n * 0.65);
  ctx.save(); ctx.translate(wx, wy); ctx.scale(ws, ws);
  ctx.strokeStyle = A_INK; ctx.lineCap = 'round';
  const stick = (x0, y0, x1, y1, w = 16, col = wood) => { ctx.strokeStyle = A_INK; ctx.lineWidth = w + 8; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  // legs + treadle
  stick(-120, -70, -150, 0, 16); stick(100, -84, 128, 0, 16); stick(-10, -78, -20, 0, 14, dark);
  stick(-40, -10, 70, -24, 12, dark);
  // bench
  aShape(ctx, () => { ctx.moveTo(-170, -62); ctx.lineTo(140, -98); ctx.lineTo(144, -72); ctx.lineTo(-166, -36); ctx.closePath(); }, wood, 5);
  // uprights to the wheel axle
  const ax = 50, ay = -232;
  stick(20, -80, ax - 6, ay, 14); stick(84, -88, ax + 6, ay, 14);
  // the big wheel
  const R = 118, a = shWheelA(t);
  ctx.lineWidth = 26; ctx.strokeStyle = A_INK; ctx.beginPath(); ctx.arc(ax, ay, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = 17; ctx.strokeStyle = wood; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = dark; ctx.beginPath(); ctx.arc(ax, ay, R, 0, TAU); ctx.stroke();
  for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10; ctx.lineWidth = 7; ctx.strokeStyle = A_INK; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.cos(q) * (R - 8), ay + Math.sin(q) * (R - 8)); ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = wood; ctx.stroke(); }
  aShape(ctx, () => ctx.arc(ax, ay, 16, 0, TAU), dark, 4);
  // the flyer post and bobbin on the left, the drive band from the wheel
  stick(-130, -60, -130, -196, 14);
  const bx = -130, byy = -214;
  ctx.strokeStyle = mixh('#F5EDE0', '#9A96B8', n * 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ax, ay - R); ctx.lineTo(bx + 4, byy - 14); ctx.moveTo(ax, ay + R); ctx.lineTo(bx + 4, byy + 14); ctx.stroke();
  aShape(ctx, () => ctx.roundRect(bx - 34, byy - 16, 68, 32, 8), dark, 4);
  shYarnBall(ctx, bx, byy - 2, 6 + 30 * shYarn(t), shWheelA(t) * 1.6, mixh('#C79BFF', '#7A68B8', n * 0.5), mixh('#9C6FE0', '#5A4C98', n * 0.5));
  ctx.restore();
}
function shBasket(ctx, t, n, fill) {   // a woven basket that fills with wool after the haircut
  const [x, y, s] = SH_GEO().basket, cane = mixh('#D9A35E', '#5C5276', n * 0.6), cane2 = mixh('#B57E3E', '#463F66', n * 0.6);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // wool heaped inside
  const k = fill;
  if (k > 0.02) { ctx.save(); ctx.globalAlpha = 1; for (const [px, py, pr] of [[-38, -52, 26], [0, -62, 32], [38, -52, 26], [-16, -44, 22], [20, -44, 22]]) shTuft(ctx, px, -40 + (py + 40) * k, pr * (0.6 + 0.4 * k), 0); ctx.restore(); }
  aShape(ctx, () => { ctx.moveTo(-74, -54); ctx.lineTo(74, -54); ctx.lineTo(60, 0); ctx.lineTo(-60, 0); ctx.closePath(); }, cane, 5);
  ctx.strokeStyle = cane2; ctx.lineWidth = 3.5; for (const yy of [-38, -22, -8]) { ctx.beginPath(); ctx.moveTo(-70 + (yy + 54) * 0.26, yy); ctx.lineTo(70 - (yy + 54) * 0.26, yy); ctx.stroke(); }
  for (let xx = -54; xx <= 54; xx += 18) { ctx.beginPath(); ctx.moveTo(xx * 1.08, -52); ctx.lineTo(xx * 0.88, -2); ctx.stroke(); }
  aShape(ctx, () => ctx.roundRect(-80, -62, 160, 14, 7), cane2, 4);
  ctx.restore();
}
function shGround(ctx, t, n) {
  if (KEY !== 'sheep') return;
  const g = SH_T();
  shWheel(ctx, t, n);
  shBasket(ctx, t, n, E.outCubic(prog(t, g.tClip + 0.6, g.tClip + 2.4)) * (1 - prog(t, g.tSpun, g.tKnit + 2.0) * 0.7));
}
function shSky(ctx, t, u, pan) {   // the moon, the sheep's guess bubble, the knitting bubble, the labels and the fact
  if (KEY !== 'sheep') return;
  const P = M.FORMAT.portrait, G = SH_GEO(), dy = pan * H * 0.9, n = nightK(t), g = SH_T(), a2 = shA2();
  if (n > 0.02) {
    const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n);
    ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr, '255,246,200', 0.4);
    aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01);
    ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  if (!T.kara2) return;
  // the sheep's guess: sweaters growing on a tree, sweaters falling from a cloud in a winter breeze
  {
    const q = springU(u, U(g.A1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, g.A1.t1 + 0.8, g.A1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q, cs = r / 140 * (140 / 165) * 1.18;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.9), Math.max(0.5, r * 0.64), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const wint = prog(t, g.tClouds - 0.4, g.tClouds + 0.6);
      const sg = ctx.createLinearGradient(0, -90, 0, 90); sg.addColorStop(0, mixh('#9FDCFF', '#B8C8E8', wint)); sg.addColorStop(1, mixh('#D8F3FF', '#E8EEF8', wint)); ctx.fillStyle = sg; ctx.fillRect(-140, -100, 280, 200);
      ctx.fillStyle = mixh('#86CF7E', '#EAF2FA', wint * 0.8); ctx.beginPath(); ctx.moveTo(-150, 100); ctx.lineTo(-150, 50); ctx.quadraticCurveTo(0, 26, 150, 46); ctx.lineTo(150, 100); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      // the sweater tree pops up on "sweater", little sweaters hang on it like fruit on "trees"
      const kt = springU(u, U(g.tSweater) - 0.3, SPRING.bouncy);
      if (kt > 0.01) {
        ctx.save(); ctx.translate(-62, 52); ctx.scale(kt, kt);
        ctx.strokeStyle = A_INK; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -60); ctx.stroke(); ctx.strokeStyle = '#A5703E'; ctx.lineWidth = 10; ctx.stroke();
        for (const [px, py, pr] of [[-34, -84, 30], [0, -104, 36], [34, -84, 30], [0, -72, 30]]) { ctx.fillStyle = A_INK; ctx.beginPath(); ctx.arc(px, py, pr + 3, 0, TAU); ctx.fill(); }
        for (const [px, py, pr] of [[-34, -84, 30], [0, -104, 36], [34, -84, 30], [0, -72, 30]]) { ctx.fillStyle = '#5FBF63'; ctx.beginPath(); ctx.arc(px, py, pr - 1.5, 0, TAU); ctx.fill(); }
        [[-36, -70, '#FF8FB8'], [6, -100, '#FFD84A'], [36, -72, '#7FE3FF']].forEach(([px, py, c], i) => {
          const kk = springU(u, U(g.tTrees) - 0.2 + i * 0.25, SPRING.bouncy); if (kk <= 0.01) return;
          ctx.save(); ctx.translate(px, py); ctx.rotate(0.15 * Math.sin(t * 3 + i)); ctx.scale(0.17 * kk, 0.17 * kk);
          ctx.strokeStyle = A_INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, -80); ctx.stroke();
          aShape(ctx, () => { ctx.moveTo(-58, 86); ctx.lineTo(-58, -20); ctx.lineTo(-92, 26); ctx.lineTo(-122, 0); ctx.lineTo(-74, -70); ctx.lineTo(74, -70); ctx.lineTo(122, 0); ctx.lineTo(92, 26); ctx.lineTo(58, -20); ctx.lineTo(58, 86); ctx.closePath(); }, c, 12);
          ctx.restore();
        });
        ctx.restore();
      }
      // a grey winter cloud on "clouds", sweaters and snowflakes drifting down in the breeze
      const kc = springU(u, U(g.tClouds) - 0.3, SPRING.bouncy);
      if (kc > 0.01) {
        ctx.save(); ctx.translate(64, -62); ctx.scale(kc, kc);
        for (const [px, py, pr] of [[-28, 4, 20], [0, -8, 26], [28, 4, 20]]) { ctx.fillStyle = A_INK; ctx.beginPath(); ctx.arc(px, py, pr + 3, 0, TAU); ctx.fill(); }
        for (const [px, py, pr] of [[-28, 4, 20], [0, -8, 26], [28, 4, 20]]) { ctx.fillStyle = '#E4E9F4'; ctx.beginPath(); ctx.arc(px, py, pr - 1.5, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#E4E9F4'; ctx.fillRect(-28, 4, 56, 20); ctx.strokeStyle = A_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-48, 24); ctx.lineTo(48, 24); ctx.stroke();
        ctx.restore();
        const kd = prog(t, g.tClouds + 0.2, g.tClouds + 5);
        for (let i = 0; i < 6; i++) {
          const p = (kd * 1.4 + i / 6) % 1, x = 30 + 70 * hash01(i, 811) + 24 * Math.sin(t * 2 + i) - p * 50 * (t > g.tBreeze ? 1.6 : 1), y = -40 + p * 130;
          if (kd <= 0) break;
          ctx.save(); ctx.globalAlpha = Math.min(1, q) * Math.sin(Math.PI * p); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3 + i) * 0.5);
          if (i % 2) { pbFlake(ctx, 0, 0, 7, t + i); }
          else { ctx.scale(0.1, 0.1); aShape(ctx, () => { ctx.moveTo(-58, 86); ctx.lineTo(-58, -20); ctx.lineTo(-92, 26); ctx.lineTo(-122, 0); ctx.lineTo(-74, -70); ctx.lineTo(74, -70); ctx.lineTo(122, 0); ctx.lineTo(92, 26); ctx.lineTo(58, -20); ctx.lineTo(58, 86); ctx.closePath(); }, ['#FF8FB8', '#A77BEA', '#FFD84A'][i % 3], 14); }
          ctx.restore();
        }
      }
      // a tiny sheep looking up and wondering
      sheep(ctx, 70, 92, 0.22, { t, look: -0.4, hop: 0.5 * Math.abs(Math.sin(TAU * u / 2)) });
      ctx.restore();
      ctx.restore();
    }
  }
  // Kara's answer: the big knitting bubble. Needles click and a cosy star sweater grows row by row.
  {
    const q = springU(u, U(g.tKnit) - 0.5, SPRING.bouncy) * (1 - prog(t, g.A2.t1 + 0.4, g.A2.t1 + 1.2));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.kbubble, r = R0 * q, cs = r / 165;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.translate(bx, by); ctx.scale(cs, cs);
      const warm = Math.max(prog(t, g.tWarm - 0.3, g.tWarm + 0.5) * (1 - prog(t, g.A2.t1, g.A2.t1 + 0.8)), 0);
      shSweater(ctx, -6, 12, 0.92, shKnit(t), t, warm);
      if (warm > 0.05) {   // warm little hearts rising from the finished sweater
        for (let i = 0; i < 4; i++) { const p = (t * 0.5 + i / 4) % 1; ctx.save(); ctx.globalAlpha = Math.min(1, q) * warm * Math.sin(Math.PI * p); ctx.translate(-90 + i * 60, 40 - p * 120); shHeart(ctx, 0, 0, 10, '#FF7FA8'); ctx.restore(); }
      }
      ctx.restore();
      ctx.restore();
    }
  }
  // words that explain it, in the clear space between Kara and the sheep; gone before the last chorus
  if (t < a2) {
    const [lx, ly] = G.label, fs = P ? 70 : 62, AL = g.AL;
    ctx.save(); ctx.translate(0, dy);
    const s1 = 1 - prog(t, g.tSpun - 0.5, g.tSpun - 0.1);
    if (t > g.tClip - 0.3 && s1 > 0.01) { ctx.save(); ctx.globalAlpha = s1; tuLabel(ctx, u, U(g.tClip) + 0.1, lx, ly - (P ? 0 : 140), 'SNIP, SNIP!', fs, '#FFE36B', 'a gentle haircut, it does not hurt'); ctx.restore(); }
    const s2 = 1 - prog(t, g.tKnit - 0.4, g.tKnit);
    if (t > g.tSpun - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha = s2; tuLabel(ctx, u, U(g.tSpun), lx, ly - (P ? 0 : 140), 'SPIN, SPIN!', fs, '#C9A2FF', 'the wool is twisted into yarn'); ctx.restore(); }
    const s3 = 1 - prog(t, g.tGood - 0.4, g.tGood + 0.1);
    if (t > g.tKnit - 0.3 && s3 > 0.01) { ctx.save(); ctx.globalAlpha = s3; tuLabel(ctx, u, U(g.tKnit), lx, ly, 'KNIT A SWEATER!', fs, '#FF9EC8', 'yarn becomes a cosy sweater'); ctx.restore(); }
    // the fact, after the dialogue
    const f0 = g.A2.t1 + 1.3, fOut = 1 - prog(t, Math.min(a2, AL.t0 + 16) - 1.2, Math.min(a2, AL.t0 + 16));
    if (t > f0 - 0.2 && fOut > 0.01) {
      const [fx, fy] = G.fact;
      ctx.save(); ctx.globalAlpha = fOut;
      tuLabel(ctx, u, U(f0), fx, fy - 44, 'SHEEP GET A HAIRCUT', P ? 58 : 56, '#FFE36B');
      tuLabel(ctx, u, U(f0 + 1.0), fx, fy + 40, 'ONCE A YEAR!', P ? 66 : 64, '#FF9EC8', 'and their wool grows back!');
      ctx.restore();
    }
    ctx.restore();
  }
}
function shHeart(ctx, x, y, r, col) { aShape(ctx, () => { ctx.moveTo(x, y + r); ctx.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.9, y - r * 1.8, x, y - r * 0.6); ctx.bezierCurveTo(x + r * 0.9, y - r * 1.8, x + r * 2, y - r * 0.4, x, y + r); }, col, Math.max(2, r * 0.3)); }
function shPos(t) { const [ax, ay] = APOS, m = shHugMove(t); return [ax - (M.FORMAT.portrait ? 60 : 110) * m - 40 * Math.sin(Math.PI * m) * 0, ay]; }
function shFore(ctx, t, u, pan) {   // scissors and flying wool, sparkles on "snip", hearts on the hug, z's when asleep
  if (KEY !== 'sheep') return;
  const G = SH_GEO(), dy = pan * H * 0.9; if (dy > H) return;
  const g = SH_T(), [sx, sy] = shPos(t), s = ASC;
  ctx.save(); ctx.translate(0, dy);
  // the gentle haircut: round scissors snip along the coat, tufts fly into the basket
  const kS = springU(u, U(g.tClip) - 0.6, SPRING.bouncy) * (1 - prog(t, g.tClip + 2.1, g.tClip + 2.6));
  if (kS > 0.01) {
    const p = prog(t, g.tClip - 0.15, g.tClip + 1.9), ang = Math.PI * (1.1 - 1.2 * p);
    const x = sx + Math.cos(ang) * 125 * s, y = sy - 120 * s + Math.sin(ang) * 66 * s - 30 * s;
    shScissors(ctx, x, y, 0.8 * kS, 0.5 + 0.5 * Math.sin(t * 16), ang + Math.PI * 0.5);
  }
  const [bx, by, bs] = G.basket;
  for (let i = 0; i < 7; i++) {
    const t0 = g.tClip - 0.05 + i * 0.27, p = prog(t, t0, t0 + 0.9); if (p <= 0 || p >= 1) continue;
    const a0 = Math.PI * (1.1 - 1.2 * (i / 7)), x0 = sx + Math.cos(a0) * 110 * s, y0 = sy - 130 * s + Math.sin(a0) * 60 * s;
    const x = lerp(x0, bx, p), y = lerp(y0, by - 60 * bs, p) - 140 * Math.sin(Math.PI * p);
    shTuft(ctx, x, y, 22 * (1 - 0.3 * p), t * 3 + i);
  }
  // sparkles + a mini scissors on every "snip", a little yarn ball hop on every "spin" (choruses)
  for (const w of g.snips) {
    if (w < g.AL.t0 - 0.5) continue;
    const k = bump(t, w + 0.15, 0.4); if (k < 0.02) continue;
    shScissors(ctx, sx + 150 * s, sy - 250 * s, 0.5 * k, 0.5 + 0.5 * Math.sin(t * 20), -0.6);
    for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + 0.4; ctx.save(); ctx.globalAlpha = k; star5(ctx, sx + 150 * s + Math.cos(a) * 70 * k, sy - 250 * s + Math.sin(a) * 70 * k, 9, '#FFE36B', t); ctx.restore(); }
  }
  // hearts float from the sheep to Kara on the woolly hug
  const kh = prog(t, g.tHug - 0.3, g.tHug + 2.6);
  if (kh > 0 && kh < 1) for (let i = 0; i < 6; i++) {
    const p = clamp(kh * 1.5 - i * 0.1); if (p <= 0 || p >= 1) continue;
    const x = lerp(sx - 60 * s, KX + 160, p) + 20 * Math.sin(t * 4 + i), y = lerp(sy - 220 * s, KY - 330, p) - 90 * Math.sin(Math.PI * p) - i * 8;
    ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); shHeart(ctx, x, y, 14 + 4 * (i % 2), ['#FF7FA8', '#FFB3D1'][i % 2]); ctx.restore();
  }
  const sl = shSleep(t);
  if (sl > 0.5) for (let i = 0; i < 3; i++) { const p = ((t - T.end) / 2.4 + i / 3) % 1; if (p < 0) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * prog(sl, 0.5, 1); otext(ctx, 'z', sx + 60 * s + p * 70, sy - 230 * s - p * 130, 34 + p * 26, C.white); ctx.restore(); }
  ctx.restore();
}
// ---------------------------------------------------------------- bird: Little Bird and the Wind
// A tall tree on the right with a long branch and a little nest; a wren-like songbird perches on the branch. Kara asks
// what the wind is; the bird's guess (a giant puffing his cheeks and blowing the clouds along) pops up in a bubble.
// Kara's answer in a big bubble: the sun warms the ground, warm air floats up (orange swirls), cool air rushes in
// underneath (blue arrows), the little tree bends: that is the wind. Swooshes and leaves blow across on every
// "whoosh", the branch rocks to and fro; the bird hops into its nest and is rocked to sleep under the stars.
const BD_GEO = () => (M.FORMAT.portrait
  ? { tree: [985, 1010, 120, 1530], nest: [830, 1252, 0.82], bubble: [540, 1000, 140, [[600, 1130, 12], [570, 1075, 18]]],
      kbubble: [540, 1000, 170, [[360, 1300, 13], [410, 1220, 20]]], label: [540, 800], fact: [540, 820], moon: [820, 620, 54], branchX: 470 }
  : { tree: [1795, 395, 150, 905], nest: [1598, 713, 1.0], bubble: [960, 445, 165, [[1205, 600, 13], [1135, 548, 20]]],
      kbubble: [890, 452, 170, [[560, 640, 13], [640, 588, 20]]], label: [800, 712], fact: [870, 660], moon: [1250, 320, 54], branchX: 1175 });
let _bdt = null;
function BD_T() {   // when the key words are sung
  if (_bdt) return _bdt;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 15, t1: 25 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16, lines: [] }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const AL = T.all || { t0: A2.t1 + 6, t1: A2.t1 + 20 };
  const tGiant = f('animal1', /^giant/i) ?? A1.t0 + 1, tBlows = f('animal1', /^blow/i) ?? tGiant + 0.6, tPuff = f('animal1', /^puff/i) ?? A1.t1 - 3, tClouds = f('animal1', /^clouds?/i) ?? A1.t1 - 1.5;
  const tSun = f('kara2', /^sun/i) ?? K2.t0 + 0.3, tWarms = f('kara2', /^warm/i) ?? tSun + 0.5, tFloats = f('kara2', /^float/i) ?? tWarms + 1.2, tHigh = f('kara2', /^high/i) ?? tFloats + 0.8;
  const tCool = f('kara2', /^cool/i) ?? K2.t1 - 3.5, tRush = f('kara2', /^rush/i) ?? tCool + 0.6, tWind = f('kara2', /^wind/i) ?? K2.t1 - 1.2, tBlowsBy = f('kara2', /^blow/i) ?? tWind + 0.4;
  const tTweet = f('animal2', /^twee/i) ?? A2.t0, tRock = f('animal2', /^rock/i) ?? A2.t0 + 1.5, tNest = f('animal2', /^nest/i) ?? tRock + 0.6, tGood = f('animal2', /^goodnight/i) ?? A2.t1 - 2, tRest = f('animal2', /^rest/i) ?? A2.t1 - 0.4;
  const whooshes = allWords(/^whoosh/i).map((w) => w.t0), rocks = allWords(/^(rocking|fro)/i).map((w) => w.t0);
  return (_bdt = { K1, A1, K2, A2, AL, tGiant, tBlows, tPuff, tClouds, tSun, tWarms, tFloats, tHigh, tCool, tRush, tWind, tBlowsBy, tTweet, tRock, tNest, tGood, tRest, whooshes, rocks });
}
const bdA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
function bdSleep(t) { return T.outro ? prog(t, T.outro.t0 + 1.4, T.end + 1.0) : prog(t, T.end + 0.2, T.end + 1.4); }
function bdWind(t) {   // how hard the wind blows right now (0..~1)
  const g = BD_T(); let k = 0.14 * (1 - 0.5 * nightK(t));
  k += 0.55 * E.inOutSine(prog(t, g.tRush - 0.2, g.tRush + 0.6)) * (1 - E.inOutSine(prog(t, g.tBlowsBy + 2.2, g.tBlowsBy + 3.6)));
  k += 0.35 * E.inOutSine(prog(t, g.tWind - 0.3, g.tWind + 0.5)) * (1 - E.inOutSine(prog(t, g.tBlowsBy + 2.2, g.tBlowsBy + 3.6)));
  for (const w of g.whooshes) k += 0.55 * bump(t, w + 0.35, 0.75);
  for (const w of g.rocks) k += 0.45 * bump(t, w + 0.4, 0.9);
  k += 0.5 * bump(t, g.tRock + 0.5, 1.4);
  return Math.min(1.1, k);
}
function bdSway(t) { return 0.010 * Math.sin(t * 1.1) + 0.034 * bdWind(t) * Math.sin(t * 2.3); }   // branch angle (radians) round the trunk
function bdBranchPt(x, y, t) {   // a point on the branch after the sway: rotate round the trunk joint
  const [tx] = BD_GEO().tree, [, ny] = BD_GEO().nest, a = bdSway(t), dx = x - tx, dyy = y - ny;
  return [tx + dx * Math.cos(a) - dyy * Math.sin(a), ny + dx * Math.sin(a) + dyy * Math.cos(a), a];
}
function bdMove(t) { const g = BD_T(); return E.inOutSine(prog(t, g.tNest - 0.1, g.tNest + 0.9)); }
function bdPos(t) {   // where the bird's feet are, how far it has flown in, whether it sits in the nest
  const [ax, ay] = APOS, [nx, ny, ns] = BD_GEO().nest, m = bdMove(t);
  const bx = lerp(ax, nx, m), by = lerp(ay, ny - 22 * ns, m);
  const [x, y, a] = bdBranchPt(bx, by, t);
  const fin = E.inOutSine(prog(t, 0.6, 3.0));   // flies in from the top right at the start
  const fx = lerp(x + 640, x, fin), fy = lerp(y - 520, y, fin) - 70 * Math.sin(Math.PI * fin);
  const hopArc = 150 * ASC * Math.sin(Math.PI * m);
  const fly = Math.max(fin < 0.999 ? 1 : 0, m > 0.02 && m < 0.98 ? 1 : 0);
  const g = BD_T(), sit = prog(t, g.tNest + 0.75, g.tNest + 1.05);
  return { x: fx, y: fy - hopArc, roll: a * 0.8 + (fin < 0.999 ? -0.25 * (1 - fin) : 0), fly, sit };
}
function bdLeaf(ctx, x, y, r, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  aShape(ctx, () => { ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.7, r, 0); ctx.quadraticCurveTo(0, r * 0.7, -r, 0); ctx.closePath(); }, col, Math.max(2, r * 0.16));
  ctx.strokeStyle = 'rgba(46,51,96,0.45)'; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke();
  ctx.restore();
}
function bdSwoosh(ctx, x, y, len, curl, lw, col) {   // a soft wind line ending in a little curl
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + len * 0.35, y - len * 0.06, x + len * 0.65, y + len * 0.06, x + len, y);
  if (curl) { const r = len * 0.09; ctx.arc(x + len, y - r, r, Math.PI / 2, Math.PI / 2 - TAU * 0.8, true); }
  ctx.stroke();
}
function bdCloud(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const ps = [[-50, 8, 34], [-14, -14, 44], [30, -4, 38], [58, 12, 28]];
  ctx.fillStyle = A_INK; for (const [px, py, r] of ps) { ctx.beginPath(); ctx.arc(px, py, r + 4, 0, TAU); ctx.fill(); }
  ctx.fillRect(-80, 8, 164, 34);
  ctx.fillStyle = col; for (const [px, py, r] of ps) { ctx.beginPath(); ctx.arc(px, py, r - 1, 0, TAU); ctx.fill(); }
  ctx.fillRect(-78, 10, 160, 28);
  ctx.restore();
}
function bdNest(ctx, t, n, front) {   // the little nest on the branch (moves with the branch), back half or front wall
  const [nx, ny, ns] = BD_GEO().nest, [x, y, a] = bdBranchPt(nx, ny, t);
  const wall = mixh('#B57E4A', '#5A4A6A', n * 0.6), hollow = mixh('#5E3A24', '#2A2448', n * 0.5), tw = mixh('#8A5A34', '#4A3E5E', n * 0.6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + 0.04 * Math.sin(t * 1.7) * (0.4 + bdWind(t))); ctx.scale(ns, ns);
  ctx.lineCap = 'round';
  if (!front) {
    aShape(ctx, () => ctx.ellipse(0, -54, 98, 24, 0, 0, TAU), hollow, 5);
    ctx.strokeStyle = tw; ctx.lineWidth = 6; for (let i = 0; i < 7; i++) { const xx = -84 + i * 28; ctx.beginPath(); ctx.moveTo(xx, -60 - 6 * (i % 2)); ctx.lineTo(xx + 30, -70 + 4 * (i % 2)); ctx.stroke(); }
  } else {
    aShape(ctx, () => { ctx.moveTo(-104, -54); ctx.quadraticCurveTo(-100, 6, 0, 8); ctx.quadraticCurveTo(100, 6, 104, -54); ctx.quadraticCurveTo(0, -24, -104, -54); ctx.closePath(); }, wall, 5);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-104, -54); ctx.quadraticCurveTo(-100, 6, 0, 8); ctx.quadraticCurveTo(100, 6, 104, -54); ctx.quadraticCurveTo(0, -24, -104, -54); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 9; i++) {
      const xx = -100 + i * 25, yy = -36 + 18 * hash01(i, 901);
      ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(xx - 26, yy + 6); ctx.lineTo(xx + 26, yy - 6 + 10 * (i % 2)); ctx.stroke();
      ctx.strokeStyle = i % 3 === 0 ? mixh('#D9A35E', '#6A5A7E', n * 0.6) : tw; ctx.lineWidth = 4.5; ctx.stroke();
    }
    ctx.restore();
    // two little twig ends poking out
    ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-96, -40); ctx.lineTo(-128, -52); ctx.moveTo(92, -30); ctx.lineTo(126, -46); ctx.stroke();
    ctx.strokeStyle = tw; ctx.lineWidth = 4.5; ctx.stroke();
  }
  ctx.restore();
}
function bdBranch(ctx, t, n) {   // the long branch from the trunk to the left, with leaves; it rocks with the wind
  const G = BD_GEO(), [tx] = G.tree, [, ny] = G.nest, x0 = G.branchX, a = bdSway(t);
  const col = mixh('#8A5A3C', '#3E3A64', n * 0.6), lc = mixh('#6CC760', '#2E5A6E', n * 0.6);
  ctx.save(); ctx.translate(tx, ny); ctx.rotate(a); ctx.translate(-tx, -ny);
  aShape(ctx, () => { ctx.moveTo(tx - 10, ny - 4); ctx.quadraticCurveTo((tx + x0) / 2, ny + 2, x0, ny - 12); ctx.quadraticCurveTo(x0 - 12, ny, x0, ny + 6); ctx.quadraticCurveTo((tx + x0) / 2, ny + 26, tx - 10, ny + 40); ctx.closePath(); }, col, 5);
  ctx.strokeStyle = 'rgba(46,51,96,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const bx = x0 + 80 + i * (tx - x0 - 120) / 4; ctx.beginPath(); ctx.moveTo(bx, ny + 10); ctx.lineTo(bx + 34, ny + 12); ctx.stroke(); }
  aShape(ctx, () => { ctx.moveTo(x0 + 70, ny - 6); ctx.quadraticCurveTo(x0 + 50, ny - 40, x0 + 20, ny - 58); ctx.lineTo(x0 + 28, ny - 64); ctx.quadraticCurveTo(x0 + 62, ny - 46, x0 + 84, ny - 6); ctx.closePath(); }, col, 4);
  const fl = bdWind(t);
  [[x0 + 18, ny - 66, -0.6], [x0 + 46, ny - 50, 0.5], [x0 - 6, ny - 8, -2.6], [x0 + 150, ny + 30, 2.2], [x0 + 300, ny + 32, 2.0]].forEach(([lx, ly, r], i) => bdLeaf(ctx, lx, ly, 22, r + 0.25 * fl * Math.sin(t * 7 + i), lc));
  ctx.restore();
}
function bdTree(ctx, t, n) {   // trunk + canopy that sways a little more than the branch
  const [tx, ty, R, gy] = BD_GEO().tree, dim = (c) => mixh(c, '#2E3C6E', n * 0.6), a = bdSway(t) * 0.7;
  aShape(ctx, () => { ctx.moveTo(tx - 46, gy + 14); ctx.quadraticCurveTo(tx - 26, ty + R * 0.7, tx - 22, ty + 20); ctx.lineTo(tx + 22, ty + 20); ctx.quadraticCurveTo(tx + 30, ty + R * 0.7, tx + 50, gy + 14); ctx.closePath(); }, dim('#8A5A3C'), 5);
  ctx.save(); ctx.translate(tx, ty + R); ctx.rotate(a); ctx.translate(-tx, -ty - R);
  for (const [ddx, ddy, r, c] of [[-0.62, 0.2, 0.6, '#5DB55A'], [0.62, 0.15, 0.6, '#5DB55A'], [0, -0.32, 0.72, '#6CC760'], [-0.28, 0.38, 0.55, '#4FA650'], [0.32, 0.42, 0.55, '#4FA650']]) aShape(ctx, () => ctx.arc(tx + ddx * R, ty + ddy * R, r * R, 0, TAU), dim(c), 5);
  ctx.fillStyle = mixh('#8EDC7A', '#3E6A7E', n * 0.6);
  for (const [ddx, ddy] of [[-0.3, -0.5], [0.2, -0.62], [0.55, -0.05], [-0.7, 0.05]]) { ctx.beginPath(); ctx.ellipse(tx + ddx * R, ty + ddy * R, R * 0.16, R * 0.08, -0.5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function bdGround(ctx, t, n) {   // grass tufts that bend in the wind
  if (KEY !== 'bird') return;
  const P = M.FORMAT.portrait, top = P ? 1500 : 870, wk = bdWind(t), col = mixh('#4FA650', '#22306A', n), col2 = mixh('#7ED36A', '#2C3C7E', n);
  for (let i = 0; i < 16; i++) {
    const x = 60 + i * (W - 120) / 15 + 30 * hash01(i, 911), y = top + 90 + (H - top - 120) * hash01(i, 912);
    if (!P && x < 700 && y > 900) continue;   // Kara's cloud covers the lower left
    const lean = 0.12 + 0.5 * wk + 0.12 * Math.sin(t * 2.5 + i) * (0.3 + wk);
    for (let j = -2; j <= 2; j++) {
      const h = 34 + 10 * (2 - Math.abs(j)), bx = x + j * 9, a = lean + j * 0.18;
      ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + Math.sin(a) * h * 0.4, y - h * 0.6, bx + Math.sin(a) * h, y - Math.cos(a) * h); ctx.stroke();
      ctx.strokeStyle = j % 2 ? col : col2; ctx.lineWidth = 4.5; ctx.stroke();
    }
  }
}
function bdSun(ctx, x, y, r, t, k) {   // a smiling sun with soft rays (inside Kara's bubble)
  ctx.save(); ctx.translate(x, y);
  aGlow(ctx, r, '255,210,110', 0.55 + 0.35 * k);
  ctx.save(); ctx.rotate(t * 0.6); ctx.strokeStyle = '#FFB62E'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.lineTo(Math.cos(a) * r * (1.6 + 0.15 * k), Math.sin(a) * r * (1.6 + 0.15 * k)); ctx.stroke(); }
  ctx.restore();
  aShape(ctx, () => ctx.arc(0, 0, r * (1 + 0.1 * k), 0, TAU), '#FFD84A', 4);
  ctx.translate(0, 3); cuteFace(ctx, r * 0.7, { happy: 1 });
  ctx.restore();
}
function bdArrow(ctx, pts, p, col, lw) {   // a soft wavy arrow along pts, drawn up to fraction p, with a round arrowhead
  if (p <= 0.01) return;
  const N = 40, pt = (q) => { const f = q * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [c, w] of [[A_INK, lw + 7], [col, lw]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i <= N * p; i++) { const [x, y] = pt(i / N); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  const [x1, y1] = pt(p), [x0, y0] = pt(Math.max(0, p - 0.06)), a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.translate(x1, y1); ctx.rotate(a);
  aShape(ctx, () => { ctx.moveTo(lw * 1.9, 0); ctx.lineTo(-lw * 0.9, -lw * 1.5); ctx.lineTo(-lw * 0.9, lw * 1.5); ctx.closePath(); }, col, 4);
  ctx.restore();
}
function bdGiant(ctx, x, y, s, t, puff, blink) {   // a big friendly giant face puffing his cheeks (the bird's guess)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const skin = '#FFC9A0';
  // wild curly hair
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + 0.9 * i / 8); aShape(ctx, () => ctx.arc(Math.cos(a) * 66, Math.sin(a) * 62 - 6, 22, 0, TAU), '#B8743E', 4); }
  aShape(ctx, () => ctx.ellipse(0, 0, 66, 70, 0, 0, TAU), skin, 5);
  // puffed cheeks bulging out
  const pc = 22 + 12 * puff;
  for (const d of [-1, 1]) aShape(ctx, () => ctx.arc(d * (34 + 6 * puff), 22, pc, 0, TAU), '#FFB49A', 4);
  // eyes (happy squint while blowing), bushy brows, nose
  ctx.strokeStyle = A_INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const d of [-1, 1]) {
    if (blink || puff > 0.4) { ctx.beginPath(); ctx.arc(d * 24, -12, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { ctx.fillStyle = A_INK; ctx.beginPath(); ctx.arc(d * 24, -12, 7, 0, TAU); ctx.fill(); }
    ctx.lineWidth = 8; ctx.strokeStyle = '#8A5230'; ctx.beginPath(); ctx.moveTo(d * 12, -32 - 4 * puff); ctx.lineTo(d * 38, -36 - 6 * puff); ctx.stroke(); ctx.strokeStyle = A_INK; ctx.lineWidth = 5;
  }
  aShape(ctx, () => ctx.ellipse(0, 8, 11, 9, 0, 0, TAU), '#FF9C86', 4);
  // little round blowing mouth
  aShape(ctx, () => ctx.ellipse(4, 38, 8 + 2 * puff, 7 + 3 * puff, 0, 0, TAU), '#7A1F3D', 4);
  ctx.restore();
}
function bdSky(ctx, t, u, pan) {   // drifting clouds, the tree, branch and nest (back), the moon, both bubbles, the labels and the fact
  if (KEY !== 'bird') return;
  const P = M.FORMAT.portrait, G = BD_GEO(), dy = pan * H * 0.9, n = nightK(t), g = BD_T(), a2 = bdA2();
  // soft day clouds sailing along in the wind (fade out at dusk)
  const ca = 1 - prog(t, NIGHT0 + 2, NIGHT0 + 9);
  if (ca > 0.01) {
    ctx.save(); ctx.globalAlpha = ca * 0.95;
    [[0.1, P ? 760 : 560, 1.25], [0.45, P ? 640 : 420, 1.0], [0.78, P ? 860 : 640, 1.1]].forEach(([x0, y0, s], i) => {
      const drift = t * (14 + 8 * i);
      const x = ((x0 * (W + 400) + drift) % (W + 400)) - 200;
      bdCloud(ctx, x, skyY(y0, pan) + 8 * Math.sin(t * 0.7 + i), s, mixh('#FFFFFF', '#F3D9E8', prog(t, NIGHT0 - 4, NIGHT0 + 10)));
    });
    ctx.restore();
  }
  if (n > 0.02) {   // the moon
    const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n);
    ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr, '255,246,200', 0.4);
    aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01);
    ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  if (dy < H) {
    ctx.save(); ctx.translate(0, dy);
    bdTree(ctx, t, n); bdBranch(ctx, t, n); bdNest(ctx, t, n, false);
    ctx.restore();
  }
  if (!T.kara2) return;
  // the bird's guess: a giant puffing his cheeks, blowing the clouds along
  {
    const q = springU(u, U(g.A1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, g.A1.t1 + 0.8, g.A1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q, cs = r / 140 * (140 / 165) * 1.18;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.9), Math.max(0.5, r * 0.64), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const sg = ctx.createLinearGradient(0, -90, 0, 90); sg.addColorStop(0, '#9FDCFF'); sg.addColorStop(1, '#D8F3FF'); ctx.fillStyle = sg; ctx.fillRect(-140, -100, 280, 200);
      const puff = Math.max(0.35 * (0.5 + 0.5 * Math.sin(t * 5)), bump(t, g.tBlows + 0.3, 0.8), bump(t, g.tPuff + 0.4, 1.0));
      const kg = springU(u, U(g.tGiant) - 0.3, SPRING.bouncy);
      if (kg > 0.01) {
        bdGiant(ctx, -52, 22 + 30 * (1 - kg), 0.72 * kg, t, puff, 0);
        for (let i = 0; i < 4; i++) {   // his breath: swooshes flying to the right
          const p = (t * 0.9 + i / 4) % 1; ctx.save(); ctx.globalAlpha = Math.min(1, q) * Math.sin(Math.PI * p) * kg;
          bdSwoosh(ctx, -8 + p * 100, 18 + (i - 1.5) * 24, 56, i % 2 === 0, 5, '#FFFFFF'); ctx.restore();
        }
      }
      const kc = springU(u, U(g.tClouds) - 0.4, SPRING.bouncy);
      if (kc > 0.01) for (let i = 0; i < 2; i++) { const x = 30 + ((t * 26 + i * 90) % 200) - 40; ctx.save(); ctx.globalAlpha = Math.min(1, q); bdCloud(ctx, x, -58 + i * 30, 0.3 * kc, '#FFFFFF'); ctx.restore(); }
      ctx.fillStyle = '#86CF7E'; ctx.beginPath(); ctx.moveTo(-150, 100); ctx.lineTo(-150, 74); ctx.quadraticCurveTo(0, 56, 150, 70); ctx.lineTo(150, 100); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      bird(ctx, 92, 80, 0.24, { t, look: -0.8, wave: 0.3 * puff, roll: -0.15 * puff });
      ctx.restore(); ctx.restore();
    }
  }
  // Kara's answer: sun warms the ground, warm air floats up, cool air rushes in, the little tree bends = wind
  {
    const q = springU(u, U(g.K2.t0) - 0.5, SPRING.bouncy) * (1 - prog(t, g.A2.t0 + 0.6, g.A2.t0 + 1.4));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.kbubble, r = R0 * q, cs = r / 170;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.92), Math.max(0.5, r * 0.66), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const sg = ctx.createLinearGradient(0, -110, 0, 110); sg.addColorStop(0, '#8ED4FF'); sg.addColorStop(1, '#DDF4FF'); ctx.fillStyle = sg; ctx.fillRect(-170, -120, 340, 240);
      const warm = prog(t, g.tWarms - 0.2, g.tWarms + 0.8);
      // ground, glowing warm under the sun
      ctx.fillStyle = '#86CF7E'; ctx.beginPath(); ctx.moveTo(-180, 120); ctx.lineTo(-180, 70); ctx.quadraticCurveTo(0, 50, 180, 66); ctx.lineTo(180, 120); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      if (warm > 0.01) { ctx.save(); ctx.globalAlpha *= warm; const hg = ctx.createRadialGradient(-40, 66, 6, -40, 66, 90); hg.addColorStop(0, 'rgba(255,150,60,0.85)'); hg.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = hg; ctx.fillRect(-140, -30, 200, 150); ctx.restore(); }
      bdSun(ctx, -110, -62, 24, t, bump(t, g.tSun + 0.25, 0.5) + 0.6 * bump(t, g.tWarms + 0.3, 0.6));
      // warm air floats up: three orange wavy arrows rising from the warm ground
      const up = E.outCubic(prog(t, g.tWarms + 0.2, g.tHigh + 0.4));
      for (let i = 0; i < 3; i++) {
        const x0 = -70 + i * 30;
        const pts = Array.from({ length: 7 }, (_, j) => [x0 + 12 * Math.sin(j * 1.3 + t * 2 + i), 52 - j * 24]);
        bdArrow(ctx, pts, clamp(up * 1.25 - i * 0.12), ['#FF9E4A', '#FF7A59', '#FFB84A'][i], 6);
      }
      // cool air rushes in underneath: blue arrows from the right, low over the ground
      const cin = E.outCubic(prog(t, g.tCool - 0.1, g.tRush + 0.7));
      for (let i = 0; i < 2; i++) {
        const yy = 30 + i * 18;
        const pts = Array.from({ length: 6 }, (_, j) => [160 - j * 34, yy + 5 * Math.sin(j * 1.6 + t * 3 + i)]);
        bdArrow(ctx, pts, clamp(cin * 1.2 - i * 0.15), ['#5FC8FF', '#8FDCFF'][i], 6);
      }
      // the little tree bends and a leaf flies: that is the wind
      const wk = E.inOutSine(prog(t, g.tWind - 0.3, g.tWind + 0.5));
      ctx.save(); ctx.translate(120, 66); ctx.rotate(-0.28 * wk + 0.06 * wk * Math.sin(t * 6));
      ctx.strokeStyle = A_INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.stroke(); ctx.strokeStyle = '#A5703E'; ctx.lineWidth = 7; ctx.stroke();
      for (const [px, py, pr] of [[-16, -58, 20], [12, -64, 22], [0, -80, 20]]) aShape(ctx, () => ctx.arc(px, py, pr, 0, TAU), '#5FBF63', 4);
      ctx.restore();
      if (wk > 0.05) for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= wk * Math.sin(Math.PI * p); bdLeaf(ctx, 120 - p * 260, -40 - i * 18 + 16 * Math.sin(t * 5 + i), 9, t * 6 + i, '#7CCB5A'); ctx.restore(); }
      ctx.restore(); ctx.restore();
    }
  }
  // words that explain it, under Kara's bubble; gone before the last chorus
  if (t < a2) {
    const [lx, ly] = G.label, fs = P ? 70 : 56, AL = g.AL;
    ctx.save(); ctx.translate(0, dy);
    const s1 = 1 - prog(t, g.tCool - 0.4, g.tCool);
    if (t > g.tWarms - 0.3 && s1 > 0.01) { ctx.save(); ctx.globalAlpha = s1; tuLabel(ctx, u, U(g.tWarms) + 0.1, lx, ly, 'WARM AIR RISES', fs, '#FFB870', 'the sun warms the air'); ctx.restore(); }
    const s2 = 1 - prog(t, g.tWind - 0.4, g.tWind);
    if (t > g.tCool - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha = s2; tuLabel(ctx, u, U(g.tCool), lx, ly, 'COOL AIR RUSHES IN', fs, '#9BE7FF', 'it takes the warm air\u2019s place'); ctx.restore(); }
    const s3 = 1 - prog(t, g.A2.t0 + 0.6, g.A2.t0 + 1.2);
    if (t > g.tWind - 0.3 && s3 > 0.01) { ctx.save(); ctx.globalAlpha = s3; tuLabel(ctx, u, U(g.tWind), lx, ly, 'WHOOSH! THAT\u2019S WIND!', fs, '#FFE36B', 'air on the move'); ctx.restore(); }
    // the fact, after the dialogue
    const f0 = g.A2.t1 + 1.3, fOut = 1 - prog(t, Math.min(a2, AL.t0 + 16) - 1.2, Math.min(a2, AL.t0 + 16));
    if (t > f0 - 0.2 && fOut > 0.01) {
      const [fx, fy] = G.fact;
      ctx.save(); ctx.globalAlpha = fOut;
      tuLabel(ctx, u, U(f0), fx, fy - 44, 'WIND IS', P ? 62 : 60, '#FFE36B');
      tuLabel(ctx, u, U(f0 + 0.8), fx, fy + 40, 'MOVING AIR!', P ? 70 : 68, '#A8EC8A', 'the sun makes the air move');
      ctx.restore();
    }
    ctx.restore();
  }
}
function bdFore(ctx, t, u, pan) {   // front of the nest, wind swooshes and blowing leaves, z's when asleep
  if (KEY !== 'bird') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t), wk = bdWind(t);
  if (dy < H) { ctx.save(); ctx.translate(0, dy); bdNest(ctx, t, n, true); ctx.restore(); }
  // wind swooshes drifting across (stronger wind = more and brighter); they ride up with the end pan a little
  const sa = clamp((wk - 0.08) * 1.3);
  if (sa > 0.01) {
    ctx.save(); ctx.translate(0, dy * 0.5);
    for (let i = 0; i < 7; i++) {
      const sp = 0.16 + 0.06 * hash01(i, 921), p = (t * sp + hash01(i, 922)) % 1, y = (P ? 700 : 330) + (P ? 900 : 520) * hash01(i, 923);
      const x = -260 + p * (W + 420);
      ctx.save(); ctx.globalAlpha = sa * Math.sin(Math.PI * p) * (i < 3 ? 1 : clamp((wk - 0.3) * 2.5)) * 0.85;
      bdSwoosh(ctx, x, y + 14 * Math.sin(t * 1.5 + i), 150 + 60 * hash01(i, 924), i % 2 === 0, 6, mixh('#FFFFFF', '#CFE2FF', n));
      ctx.restore();
    }
    ctx.restore();
  }
  // leaves tumbling across when it really blows
  const la = clamp((wk - 0.35) * 2.2);
  if (la > 0.01) {
    ctx.save(); ctx.translate(0, dy * 0.7);
    for (let i = 0; i < 8; i++) {
      const p = (t * (0.22 + 0.05 * hash01(i, 931)) + hash01(i, 932)) % 1, x = -80 + p * (W + 160), y = (P ? 1300 : 790) + (P ? 400 : 220) * hash01(i, 933) + 30 * Math.sin(t * 2.2 + i * 2);
      ctx.save(); ctx.globalAlpha = la * Math.min(1, Math.sin(Math.PI * p) * 3); bdLeaf(ctx, x, y, 14 + 5 * hash01(i, 934), t * (3 + i % 3) + i, mixh(['#7CCB5A', '#F2B84B', '#E9864A'][i % 3], '#5A6A9E', n * 0.6)); ctx.restore();
    }
    ctx.restore();
  }
  // a big gust sweeps across on every "whoosh": thick swooshes and a few leaves riding it
  for (const w of BD_T().whooshes) {
    const p = prog(t, w - 0.1, w + 2.3); if (p <= 0 || p >= 1) continue;
    const e = E.inOutSine(p), a = Math.sin(Math.PI * p);
    ctx.save(); ctx.translate(0, dy * 0.5);
    for (let j = 0; j < 4; j++) {
      const x = lerp(-420, W + 120, e) - j * 70 + 40 * (j % 2), y = (P ? 760 : 380) + j * (P ? 160 : 95) + 18 * Math.sin(t * 3 + j);
      ctx.save(); ctx.globalAlpha = a * 0.9; bdSwoosh(ctx, x, y, 230 + 40 * (j % 2), j % 2 === 0, 9, mixh('#FFFFFF', '#DDE8FF', n)); ctx.restore();
    }
    for (let j = 0; j < 3; j++) { ctx.save(); ctx.globalAlpha = a; bdLeaf(ctx, lerp(-300, W + 200, e) + 120 + j * 60, (P ? 820 : 430) + j * (P ? 200 : 110) + 30 * Math.sin(t * 4 + j), 15, t * 5 + j, mixh(['#7CCB5A', '#F2B84B', '#E9864A'][j], '#5A6A9E', n * 0.6)); ctx.restore(); }
    ctx.restore();
  }
  // little music notes float up from the bird on every "tweet"
  {
    const pb = bdPos(t);
    for (const w of allWords(/^twee/i)) {
      const p = prog(t, w.t0 - 0.05, w.t0 + 1.6); if (p <= 0 || p >= 1) continue;
      for (let j = 0; j < 2; j++) {
        const q = clamp(p * 1.2 - j * 0.2); if (q <= 0 || q >= 1) continue;
        const x = pb.x - 40 * ASC - 50 * q - j * 36, y = pb.y + dy - 240 * ASC - 120 * q + 10 * Math.sin(t * 6 + j);
        ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * q); ctx.translate(x, y); ctx.rotate(-0.15 + 0.2 * Math.sin(t * 4 + j));
        ctx.strokeStyle = A_INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(9, -34); ctx.quadraticCurveTo(20, -26, 22, -16); ctx.stroke();
        ctx.strokeStyle = '#A8EC8A'; ctx.lineWidth = 4; ctx.stroke();
        aShape(ctx, () => ctx.ellipse(0, 0, 11, 8, -0.4, 0, TAU), '#A8EC8A', 4);
        ctx.restore();
      }
    }
  }
  const sl = bdSleep(t), pp = bdPos(t);
  if (sl > 0.5) for (let i = 0; i < 3; i++) { const p = ((t - T.end) / 2.4 + i / 3) % 1; if (p < 0) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * prog(sl, 0.5, 1) * (1 - prog(t, PAN0 + 1.5, PAN0 + 2.5)); otext(ctx, 'z', pp.x + 50 + p * 70, pp.y + dy - 190 * ASC - p * 130, 32 + p * 24, C.white); ctx.restore(); }
}
// ---------------------------------------------------------------- raccoon: Little Raccoon Washes His Paws
// A garden before dinner: a wooden wash tub with a water pump on the right, a tree stump with a little dinner plate.
// Kara asks why we wash our hands; the raccoon's guess (the soap wants to play, a sea of bubbles) pops up in a bubble.
// Kara's answer in a big bubble: a magnified paw with tiny friendly germs on it; soap and water come, and on
// "one, two, three" the germs are wrapped in bubbles one by one and float away. The raccoon hops behind the tub and
// scrubs (water runs, bubbles heap up and float away), his paws sparkle, dinner; bubbles float up into the night sky
// in the choruses; he hops back by the stump, wraps his tail round and falls asleep under the stars.
const RC_GEO = () => (M.FORMAT.portrait
  ? { home: [600, 1640], tub: [820, 1660, 0.8], pump: [950, 1655, 0.8], stump: [330, 1560, 0.8], bubble: [540, 1000, 140, [[640, 1240, 12], [600, 1170, 18]]],
      kbubble: [540, 1000, 170, [[360, 1300, 13], [410, 1220, 20]]], label: [540, 800], fact: [540, 820], moon: [820, 620, 54] }
  : { home: [1250, 968], tub: [1500, 990, 1.0], pump: [1725, 990, 1.0], stump: [1020, 972, 1.0], bubble: [985, 470, 192, [[1215, 700, 14], [1140, 630, 21]]],
      kbubble: [905, 478, 200, [[560, 660, 13], [640, 606, 20]]], label: [860, 748], fact: [860, 650], moon: [1260, 300, 54] });
let _rct = null;
function RC_T() {   // when the key words are sung
  if (_rct) return _rct;
  const f = (sec, re, n = 0) => { const w = wordsIn(sec, re)[n]; return w ? w.t0 : null; };
  const K1 = T.kara1 || { t0: 15, t1: 25 }, A1 = T.animal1 || { t0: K1.t1 + 4, t1: K1.t1 + 12 }, K2 = T.kara2 || { t0: A1.t1 + 6, t1: A1.t1 + 16, lines: [] }, A2 = T.animal2 || { t0: K2.t1 + 2, t1: K2.t1 + 10 };
  const AL = T.all || { t0: A2.t1 + 6, t1: A2.t1 + 20 };
  const tSoapG = f('animal1', /^soap/i) ?? A1.t0 + 1, tPlay = f('animal1', /^play/i) ?? tSoapG + 0.8, tSea = f('animal1', /^(bubble|sea)/i) ?? A1.t1 - 1.5;
  const tGerms = f('kara2', /^germ/i) ?? K2.t0 + 0.4, tSee = f('kara2', /^see/i) ?? tGerms + 1.2, tWash = f('kara2', /^wash/i) ?? tSee + 1.0, tSoap = f('kara2', /^soap/i) ?? tWash + 0.8;
  const tOne = f('kara2', /^one/i) ?? K2.t1 - 1.6, tTwo = f('kara2', /^two/i) ?? tOne + 0.5, tThree = f('kara2', /^three/i) ?? tTwo + 0.5;
  const tScrub = f('animal2', /^scrub/i) ?? A2.t0, tShine = f('animal2', /^(shine|bright)/i) ?? A2.t0 + 1.6, tDinner = f('animal2', /^dinner/i) ?? A2.t1 - 2.2, tGood = f('animal2', /^goodnight/i) ?? A2.t1 - 0.6;
  const scrubs = allWords(/^(scrub|rub)/i).filter((w) => w.t0 > A2.t0 - 0.3).map((w) => w.t0);
  const hoorays = allWords(/^hooray/i).map((w) => w.t0), cleans = allWords(/^clean/i).map((w) => w.t0), tubs = allWords(/^(bubbles?|tub|sink)/i).filter((w) => w.t0 > A2.t1).map((w) => w.t0);
  const chitters = allWords(/^chitter/i).map((w) => w.t0);
  return (_rct = { K1, A1, K2, A2, AL, tSoapG, tPlay, tSea, tGerms, tSee, tWash, tSoap, tOne, tTwo, tThree, tScrub, tShine, tDinner, tGood, scrubs, hoorays, cleans, tubs, chitters });
}
const rcA2 = () => (LINES.find((L) => L.section === 'all2') || T.outro || T.all).t0;
function rcSleep(t) { return T.outro ? prog(t, T.outro.t0 + 1.6, T.end + 1.2) : prog(t, T.end + 0.2, T.end + 1.4); }
function rcAtTub(t) {   // 0 = by the stump (home), 1 = behind the wash tub
  const g = RC_T(), go = g.tScrub - 0.75, back = T.outro ? T.outro.t0 - 0.9 : T.end - 2;
  return E.inOutSine(prog(t, go, go + 0.7)) * (1 - E.inOutSine(prog(t, back, back + 0.8)));
}
function rcPos(t) {   // feet position + how high the little hop between the two places is
  const G = RC_GEO(), m = rcAtTub(t), [hx, hy] = G.home, [tx] = G.tub;
  const x = lerp(hx, tx, m), y = hy - 150 * ASC * Math.sin(Math.PI * m);
  return [x, y, m];
}
function rcScrub(t) {   // how hard the paws rub right now
  const g = RC_T(); let k = 0;
  for (const w of g.scrubs) k = Math.max(k, bump(t, w + 0.25, 0.55));
  k = Math.max(k, prog(t, g.tScrub - 0.2, g.tScrub + 0.1) * (1 - prog(t, g.tShine - 0.3, g.tShine)));
  return clamp(k) * (1 - rcSleep(t));
}
function rcGerm(ctx, x, y, r, col, t, ph, face = {}) {   // a tiny friendly germ: a wobbly round blob with stubby bumps and a silly face
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.15 * Math.sin(t * 3 + ph));
  const bumps = 7, path = () => { for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, rr = r * (1 + 0.14 * Math.max(0, Math.cos(a * bumps + ph)) + 0.04 * Math.sin(t * 5 + a * 3)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); };
  aShape(ctx, path, col, Math.max(2, r * 0.14));
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.25, r * 0.15, -0.5, 0, TAU); ctx.fill();
  cuteFace(ctx, r * 0.9, face);
  ctx.restore();
}
function rcBubble(ctx, x, y, r, a = 1, t = 0) {   // one soap bubble: clear with a rainbow rim and a shine
  if (r < 1 || a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.75, 'rgba(200,230,255,0.22)'); g.addColorStop(0.92, 'rgba(255,170,230,0.55)'); g.addColorStop(1, 'rgba(150,230,255,0.75)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.4, y + r * 0.36, r * 0.07, 0, TAU); ctx.fill();
  ctx.restore();
}
function rcFoam(ctx, x, y, w, h, t, a = 1) {   // a heap of white suds
  if (a <= 0.01 || h < 1) return;
  ctx.save(); ctx.globalAlpha *= a;
  const ps = []; for (let i = 0; i < 9; i++) { const u = i / 8; ps.push([x - w / 2 + u * w, y - h * (0.35 + 0.65 * Math.sin(Math.PI * u)) + 3 * Math.sin(t * 3 + i), Math.max(1, h * (0.42 + 0.2 * Math.sin(i * 2.1)))]); }
  ctx.fillStyle = A_INK; for (const [px, py, r] of ps) { ctx.beginPath(); ctx.arc(px, py, r + 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFFFFF'; for (const [px, py, r] of ps) { ctx.beginPath(); ctx.arc(px, py, r - 1, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(190,225,255,0.8)'; for (const [px, py, r] of ps) { ctx.beginPath(); ctx.arc(px + r * 0.3, py + r * 0.25, r * 0.28, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function rcSoap(ctx, x, y, s, t, face = { happy: 1 }, rot = 0) {   // a pink soap bar with a smiley face
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  aShape(ctx, () => ctx.roundRect(-40, -24, 80, 48, 20), '#FF9FC4', 5);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.roundRect(-30, -17, 40, 10, 5); ctx.fill();
  ctx.translate(0, 4); cuteFace(ctx, 24, face);
  ctx.restore();
}
function rcStream(ctx, t, n, flow) {   // the water pouring from the pump's spout into the basin (drawn in front of the raccoon, behind the basin front)
  const [x, y, s] = RC_GEO().pump;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // water stream from the spout down into the tub
  if (flow > 0.01) {
    ctx.save(); ctx.globalAlpha *= flow;
    const sx = -120, sy = -200, ey = -118;
    ctx.strokeStyle = 'rgba(46,51,96,0.6)'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx - 8, (sy + ey) / 2, sx - 6, ey); ctx.stroke();
    ctx.strokeStyle = mixh('#9FE0FF', '#6A8AD0', n * 0.5); ctx.lineWidth = 13; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.moveTo(sx - 2, sy + 6); ctx.quadraticCurveTo(sx - 9, (sy + ey) / 2, sx - 8, ey); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) { const p = (t * 1.8 + i / 4) % 1; ctx.fillStyle = mixh('#CFF0FF', '#8AA8E0', n * 0.5); ctx.beginPath(); ctx.arc(sx - 6 + (i - 1.5) * 16 * p, ey - 8 - 26 * Math.sin(Math.PI * p), 5 * (1 - p) + 1, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}
function rcTubBack(ctx, t, n) {   // the wash stand, back part: two back legs and the water inside the wooden basin
  const [x, y, s] = RC_GEO().tub, wood2 = mixh('#9A6236', '#453858', n * 0.6);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const d of [-1, 1]) aShape(ctx, () => ctx.roundRect(d * 70 - 9, -60, 18, 52, 6), wood2, 4);
  aShape(ctx, () => ctx.ellipse(0, -112, 112, 22, 0, 0, TAU), mixh('#8A5A3C', '#3E3A64', n * 0.6), 5);
  ctx.fillStyle = mixh('#7FD0FF', '#3E5AA8', n * 0.6); ctx.beginPath(); ctx.ellipse(0, -108, 98, 15, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function rcTubFront(ctx, t, n, foam) {   // the wash stand, front: round wooden basin (staves + two metal hoops) on two front legs, suds heaped on top
  const [x, y, s] = RC_GEO().tub, wood = mixh('#C98A52', '#5A4A6A', n * 0.6), wood2 = mixh('#B0743F', '#4C3E5E', n * 0.6), hoop = mixh('#8A93A8', '#5A5E84', n * 0.5);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const d of [-1, 1]) aShape(ctx, () => { ctx.moveTo(d * 84 - 11, -56); ctx.lineTo(d * 96 - 10, 4); ctx.lineTo(d * 96 + 10, 4); ctx.lineTo(d * 84 + 11, -56); ctx.closePath(); }, wood, 5);
  aShape(ctx, () => ctx.roundRect(-104, -64, 208, 16, 6), wood2, 4);
  if (foam > 0.01) rcFoam(ctx, 0, -114, 200, 44 * foam, t);
  const body = () => { ctx.moveTo(-116, -112); ctx.quadraticCurveTo(0, -88, 116, -112); ctx.lineTo(96, -52); ctx.quadraticCurveTo(0, -36, -96, -52); ctx.closePath(); };
  aShape(ctx, body, wood, 5);
  ctx.save(); ctx.beginPath(); body(); ctx.clip();
  ctx.strokeStyle = wood2; ctx.lineWidth = 4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 33, -106); ctx.lineTo(i * 28, -40); ctx.stroke(); }
  for (const yy of [-92, -64]) { ctx.strokeStyle = A_INK; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(-130, yy); ctx.quadraticCurveTo(0, yy + 22, 130, yy); ctx.stroke(); ctx.strokeStyle = hoop; ctx.lineWidth = 7; ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
function rcPump(ctx, t, n, flow) {   // a little green garden water pump next to the tub; water pours from its spout into the tub
  const [x, y, s] = RC_GEO().pump, col = mixh('#4FB27A', '#2E5A6E', n * 0.5), col2 = mixh('#3C9464', '#264A62', n * 0.5);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // post with a round top, spout to the left, handle to the right
  aShape(ctx, () => ctx.roundRect(-26, -250, 52, 250, 12), col, 5);
  ctx.strokeStyle = col2; ctx.lineWidth = 5; for (const yy of [-190, -60]) { ctx.beginPath(); ctx.moveTo(-20, yy); ctx.lineTo(20, yy); ctx.stroke(); }
  aShape(ctx, () => { ctx.moveTo(-20, -230); ctx.lineTo(-118, -222); ctx.quadraticCurveTo(-134, -220, -132, -204); ctx.lineTo(-106, -204); ctx.lineTo(-20, -206); ctx.closePath(); }, col, 5);
  aShape(ctx, () => ctx.ellipse(0, -254, 34, 16, 0, 0, TAU), col2, 5);
  const ha = -0.5 + 0.35 * flow * Math.sin(t * 7);
  ctx.save(); ctx.translate(18, -240); ctx.rotate(ha);
  ctx.strokeStyle = A_INK; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(96, 0); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.stroke();
  aShape(ctx, () => ctx.arc(100, 0, 12, 0, TAU), mixh('#FFD166', '#A89A7E', n * 0.5), 4);
  ctx.restore();
  // a soap dish with the smiling soap on the ground by the post
  aShape(ctx, () => ctx.ellipse(56, -8, 44, 12, 0, 0, TAU), mixh('#FFFFFF', '#B8B4D6', n * 0.5), 4);
  if (!(t > RC_T().tScrub - 0.5 && t < RC_T().tShine)) rcSoap(ctx, 56, -28, 0.62, t, n > 0.6 ? { blink: 1 } : { happy: 1 });
  ctx.restore();
}
function rcStump(ctx, t, n) {
  const u = U(t);   // a tree stump with the little dinner plate (apple slices and berries)
  const [x, y, s] = RC_GEO().stump, g = RC_T(), wood = mixh('#A8703E', '#4C3E5E', n * 0.6), top = mixh('#E8C48A', '#6A5E84', n * 0.6);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  aShape(ctx, () => { ctx.moveTo(-74, -86); ctx.lineTo(-80, -6); ctx.quadraticCurveTo(-96, 6, -100, 4); ctx.lineTo(100, 4); ctx.quadraticCurveTo(92, 4, 80, -6); ctx.lineTo(74, -86); ctx.closePath(); }, wood, 5);
  ctx.strokeStyle = 'rgba(46,51,96,0.4)'; ctx.lineWidth = 4; for (const xx of [-40, 0, 38]) { ctx.beginPath(); ctx.moveTo(xx, -70); ctx.lineTo(xx + 4, -12); ctx.stroke(); }
  aShape(ctx, () => ctx.ellipse(0, -86, 76, 20, 0, 0, TAU), top, 5);
  ctx.strokeStyle = 'rgba(160,110,60,0.6)'; ctx.lineWidth = 3; for (const r of [14, 30, 48]) { ctx.beginPath(); ctx.ellipse(0, -86, r, r * 0.26, 0, 0, TAU); ctx.stroke(); }
  // the plate appears for dinner (the raccoon can't eat before washing!) and stays, empty, after
  const kp = springU(u, U(g.tDinner) - 0.5, SPRING.bouncy);
  if (kp > 0.01) {
    ctx.save(); ctx.translate(0, -96); ctx.scale(kp, kp);
    aShape(ctx, () => ctx.ellipse(0, 0, 56, 16, 0, 0, TAU), mixh('#FFFFFF', '#C8C4E4', n * 0.5), 4);
    ctx.strokeStyle = mixh('#7FC8FF', '#6A7AC0', n * 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 42, 11, 0, 0, TAU); ctx.stroke();
    const eaten = prog(t, g.A2.t1 + 0.5, g.A2.t1 + 3);
    for (const [bx, by, c, i] of [[-22, -10, '#E8403C', 0], [22, -12, '#E8403C', 1], [-4, -16, '#6A5ACD', 2], [8, -8, '#6A5ACD', 3], [-12, -6, '#F2B84B', 4]]) {
      if (eaten > (i + 1) / 6) continue;
      if (i < 2) aShape(ctx, () => { ctx.moveTo(bx - 14, by + 4); ctx.quadraticCurveTo(bx, by - 18, bx + 14, by + 4); ctx.closePath(); }, c, 3);
      else aShape(ctx, () => ctx.arc(bx, by, 7, 0, TAU), c, 3);
    }
    ctx.restore();
  }
  ctx.restore();
}
function rcSky(ctx, t, u, pan) {   // the moon, the pump, tub back and stump, both bubbles, the labels and the fact
  if (KEY !== 'raccoon') return;
  const P = M.FORMAT.portrait, G = RC_GEO(), dy = pan * H * 0.9, n = nightK(t), g = RC_T(), a2 = rcA2();
  if (n > 0.02) {   // the moon
    const [mx, my, mr] = G.moon, yy = skyY(my, pan) + 80 * (1 - n);
    ctx.save(); ctx.globalAlpha = n; ctx.translate(mx, yy); aGlow(ctx, mr, '255,246,200', 0.4);
    aShape(ctx, () => ctx.arc(0, 0, mr, 0, TAU), '#FFF3C4', 0.01);
    ctx.fillStyle = 'rgba(230,215,160,0.6)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.18], [0.25, 0.25, 0.13], [0.2, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(cx * mr, cy * mr, cr * mr, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  if (!T.kara2) return;
  // the raccoon's guess: the soap wants to play (it bounces and jumps rope with a bubble), then a sea of bubbles
  {
    const q = springU(u, U(g.A1.t0) - 0.3, SPRING.bouncy) * (1 - prog(t, g.A1.t1 + 0.8, g.A1.t1 + 1.6));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.bubble, r = R0 * q, cs = r / 150;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.9), Math.max(0.5, r * 0.64), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      const sg = ctx.createLinearGradient(0, -110, 0, 110); sg.addColorStop(0, '#BFE8FF'); sg.addColorStop(1, '#E8F8FF'); ctx.fillStyle = sg; ctx.fillRect(-170, -120, 340, 240);
      const sea = E.inOutSine(prog(t, g.tSea - 0.4, g.tSea + 0.5));
      // part 1: the soap bar bounces like a ball and plays with a bubble friend
      if (sea < 0.99) {
        ctx.save(); ctx.globalAlpha *= 1 - sea;
        const kp = springU(u, U(g.tSoapG) - 0.3, SPRING.bouncy), hopS = Math.abs(Math.sin(t * 5.2));
        ctx.fillStyle = '#9EDB8A'; ctx.beginPath(); ctx.moveTo(-180, 120); ctx.lineTo(-180, 70); ctx.quadraticCurveTo(0, 54, 180, 68); ctx.lineTo(180, 120); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
        if (kp > 0.01) {
          rcSoap(ctx, -40, 30 - 50 * hopS * prog(t, g.tPlay - 0.5, g.tPlay), 1.25 * kp, t, { happy: 1, open: 0.6 }, 0.2 * Math.sin(t * 5.2));
          const kb = springU(u, U(g.tPlay) - 0.2, SPRING.bouncy);
          if (kb > 0.01) { const qx = 50 + 18 * Math.sin(t * 2.6), qy = -34 + 22 * Math.cos(t * 2.6); rcBubble(ctx, qx, qy, 34 * kb, 1, t); ctx.save(); ctx.translate(qx, qy); cuteFace(ctx, 22 * kb, { happy: 1 }); ctx.restore(); }
          for (let i = 0; i < 5; i++) { const p = (t * 0.6 + i / 5) % 1; rcBubble(ctx, -110 + i * 50 + 10 * Math.sin(t * 2 + i), 80 - p * 190, 8 + 4 * (i % 2), Math.sin(Math.PI * p) * kp, t); }
        }
        raccoon(ctx, 96, 100, 0.38, { t, look: -0.8, open: 0.4 * (0.5 + 0.5 * Math.sin(t * 6)) });
        ctx.restore();
      }
      // part 2: a sea of bubbles, a tiny raccoon floats in it with its paws up
      if (sea > 0.01) {
        ctx.save(); ctx.globalAlpha *= sea;
        for (let i = 0; i < 26; i++) { const x = -160 + (i * 53) % 330, yy = 40 + 30 * Math.sin(i * 1.7) + 8 * Math.sin(t * 2 + i), rr = 18 + 10 * hash01(i, 71); rcBubble(ctx, x, yy, rr, 1, t); }
        rcFoam(ctx, 0, 110, 360, 70, t);
        const fy = 44 + 8 * Math.sin(t * 2.4);
        raccoon(ctx, 0, fy + 24, 0.44, { t, look: 0, open: 0.5, roll: 0.12 * Math.sin(t * 1.8), paws: [[-86, -176], [86, -176]] });
        rcFoam(ctx, 0, 128, 360, 56, t + 1);
        for (let i = 0; i < 6; i++) { const p = (t * 0.5 + i / 6) % 1; rcBubble(ctx, -140 + i * 56, 60 - p * 180, 10 + 5 * (i % 3), Math.sin(Math.PI * p), t); }
        ctx.restore();
      }
      ctx.restore(); ctx.restore();
    }
  }
  // Kara's answer: a magnified paw with tiny germs; soap + water; one, two, three, each germ floats away in a bubble
  {
    const q = springU(u, U(g.K2.t0) - 0.5, SPRING.bouncy) * (1 - prog(t, g.A2.t0 + 0.6, g.A2.t0 + 1.4));
    if (q > 0.01) {
      const [bx, by, R0, tails] = G.kbubble, r = R0 * q, cs = r / 165;
      ctx.save(); ctx.translate(0, dy); ctx.globalAlpha = Math.min(1, q);
      roBubble(ctx, bx, by, r, q, tails);
      ctx.save(); ctx.beginPath(); ctx.ellipse(bx, by, Math.max(0.5, r * 0.92), Math.max(0.5, r * 0.66), 0, 0, TAU); ctx.clip();
      ctx.translate(bx, by); ctx.scale(cs, cs);
      ctx.fillStyle = '#FFF6E8'; ctx.fillRect(-180, -130, 360, 260);
      // the big paw (palm up): pads on a grey hand
      const pc = '#B3ADCB', pad = '#D6D1E8';
      ctx.save(); ctx.translate(-6, 46);
      for (const [fx, fy, fr] of [[-78, -70, 26], [-30, -102, 28], [26, -104, 28], [76, -76, 26]]) aShape(ctx, () => ctx.ellipse(fx, fy, fr, fr * 1.2, 0, 0, TAU), pc, 5);
      aShape(ctx, () => ctx.ellipse(0, 10, 104, 82, 0, 0, TAU), pc, 5);
      ctx.fillStyle = pad; ctx.beginPath(); ctx.ellipse(0, 18, 60, 44, 0, 0, TAU); ctx.fill();
      for (const [fx, fy, fr] of [[-78, -74, 13], [-30, -108, 14], [26, -110, 14], [76, -80, 13]]) { ctx.beginPath(); ctx.ellipse(fx, fy, fr, fr * 1.2, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
      // the germs: they pop into view when the magnifier passes ("we cannot see" them without it)
      const GERMS = [[-62, 24, '#9BE36B', g.tOne], [52, 10, '#C58BFF', g.tTwo], [-4, 80, '#FFB84A', g.tThree]];
      const seeK = springU(u, U(g.tGerms) - 0.2, SPRING.bouncy), soap = prog(t, g.tSoap - 0.2, g.tSoap + 0.6);
      GERMS.forEach(([gx, gy, gc, tg], i) => {
        const k = springU(u, U(g.tGerms) - 0.2 + i * 0.35, SPRING.bouncy); if (k <= 0.01) return;
        const off = E.inOutSine(prog(t, tg + 0.05, tg + 1.0));   // wrapped in a bubble and floats away up-right
        const x = gx + off * (120 + 30 * i) + 6 * Math.sin(t * 4 + i), y = gy - off * 190 + 4 * Math.cos(t * 5 + i);
        if (off > 0.98) return;
        ctx.save(); ctx.globalAlpha *= 1 - prog(off, 0.75, 0.98);
        rcGerm(ctx, x, y, 27 * k, gc, t, i * 1.7, off > 0.05 ? { happy: 1 } : { open: 0.5 + 0.4 * Math.sin(t * 7 + i) });
        if (off > 0.02) rcBubble(ctx, x, y, 44 * Math.min(1, off * 4), 1, t);
        ctx.restore();
      });
      // soap lather fills the paw, water drops fall
      if (soap > 0.01) {
        const fade = 1 - prog(t, g.tThree + 0.6, g.tThree + 1.6);
        ctx.save(); ctx.globalAlpha *= fade;
        rcFoam(ctx, -50, 96, 150, 34 * soap, t); rcFoam(ctx, 60, 90, 130, 28 * soap, t + 2);
        for (let i = 0; i < 6; i++) { const p = (t * 1.4 + i / 6) % 1; ctx.fillStyle = '#7FD0FF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(-120 + i * 48, -130 + p * 240, 6, 9, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
        rcSoap(ctx, 112, -62, 0.72 * soap, t, { happy: 1 }, -0.3 + 0.1 * Math.sin(t * 6));
        ctx.restore();
      }
      // the magnifying glass sweeps over the paw while the germs are "too tiny to see"
      const mg = prog(t, g.tGerms - 0.6, g.tGerms - 0.2) * (1 - prog(t, g.tWash - 0.2, g.tWash + 0.3));
      if (mg > 0.01) {
        const mx = -60 + 110 * Math.sin((t - g.tGerms) * 1.6), my = 10 + 30 * Math.cos((t - g.tGerms) * 1.6);
        ctx.save(); ctx.globalAlpha *= mg; ctx.translate(mx, my);
        ctx.strokeStyle = A_INK; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, 40); ctx.lineTo(86, 86); ctx.stroke(); ctx.strokeStyle = '#B5733E'; ctx.lineWidth = 11; ctx.stroke();
        ctx.fillStyle = 'rgba(200,240,255,0.25)'; ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.fill();
        ctx.strokeStyle = A_INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 8; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-20, -24, 14, 7, -0.6, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // big 1, 2, 3 popping in on the count
      [g.tOne, g.tTwo, g.tThree].forEach((tc, i) => {
        const k = springU(u, U(tc) - 0.05, SPRING.bouncy) * (1 - prog(t, tc + 0.9, tc + 1.3)); if (k <= 0.01) return;
        const [gx, gy] = GERMS[i]; ctx.save(); ctx.translate(gx - 40, gy - 30); ctx.scale(k, k); otext(ctx, String(i + 1), 0, 0, 78, ['#9BE36B', '#C58BFF', '#FFB84A'][i]); ctx.restore();
      });
      ctx.restore(); ctx.restore();
    }
  }
  // words that explain it, under Kara's bubble; gone before the last chorus
  if (t < a2) {
    const [lx, ly] = G.label, fs = P ? 70 : 56, AL = g.AL;
    ctx.save(); ctx.translate(0, dy);
    const s1 = 1 - prog(t, g.tSoap - 0.4, g.tSoap);
    if (t > g.tGerms - 0.3 && s1 > 0.01) { ctx.save(); ctx.globalAlpha = s1; tuLabel(ctx, u, U(g.tGerms) + 0.1, lx, ly, 'TINY GERMS!', fs, '#A8EC8A', 'too small to see'); ctx.restore(); }
    const s2 = 1 - prog(t, g.tOne - 0.4, g.tOne);
    if (t > g.tSoap - 0.3 && s2 > 0.01) { ctx.save(); ctx.globalAlpha = s2; tuLabel(ctx, u, U(g.tSoap), lx, ly, 'SOAP + WATER', fs, '#FFB3D1', 'the bubbles grab the germs'); ctx.restore(); }
    const s3 = 1 - prog(t, g.A2.t0 + 0.6, g.A2.t0 + 1.2);
    if (t > g.tOne - 0.3 && s3 > 0.01) { ctx.save(); ctx.globalAlpha = s3; tuLabel(ctx, u, U(g.tThree) + 0.2, lx, ly, 'WASHED AWAY!', fs, '#9BE7FF', 'rinse them down the drain'); ctx.restore(); }
    // the fact, after the dialogue
    const f0 = g.A2.t1 + 1.3, fOut = 1 - prog(t, Math.min(a2, AL.t0 + 16) - 1.2, Math.min(a2, AL.t0 + 16));
    if (t > f0 - 0.2 && fOut > 0.01) {
      const [fx, fy] = G.fact;
      ctx.save(); ctx.globalAlpha = fOut;
      tuLabel(ctx, u, U(f0), fx, fy - 44, 'WASH BEFORE', P ? 62 : 60, '#FFE36B');
      tuLabel(ctx, u, U(f0 + 0.8), fx, fy + 40, 'YOU EAT!', P ? 70 : 68, '#A8EC8A', 'soap and water keep germs away');
      ctx.restore();
    }
    ctx.restore();
  }
}
function rcFlow(t) {   // water runs from the pump while the raccoon washes
  const g = RC_T(); let k = prog(t, g.tScrub - 0.6, g.tScrub - 0.2) * (1 - prog(t, g.tShine - 0.2, g.tShine + 0.3));
  for (const w of g.scrubs) k = Math.max(k, bump(t, w + 0.3, 0.8));
  return clamp(k) * (1 - nightK(t) * 0.25) * (1 - rcSleep(t));
}
function rcFore(ctx, t, u, pan) {   // front of the tub + suds, bubbles from the paws, germs floating off, sparkles, bubbles rising to the stars, z's
  if (KEY !== 'raccoon') return;
  const P = M.FORMAT.portrait, dy = pan * H * 0.9, n = nightK(t), g = RC_T(), [px, py, m] = rcPos(t);
  const foam = clamp(prog(t, g.tScrub - 0.2, g.tScrub + 0.8) * 0.7 + 0.5 * rcScrub(t)) * (1 - 0.6 * rcSleep(t));
  if (dy < H) { ctx.save(); ctx.translate(0, dy); rcStream(ctx, t, n, rcFlow(t)); rcTubFront(ctx, t, n, foam * (0.4 + 0.6 * m)); ctx.restore(); }
  const hx = px, hy = py + dy - 80 * ASC;   // where the paws are
  // bubbles rising from the rubbing paws
  const sk = Math.max(rcScrub(t), 0.35 * foam * m);
  if (sk > 0.01) for (let i = 0; i < 10; i++) {
    const p = (t * (0.45 + 0.12 * hash01(i, 801)) + hash01(i, 802)) % 1, x = hx + (hash01(i, 803) - 0.5) * 160 + 30 * Math.sin(t * 2 + i) * p, y = hy - 20 - p * 360;
    rcBubble(ctx, x, y, (8 + 12 * hash01(i, 804)) * (0.6 + 0.6 * p), Math.sin(Math.PI * p) * sk, t);
  }
  // in the choruses ("bubbles in the sink and tub"), a stream of bubbles floats up and away into the (night) sky
  const AL = g.AL, chorus = Math.max(prog(t, AL.t0 - 0.5, AL.t0 + 1) * (1 - prog(t, AL.t1 + 1, AL.t1 + 3)), (() => { const L = LINES.find((x) => x.section === 'all2'); return L ? prog(t, L.t0 - 0.5, L.t0 + 1) * (1 - prog(t, T.end - 1, T.end + 2)) : 0; })());
  let tb = 0; for (const w of g.tubs) tb = Math.max(tb, bump(t, w + 0.6, 1.2));
  const rise = clamp(0.55 * chorus + 0.6 * tb);
  if (rise > 0.01) for (let i = 0; i < 18; i++) {
    const p = (t * (0.08 + 0.04 * hash01(i, 811)) + hash01(i, 812)) % 1, x0 = RC_GEO().tub[0] + (hash01(i, 813) - 0.5) * 240;
    const x = x0 - p * (300 + 500 * hash01(i, 814)) + 50 * Math.sin(t * 0.9 + i), y = RC_GEO().tub[1] + dy - 120 - p * (H * 0.95);
    if (y < 200) continue;   // keep clear of the lyrics
    const a = rise * Math.min(1, Math.sin(Math.PI * p) * 2.2) * (1 - prog(y, 260, 200));
    rcBubble(ctx, x, y, 12 + 16 * hash01(i, 815), a, t);
    if (n > 0.3 && i % 3 === 0) { ctx.save(); ctx.globalAlpha = a * n * (0.5 + 0.5 * Math.sin(t * 4 + i)); star5(ctx, x + 10, y - 12, 5, '#FFF4C7', t + i); ctx.restore(); }
  }
  // "wash the germs away, hooray": a few germs float off from the paws inside bubbles, waving
  for (const w of g.hoorays.concat(g.A2 ? [] : [])) {
    const p0 = prog(t, w - 1.4, w + 1.6); if (p0 <= 0 || p0 >= 1) continue;
    for (let j = 0; j < 3; j++) {
      const p = clamp(p0 * 1.3 - j * 0.12); if (p <= 0 || p >= 1) continue;
      const x = hx + (j - 1) * 60 + 80 * p + 20 * Math.sin(t * 3 + j), y = hy - 40 - p * 300;
      ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p);
      rcGerm(ctx, x, y, 13, ['#9BE36B', '#C58BFF', '#FFB84A'][j], t, j * 2, { happy: 1 }); rcBubble(ctx, x, y, 24, 1, t);
      ctx.restore();
    }
  }
  // sparkles on the clean paws ("shine bright", "clean little hands")
  let sh = bump(t, g.tShine + 0.5, 1.0); for (const w of g.cleans) sh = Math.max(sh, bump(t, w + 0.5, 0.9));
  if (sh > 0.02) for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5 + t * 1.5, rr = 95 + 14 * Math.sin(t * 5 + i), x = hx + Math.cos(a) * rr, y = hy - 70 + Math.sin(a) * rr * 0.6;
    ctx.save(); ctx.globalAlpha = sh * (0.7 + 0.3 * Math.sin(t * 9 + i)); star5(ctx, x, y, 16 + 6 * (i % 2), '#FFF4A8', t * 2 + i); ctx.restore();
  }
  // little hearts on "dinner"
  const kd = prog(t, g.tDinner - 0.2, g.tDinner + 2.2);
  if (kd > 0 && kd < 1) for (let i = 0; i < 4; i++) {
    const p = clamp(kd * 1.4 - i * 0.12); if (p <= 0 || p >= 1) continue;
    const [sx, sy] = RC_GEO().stump, x = sx + (i - 1.5) * 34 + 14 * Math.sin(t * 4 + i), y = sy + dy - 130 - p * 150;
    ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p); shHeart(ctx, x, y, 12 + 3 * (i % 2), ['#FF7FA8', '#FFB3D1'][i % 2]); ctx.restore();
  }
  const sl = rcSleep(t);
  if (sl > 0.5) for (let i = 0; i < 3; i++) { const p = ((t - T.end) / 2.4 + i / 3) % 1; if (p < 0) continue; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * p) * prog(sl, 0.5, 1) * (1 - prog(t, PAN0 + 1.5, PAN0 + 2.5)); otext(ctx, 'z', px + 60 + p * 70, py + dy - 200 * ASC - p * 130, 32 + p * 24, C.white); ctx.restore(); }
}
