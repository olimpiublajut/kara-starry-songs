"""Real Sky Astrology daily Shorts: `python3 render.py born|today YYYY-MM-DD [outdir]`.
Draws 720x1280 frames with cairo, adds a synthesized ambient score, encodes an mp4 under 4.9 MB
and writes <kind>_<date>.json with the YouTube title and description."""
import sys, os, math, json, random, subprocess, datetime as dt
import numpy as np, cairocffi as cairo
from PIL import Image
import sky

W, H, FPS = 720, 1280, 30
HERE = os.path.dirname(os.path.abspath(__file__))
GOLD, CREAM, DIM, INK = (1.0, 0.82, 0.40), (0.98, 0.95, 0.88), (0.70, 0.74, 0.92), (0.06, 0.07, 0.20)
SERIF, SANS, SYM = 'Lora', 'DM Sans', 'DejaVu Sans'

TRAITS = {
    'Aries': 'brave, direct, first to begin', 'Taurus': 'steady, loyal, loves the good things',
    'Gemini': 'curious, quick, full of questions', 'Cancer': 'caring, protective, home is everything',
    'Leo': 'warm, generous, born to shine', 'Virgo': 'careful, helpful, notices everything',
    'Libra': 'charming, fair, a natural peacemaker', 'Scorpio': 'intense, loyal, feels everything deeply',
    'Sagittarius': 'adventurous, honest, always asking why', 'Capricorn': 'patient, determined, a quiet achiever',
    'Aquarius': 'original, kind, thinks differently', 'Pisces': 'dreamy, gentle, deeply intuitive'}


def ease(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)


def win(t, a, b, fade=0.5):
    """0..1 visibility of a segment [a, b] with fades."""
    return ease((t - a) / fade) * (1 - ease((t - (b - fade)) / fade))


# ---------------------------------------------------------------- static layers
def make_background(seed):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, 0.03, 0.04, 0.13); g.add_color_stop_rgb(0.55, 0.07, 0.08, 0.27); g.add_color_stop_rgb(1, 0.17, 0.12, 0.36)
    c.set_source(g); c.paint()
    r = random.Random(seed)
    # milky band
    for _ in range(900):
        x = r.uniform(-100, W + 100); y = 0.9 * x + r.gauss(200, 110)
        c.set_source_rgba(0.75, 0.75, 1.0, 0.025); c.arc(x, y, r.uniform(8, 30), 0, 2 * math.pi); c.fill()
    stars = []
    for _ in range(320):
        x, y, rad = r.uniform(0, W), r.uniform(0, H), r.choice([0.6, 0.8, 1.0, 1.2, 1.6, 2.2])
        c.set_source_rgba(1, 0.97, 0.88, r.uniform(0.35, 0.9)); c.arc(x, y, rad, 0, 2 * math.pi); c.fill()
        if rad >= 1.6: stars.append((x, y, rad, r.uniform(0, 6.28)))
    return s, stars


def load_kara():
    out = []
    for i in range(8):
        im = Image.open(os.path.join(HERE, f'kara_{i}.png')).convert('RGBA')
        arr = np.array(im); arr = arr[:, :, [2, 1, 0, 3]].copy()  # RGBA -> BGRA (cairo ARGB32 little-endian)
        a = arr[:, :, 3:4].astype(np.float32) / 255; arr[:, :, :3] = (arr[:, :, :3] * a).astype(np.uint8)
        buf = bytearray(np.ascontiguousarray(arr).tobytes())
        surf = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, im.width, im.height)
        out.append((surf, buf))
    return out


# ---------------------------------------------------------------- drawing helpers
def text(c, s, x, y, size, col=CREAM, font=SANS, weight=cairo.FONT_WEIGHT_NORMAL, align='center', alpha=1.0, maxw=None):
    c.select_font_face(font, cairo.FONT_SLANT_NORMAL, weight); c.set_font_size(size)
    ext = c.text_extents(s)
    if maxw and ext[4] > maxw:
        size *= maxw / ext[4]; c.set_font_size(size); ext = c.text_extents(s)
    xx = x - ext[4] / 2 if align == 'center' else (x - ext[4] if align == 'right' else x)
    c.move_to(xx, y); c.text_path(s)
    c.set_source_rgba(*INK, 0.55 * alpha); c.set_line_width(size * 0.09); c.stroke_preserve()
    c.set_source_rgba(*col, alpha); c.fill()
    return ext[4]


