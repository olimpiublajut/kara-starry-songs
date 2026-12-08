#!/usr/bin/env python3
"""mkfilm.py <key> <bpm> <offset> <duration> : scaffold kids-<key>, write beats.json, music, stems, film.js.
The lyric sheet (kids-<key>/docs/lyrics.txt) is written separately; then run align.py."""
import json, os, subprocess, sys
key, bpm, off, dur = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
import glob
S = os.environ.get('MR') or (glob.glob('/root/.claude/plugins/**/skills/motion-reel', recursive=True) + glob.glob('/root/.claude/skills/**/motion-reel', recursive=True))[0]
film = f'kids-{key}'
os.chdir('/home/claude')
if not os.path.exists(film):
    subprocess.run(['node', f'{S}/scripts/scaffold.mjs', film, '--title', f"Kara's Starry Songs - {key}", '--duration', str(int(dur)), '--formats', '16x9,9x16'], check=True, capture_output=True)
os.makedirs(f'{film}/audio/stems', exist_ok=True); os.makedirs(f'{film}/docs', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'songs5/{key}.wav', '-t', str(dur), '-ar', '44100', '-af', f'apad,afade=t=out:st={dur-2}:d=2', f'{film}/audio/music.wav'], check=True)
subprocess.run(['cp', f'songs5/{key}_stems/vocals.wav', f'{film}/audio/stems/vocals.wav'], check=True)
p = 60 / bpm
beats = [round(off + i * p, 5) for i in range(0, int((dur - off) / p) + 1) if off + i * p >= 0]
json.dump({'bpm': bpm, 'period': p, 'offset': off, 'beats': beats, 'downbeats': beats[::4], 'sections': [], 'duration': dur, 'bar_energy': []}, open(f'{film}/beats.json', 'w'))
f = json.load(open(f'{film}/film.json')); f['duration'] = dur; f['formats'] = ['16x9', '9x16']; json.dump(f, open(f'{film}/film.json', 'w'), indent=1)
for x in ['performance.js']: subprocess.run(['cp', f'kids3/lib/{x}', f'{film}/lib/'], check=True)
subprocess.run('cp kids3/fonts/* ' + f'{film}/fonts/', shell=True, check=True)
head = open('kids3/film.js').read().split('// ================================================================ shared pieces')[0]
K = 'kids-chars/'
body = head + f"const KEY = '{key}';\n" + open(K + 'animals.js').read() + open(K + 'common.js').read() + open(K + 'cfgs.js').read() + open(K + 'dialog_main.js').read()
open(f'{film}/film.js', 'w').write(body)
print('ok', film)
