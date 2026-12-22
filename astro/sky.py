"""Sky facts for one calendar day (UTC), for the Real Sky Astrology Shorts.
Tropical signs are measured from the equinox of date; "real sky" is the IAU constellation behind the body."""
import math, datetime as dt
import ephem

SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio',
         'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
GLYPH = {'Sun': '☉', 'Moon': '☽', 'Mercury': '☿', 'Venus': '♀', 'Mars': '♂', 'Jupiter': '♃',
         'Saturn': '♄', 'Uranus': '♅', 'Neptune': '♆', 'Pluto': '♇'}
BODIES = {'Sun': ephem.Sun, 'Moon': ephem.Moon, 'Mercury': ephem.Mercury, 'Venus': ephem.Venus,
          'Mars': ephem.Mars, 'Jupiter': ephem.Jupiter, 'Saturn': ephem.Saturn, 'Uranus': ephem.Uranus,
          'Neptune': ephem.Neptune, 'Pluto': ephem.Pluto}


def lon(name, when):
    b = BODIES[name](); d = ephem.Date(when); b.compute(d, epoch=d)
    return math.degrees(ephem.Ecliptic(b, epoch=d).lon) % 360, ephem.constellation(b)[1], b


def sign_of(l):
    return SIGNS[int(l // 30) % 12], int(l % 30)


def hhmm(d):
    t = ephem.Date(d).datetime(); return f'{t.hour:02d}:{t.minute:02d}'


def crossings(name, day0, step_h=1.0):
    """Sign changes of a body within the UTC day: [(time, new_sign)]."""
    out = []
    t0 = ephem.Date(day0); n = int(24 / step_h)
    prev = int(lon(name, t0)[0] // 30)
    for i in range(1, n + 1):
        t = ephem.Date(t0 + i * step_h / 24); cur = int(lon(name, t)[0] // 30)
        if cur != prev:
            a, b = t - step_h / 24, t
            for _ in range(25):
                m = (a + b) / 2
                if int(lon(name, m)[0] // 30) == prev: a = m
                else: b = m
            out.append((ephem.Date(b), SIGNS[cur % 12])); prev = cur
    return out


def speed(name, when):
    a = lon(name, ephem.Date(when) - 0.5)[0]; b = lon(name, ephem.Date(when) + 0.5)[0]
    return ((b - a + 180) % 360) - 180


def day_facts(date):
    day0 = ephem.Date(f'{date:%Y/%m/%d} 00:00'); noon = ephem.Date(day0 + 0.5)
    F = {'date': date.isoformat(), 'planets': [], 'events': []}
    for name in BODIES:
        l, con, _ = lon(name, noon); s, deg = sign_of(l)
        sp = speed(name, noon) if name not in ('Sun', 'Moon') else 1
        p = {'name': name, 'glyph': GLYPH[name], 'sign': s, 'deg': deg, 'real': con, 'retro': sp < 0}
        if name not in ('Sun', 'Moon'):
            s0, s1 = speed(name, day0 - 0.5), speed(name, day0 + 1.5)
            if (s0 < 0) != (s1 < 0):
                p['station'] = 'retrograde' if s1 < 0 else 'direct'
                F['events'].append(f'{name} turns {p["station"]} in {s} {deg}°')
        ing = crossings(name, day0, 1.0 if name == 'Moon' else 3.0)
        if ing:
            p['enters'] = [(hhmm(t), sg) for t, sg in ing]
            if name != 'Moon':
                for t, sg in ing: F['events'].append(f'{name} enters {sg} at {hhmm(t)} UTC')
        F['planets'].append(p)
    # Moon phase
    m = ephem.Moon(); m.compute(noon); F['moon_illum'] = round(m.phase)
    nn = ephem.next_new_moon(day0); pf = ephem.previous_new_moon(noon)
    age = noon - pf
    waxing = age < 14.77
    il = m.phase
    if il < 3: ph = 'Nearly New Moon'
    elif il > 97: ph = 'Nearly Full Moon'
    elif 45 <= il <= 55: ph = 'First Quarter' if waxing else 'Last Quarter'
    elif il < 50: ph = 'Waxing Crescent' if waxing else 'Waning Crescent'
    else: ph = 'Waxing Gibbous' if waxing else 'Waning Gibbous'
    F['moon_phase'] = ph; F['moon_waxing'] = bool(waxing)
    for fn, label in [(ephem.next_new_moon, 'New Moon'), (ephem.next_full_moon, 'Full Moon'),
                      (ephem.next_first_quarter_moon, 'First Quarter Moon'), (ephem.next_last_quarter_moon, 'Last Quarter Moon')]:
        t = fn(day0)
        if t < day0 + 1:
            l, con, _ = lon('Moon', t); s, deg = sign_of(l)
            F['events'].insert(0, f'{label} in {s} {deg}° at {hhmm(t)} UTC (real sky: {con})')
            F['moon_phase'] = label.replace(' Moon', '') if 'Quarter' in label else label
    F['rising'] = rising(date)
    F['tonight'] = tonight(date)
    return F


def ascendant(lst_deg, lat, eps):
    r, e, f = map(math.radians, (lst_deg, eps, lat))
    a = math.degrees(math.atan2(math.cos(r), -(math.sin(r) * math.cos(e) + math.tan(f) * math.sin(e))))
    return a % 360


def rising(date, lat=45.0):
    """Rising-sign windows over the day in local mean time (longitude-independent), approx. for `lat`."""
    eps = 23.4365
    out = []; prev = None; start = '00:00'
    for minute in range(0, 24 * 60 + 1):
        t = ephem.Date(f'{date:%Y/%m/%d} 00:00') + minute / 1440
        obs = ephem.Observer(); obs.lon = '0'; obs.lat = str(lat); obs.date = t
        a = ascendant(math.degrees(obs.sidereal_time()), lat, eps)
        s = SIGNS[int(a // 30)]
        if prev is None: prev = s
        if s != prev or minute == 24 * 60:
            end = f'{minute // 60:02d}:{minute % 60:02d}' if minute < 1440 else '24:00'
            out.append((start, end, prev)); start = end; prev = s
    return out


def tonight(date, lat=45.0):
    """Brightest planet well up at 21:00 local mean time."""
    obs = ephem.Observer(); obs.lat = str(lat); obs.lon = '0'; obs.date = ephem.Date(f'{date:%Y/%m/%d} 21:00')
    best = None
    for name in ['Venus', 'Jupiter', 'Mars', 'Saturn', 'Mercury']:
        b = BODIES[name](); b.compute(obs)
        alt = math.degrees(b.alt)
        if alt > 12 and (best is None or b.mag < best[1]):
            az = math.degrees(b.az); dirs = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
            l, con, _ = lon(name, obs.date); s, deg = sign_of(l)
            best = (name, b.mag, dirs[int(((az + 22.5) % 360) // 45)], round(alt), s, con)
    if not best:
        return None
    n, mag, d, alt, s, con = best
    return {'name': n, 'mag': round(mag, 1), 'dir': d, 'alt': alt, 'sign': s, 'real': con}


if __name__ == '__main__':
    import json, sys
    d = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else dt.date.today()
    print(json.dumps(day_facts(d), indent=1, ensure_ascii=False))