def pill(c, x, y, w, h, alpha, col=(1, 1, 1), a2=0.08):
    r = h / 2; c.new_path()
    c.arc(x + r, y + r, r, math.pi / 2, 3 * math.pi / 2); c.arc(x + w - r, y + r, r, -math.pi / 2, math.pi / 2); c.close_path()
    c.set_source_rgba(*col, a2 * alpha); c.fill()


def moon_icon(c, x, y, R, illum, waxing, alpha):
    c.save(); c.set_source_rgba(0.25, 0.27, 0.45, alpha); c.arc(x, y, R, 0, 2 * math.pi); c.fill()
    k = 1 - 2 * illum / 100  # terminator x-scale
    c.new_path(); side = 1 if waxing else -1
    c.arc(x, y, R, -math.pi / 2, math.pi / 2) if side > 0 else c.arc_negative(x, y, R, -math.pi / 2, math.pi / 2)
    c.save(); c.translate(x, y); c.scale(k if k != 0 else 0.0001, 1)
    c.arc_negative(0, 0, R, math.pi / 2, -math.pi / 2) if side > 0 else c.arc(0, 0, R, math.pi / 2, -math.pi / 2)
    c.restore(); c.close_path()
    c.set_source_rgba(0.99, 0.95, 0.80, alpha); c.fill()
    g = cairo.RadialGradient(x, y, R, x, y, R * 1.8); g.add_color_stop_rgba(0, 1, 0.95, 0.8, 0.18 * alpha * illum / 100); g.add_color_stop_rgba(1, 1, 0.95, 0.8, 0)
    c.set_source(g); c.arc(x, y, R * 1.8, 0, 2 * math.pi); c.fill(); c.restore()


class Film:
    def __init__(self, kind, facts, dur):
        self.kind, self.F, self.dur = kind, facts, dur
        self.bg, self.twinkle = make_background(hash(facts['date']) & 0xffff)
        self.kara = load_kara()

    def draw_kara(self, c, t, cx, by, scale, alpha, talking=False, look=False):
        if alpha <= 0.01: return
        blink = (t % 4.1) < 0.12
        if blink: idx = 3
        elif talking: idx = [0, 1, 2, 1][int(t * 7) % 4]
        else: idx = 4 if look else 0
        if talking and look: idx = 5 if int(t * 7) % 2 else 4
        surf, _ = self.kara[idx]
        bob = 6 * math.sin(t * 2.6)
        c.save(); c.translate(cx, by + bob); c.scale(scale, scale); c.translate(-500, -1250)
        c.set_source_surface(surf, 0, 0); c.paint_with_alpha(alpha); c.restore()

    def frame(self, t):
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
        drift = 8 * math.sin(t / 9)
        c.set_source_surface(self.bg, drift, 0)
        c.get_source().set_extend(cairo.EXTEND_REFLECT)  # no empty strip at the edge while drifting
        c.paint()
        for x, y, r, ph in self.twinkle:
            a = 0.5 + 0.5 * math.sin(t * 2.3 + ph)
            g = cairo.RadialGradient(x + drift, y, 0, x + drift, y, r * 5); g.add_color_stop_rgba(0, 1, 0.97, 0.85, 0.5 * a); g.add_color_stop_rgba(1, 1, 1, 1, 0)
            c.set_source(g); c.arc(x + drift, y, r * 5, 0, 2 * math.pi); c.fill()
        getattr(self, 'draw_' + self.kind)(c, t)
        # brand strip
        text(c, 'REAL SKY ASTROLOGY', W / 2, 70, 22, DIM, SANS, cairo.FONT_WEIGHT_BOLD, alpha=0.85)
        f = min(1, t / 0.6, (self.dur - t) / 0.8)
        if f < 1: c.set_source_rgba(0, 0, 0, 1 - max(f, 0)); c.paint()
        return s

    # ------------------------------------------------------------ "Born on <date>?"
    def draw_born(self, c, t):
        F = self.F; d = dt.date.fromisoformat(F['date']); P = {p['name']: p for p in F['planets']}
        sun, moon = P['Sun'], P['Moon']
        a = win(t, 0, 5.2)
        if a:
            k = ease((t - 0.2) / 0.8)
            text(c, 'Born on', W / 2, 330 - 20 * (1 - k), 52, DIM, SERIF, alpha=a * k)
            text(c, f'{d.day} {d:%B}?', W / 2, 440 - 20 * (1 - k), 104, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a * k, maxw=640)
            text(c, 'Your sky, checked against the real stars', W / 2, 520, 28, CREAM, SANS, alpha=a * ease((t - 1.2) / 0.8))
        a = win(t, 4.8, 13.2)
        if a:
            y0 = 270
            for i, (glyph, big, small, extra) in enumerate([
                ('☉', f'Sun in {sun["sign"]} {sun["deg"]}°', f'real sky: {sun["real"]}', TRAITS[sun['sign']]),
                ('☽', f'Moon in {moon["sign"]}', f'real sky: {moon["real"]}',
                 (f'moves into {moon["enters"][0][1]} at {moon["enters"][0][0]} UTC' if moon.get('enters') else f'{F["moon_phase"]}, {F["moon_illum"]}% lit'))]):
                k = ease((t - 5.1 - i * 1.6) / 0.7); aa = a * k; y = y0 + i * 300 + 20 * (1 - k)
                if aa <= 0: continue
                pill(c, 50, y - 70, W - 100, 250, aa, a2=0.07)
                text(c, glyph, 110, y + 12, 64, GOLD, SYM, alpha=aa)
                text(c, big, 160, y, 46, CREAM, SERIF, cairo.FONT_WEIGHT_BOLD, align='left', alpha=aa, maxw=500)
                text(c, small, 160, y + 52, 30, GOLD, SANS, align='left', alpha=aa)
                text(c, extra, 160, y + 104, 27, DIM, SANS, align='left', alpha=aa, maxw=500)
        a = win(t, 12.8, 31.5)
        if a:
            text(c, 'Rising sign by birth time', W / 2, 190, 42, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a, maxw=640)
            text(c, 'local time · approx. for 45°N · pause to find your hour', W / 2, 236, 22, DIM, SANS, alpha=a, maxw=640)
            rows = F['rising']; n = len(rows); rh = min(64, 760 / n); y0 = 300
            hl = int(((t - 14.5) / 15.5) * n) if t > 14.5 else -1
            for i, (st, en, sg) in enumerate(rows):
                k = ease((t - 13.3 - i * 0.09) / 0.5); aa = a * k; y = y0 + i * rh + 10 * (1 - k)
                if aa <= 0: continue
                on = i == hl
                pill(c, 70, y - rh * 0.62, W - 140, rh * 0.86, aa, col=GOLD if on else (1, 1, 1), a2=0.22 if on else (0.06 if i % 2 else 0.0))
                text(c, f'{st}–{en}', 110, y, rh * 0.5, CREAM, SANS, cairo.FONT_WEIGHT_BOLD, align='left', alpha=aa)
                text(c, sg, W - 110, y, rh * 0.55, GOLD if on else CREAM, SERIF, cairo.FONT_WEIGHT_BOLD, align='right', alpha=aa)
            self.draw_kara(c, t, 610, 1265, 0.17, a, look=True)
        a = win(t, 31.2, self.dur + 1)
        if a:
            text(c, 'Born on another day?', W / 2, 300, 50, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a)
            text(c, 'Check the archive: one sky for every date.', W / 2, 360, 28, CREAM, SANS, alpha=a * ease((t - 31.8) / 0.6))
            text(c, 'Follow for tomorrow’s sky', W / 2, 430, 30, DIM, SANS, alpha=a * ease((t - 32.6) / 0.6))
        ka = max(win(t, 0, 13.0), a)
        self.draw_kara(c, t, W / 2, 1272, 0.42, ka, talking=(1.0 < t < 3.5) or (31.5 < t < 34))

    # ------------------------------------------------------------ "The Sky Today"
    def draw_today(self, c, t):
        F = self.F; d = dt.date.fromisoformat(F['date']); P = {p['name']: p for p in F['planets']}
        moon = P['Moon']
        a = win(t, 0, 4.8)
        if a:
            k = ease((t - 0.2) / 0.8)
            text(c, 'The Sky Today', W / 2, 360 - 20 * (1 - k), 86, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a * k, maxw=640)
            text(c, f'{d:%A}, {d.day} {d:%B %Y}', W / 2, 430, 34, CREAM, SANS, alpha=a * ease((t - 0.9) / 0.7))
            if F['events']:
                text(c, F['events'][0].split(' at ')[0], W / 2, 500, 30, DIM, SANS, alpha=a * ease((t - 1.6) / 0.7), maxw=640)
        a = win(t, 4.5, 11.6)
        if a:
            moon_icon(c, W / 2, 330, 120, F['moon_illum'], F['moon_waxing'], a)
            text(c, F['moon_phase'], W / 2, 540, 54, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a)
            text(c, f'{F["moon_illum"]}% lit · Moon in {moon["sign"]} {moon["deg"]}°', W / 2, 596, 30, CREAM, SANS, alpha=a, maxw=640)
            text(c, f'real sky: {moon["real"]}', W / 2, 640, 28, DIM, SANS, alpha=a)
            if moon.get('enters'):
                text(c, f'enters {moon["enters"][0][1]} at {moon["enters"][0][0]} UTC', W / 2, 690, 30, GOLD, SANS, alpha=a * ease((t - 6) / 0.6))
        a = win(t, 11.2, 24.6)
        if a:
            text(c, 'Where the planets are', W / 2, 190, 44, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a)
            text(c, 'sign · real constellation behind it', W / 2, 232, 22, DIM, SANS, alpha=a)
            rows = [p for p in F['planets'] if p['name'] != 'Moon']; rh = 84
            for i, p in enumerate(rows):
                k = ease((t - 11.6 - i * 0.22) / 0.5); aa = a * k; y = 315 + i * rh + 10 * (1 - k)
                if aa <= 0: continue
                hot = p.get('station') or (p.get('enters') and p['name'] != 'Moon')
                pill(c, 40, y - 50, W - 80, 72, aa, col=GOLD if hot else (1, 1, 1), a2=0.2 if hot else 0.06)
                text(c, p['glyph'], 82, y, 38, GOLD, SYM, alpha=aa)
                text(c, p['name'], 120, y, 30, CREAM, SANS, cairo.FONT_WEIGHT_BOLD, align='left', alpha=aa)
                text(c, f'{p["sign"]} {p["deg"]}°' + ('  R' if p['retro'] else ''), 300, y, 30, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, align='left', alpha=aa)
                text(c, p['real'], W - 60, y, 24, DIM, SANS, align='right', alpha=aa, maxw=170)
        a = win(t, 24.2, 30.6)
        if a:
            ev = [e for e in F['events'] if not e.startswith(('New', 'Full', 'First', 'Last'))][:3]
            tn = F['tonight']
            y = 300
            if ev:
                text(c, 'Today', W / 2, y, 46, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a); y += 60
                for e in ev: text(c, e, W / 2, y, 28, CREAM, SANS, alpha=a, maxw=640); y += 48
                y += 40
            if tn:
                text(c, 'Look up tonight', W / 2, y, 46, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a); y += 60
                text(c, f'{tn["name"]} in the {tn["dir"]} after dark', W / 2, y, 32, CREAM, SANS, cairo.FONT_WEIGHT_BOLD, alpha=a, maxw=640); y += 48
                text(c, f'{tn["sign"]} by sign · in front of {tn["real"]} in the real sky', W / 2, y, 26, DIM, SANS, alpha=a, maxw=640)
        a = win(t, 30.2, self.dur + 1)
        if a:
            text(c, 'The real sky, every day', W / 2, 320, 48, GOLD, SERIF, cairo.FONT_WEIGHT_BOLD, alpha=a, maxw=640)
            text(c, 'Follow so you don’t miss tomorrow', W / 2, 380, 30, CREAM, SANS, alpha=a * ease((t - 30.8) / 0.6))
        ka = max(win(t, 0, 11.4), win(t, 24.2, 30.6) * 0.0, a)
        self.draw_kara(c, t, W / 2, 1272, 0.42, ka, talking=(1.0 < t < 3.5) or (30.6 < t < 33))
        if win(t, 11.2, 30.6) > 0 and t > 24.2:
            self.draw_kara(c, t, 600, 1262, 0.2, win(t, 24.2, 30.6), look=True)


# ---------------------------------------------------------------- music
def score(dur, seed, path):
    sr = 44100; n = int(dur * sr); t = np.arange(n) / sr; out = np.zeros(n)
    r = random.Random(seed)
    roots = r.choice([[57, 53, 48, 55], [50, 46, 53, 48], [52, 48, 55, 50]])
    chord_len = 4.0
    def tone(f, a, start, length, attack=1.2, rel=1.8, kind='pad'):
        i0 = int(start * sr); i1 = min(n, int((start + length + rel) * sr))
        tt = t[i0:i1] - start
        env = np.minimum(1, tt / attack) * np.where(tt > length, np.exp(-(tt - length) / (rel / 3)), 1)
        if kind == 'pad':
            w = sum(np.sin(2 * np.pi * f * dtn * tt + ph) for dtn, ph in [(1, 0), (1.003, 1.1), (0.997, 2.2)]) / 3
            w += 0.25 * np.sin(2 * np.pi * 2 * f * tt)
        else:
            env = env * np.exp(-tt * 2.2); w = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 3 * f * tt)
        out[i0:i1] += a * env * w
    mf = lambda m: 440 * 2 ** ((m - 69) / 12)
    k = 0; s = 0.0
    while s < dur:
        root = roots[k % 4]
        for iv in (0, 7, 12, 16 if k % 2 else 15):
            tone(mf(root + iv - 12), 0.07, s, chord_len, kind='pad')
        for j in range(4):
            if r.random() < 0.75:
                tone(mf(root + r.choice([12, 19, 24, 26, 28])), 0.045, s + j * 1.0 + 0.02, 0.3, attack=0.005, rel=1.5, kind='bell')
        s += chord_len; k += 1
    # cheap reverb: a few delays
    rev = out.copy()
    for dly, g in [(0.113, 0.35), (0.271, 0.25), (0.437, 0.18), (0.71, 0.12)]:
        d = int(dly * sr); rev[d:] += g * out[:-d]
    rev *= np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 2.0).clip(0)
    rev /= np.max(np.abs(rev)) + 1e-9; rev *= 0.5
    st = np.stack([rev, np.roll(rev, int(0.012 * sr))], 1)
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st * 32767).astype(np.int16).tobytes())


# ---------------------------------------------------------------- metadata
def meta(kind, F):
    d = dt.date.fromisoformat(F['date']); P = {p['name']: p for p in F['planets']}
    sun, moon = P['Sun'], P['Moon']
    rising = ' · '.join(f'{a}–{b} {s}' for a, b, s in F['rising'])
    moonline = (f'Moon in {moon["sign"]}, moving into {moon["enters"][0][1]} at {moon["enters"][0][0]} UTC.' if moon.get('enters')
                else f'Moon in {moon["sign"]} all day (real sky: {moon["real"]}).')
    if kind == 'born':
        title = (f'Born on {d.day} {d:%B}? The Moon enters {moon["enters"][0][1]}, rising sign by birth time #Shorts' if moon.get('enters')
                 else f'Born on {d.day} {d:%B}? Rising sign by birth time, Sun in {sun["sign"]} #Shorts')
        desc = (f'Born on {d.day} {d:%B} {d.year}? Sun in {sun["sign"]} {sun["deg"]}° (real sky: {sun["real"]}). {moonline}\n\n'
                f'Rising sign by birth time (local time, approx. for 45°N):\n{rising}\n\n'
                f'Born on another day? Check the channel archive.\n'
                f'Tropical signs side by side with the real IAU constellations. Positions calculated for this date.\n\n'
                f'#borntoday #astrology #{sun["sign"].lower()} #risingsign #zodiac')
    else:
        ph = F['moon_phase'] if F['moon_phase'].endswith('Moon') else F['moon_phase'] + ' Moon'
        lead = F['events'][0].split(' at ')[0] if F['events'] else f'{ph} in {moon["sign"]}'
        title = f'The Sky Today: {d.day} {d:%B %Y} | {lead} #Shorts'
        if len(title) > 100: title = f'The Sky Today: {d.day} {d:%B} | {lead} #Shorts'
        if len(title) > 100: title = f'The Sky Today: {d.day} {d:%B %Y} #Shorts'
        pl = '\n'.join(f'{p["glyph"]} {p["name"]}: {p["sign"]} {p["deg"]}°{" (retrograde)" if p["retro"] else ""} · real sky: {p["real"]}' for p in F['planets'])
        ev = '\n'.join(F['events']) or 'No sign changes or stations today.'
        tn = F['tonight']
        tl = f'\nLook up tonight: {tn["name"]} in the {tn["dir"]} after dark (in front of {tn["real"]}).' if tn else ''
        desc = (f'The sky on {d:%A}, {d.day} {d:%B %Y}, with the classic signs and the real constellations.\n\n'
                f'Moon: {F["moon_phase"]}, {F["moon_illum"]}% lit. {moonline}\n\nToday:\n{ev}{tl}\n\nPlanets (tropical sign · real constellation):\n{pl}\n\n'
                f'All positions calculated. Times in UTC.\n#astrology #skytoday #horoscope #{P["Sun"]["sign"].lower()} #moon')
    return {'title': title.replace('<', '').replace('>', ''), 'description': desc.replace('<', '').replace('>', '')}


def main():
    kind, date = sys.argv[1], dt.date.fromisoformat(sys.argv[2]); outdir = sys.argv[3] if len(sys.argv) > 3 else '.'
    os.makedirs(outdir, exist_ok=True)
    F = sky.day_facts(date); dur = 36.0 if kind == 'born' else 34.0
    film = Film(kind, F, dur)
    base = os.path.join(outdir, f'{kind}_{date}')
    score(dur, date.toordinal() + (0 if kind == 'born' else 7), base + '.wav')
    stills = [float(x) for x in os.environ.get('STILLS', '').split(',') if x]
    if stills:
        for st in stills: film.frame(st).write_to_png(f'{base}_t{st:05.1f}.png')
        return
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-i', base + '.wav', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-maxrate', '850k', '-bufsize', '1700k',
                            '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', base + '.mp4'], stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)):
        s = film.frame(i / FPS); enc.stdin.write(bytes(s.get_data()))
    enc.stdin.close(); enc.wait()
    size = os.path.getsize(base + '.mp4')
    if size > 4_900_000:
        kb = int(4_500_000 * 8 / dur / 1000) - 100
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', base + '.mp4', '-c:v', 'libx264', '-b:v', f'{kb}k', '-maxrate', f'{kb}k', '-bufsize', f'{2*kb}k',
                        '-c:a', 'copy', '-movflags', '+faststart', base + '_s.mp4'], check=True)
        os.replace(base + '_s.mp4', base + '.mp4')
    m = meta(kind, F); m['facts'] = F; m['file'] = os.path.basename(base + '.mp4'); m['bytes'] = os.path.getsize(base + '.mp4')
    json.dump(m, open(base + '.json', 'w'), indent=1, ensure_ascii=False)
    print(base + '.mp4', m['bytes'], m['title'])


if __name__ == '__main__':
    main()
