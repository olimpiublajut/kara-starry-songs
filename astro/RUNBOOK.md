# Real Sky Astrology — daily Shorts runbook

Two Shorts a day on the YouTube channel **Real Sky Astrology** (@RealSkyAstrology), made fully in the cloud:
- morning: `born`  — "Born on <date>?" (Sun, Moon, rising sign by birth time), ~36 s
- evening: `today` — "The Sky Today" (Moon phase, planets by sign and real constellation, events, what to see tonight), ~34 s

Owner: Olimpiu (reads Romanian). Uploads go through the **Make** connector, scenario **9358336**
("Real Sky - upload YouTube Short", team 3962892, YouTube connection 14399243 = Real Sky Astrology channel, verified 29 Dec 2026; the older
connections 14224122 and 14395879 point to the KIDS channel — never put them back).
Never use scenario 9120035 (that is the KIDS channel Kara's Starry Songs) and never the Zapier connector for this.
Never switch Make scenarios on or off (free plan: only 2 active, both are in use).

## 0. Rules
- Not made for kids (the scenario sets this). Public. Title max 100 chars, no `<` or `>`.
- One video of each kind per date: check `astro/published.json` first; if the kind+date is there, do nothing and
  report it in one line.
- Look at stills before uploading. If anything is broken or a tool fails, upload nothing and report what failed.

## 1. Setup
```bash
pip install --break-system-packages -q ephem cairocffi numpy pillow
fc-list : family | grep -E "^(Lora|DM Sans|DejaVu Sans)" || echo "fonts missing"   # Lora, DM Sans, DejaVu Sans are used
```
If Lora or DM Sans is missing, cairo falls back to another font: still OK, but mention it in the report.

## 2. Render (date = today in Europe/Bucharest, YYYY-MM-DD)
```bash
cd /home/claude/kara-starry-songs/astro
STILLS=2.5,8,18,27,33 python3 render.py <kind> <date> out     # stills only; LOOK at them (Read the PNGs)
python3 render.py <kind> <date> out                            # out/<kind>_<date>.mp4 + .json (title, description, facts)
```
Check: file < 4,900,000 bytes, duration 34-36 s, text does not overlap Kara, the date is right.

## 3. Host the file
```bash
cd /home/claude && rm -rf amedia && mkdir amedia && cd amedia && git init -q && git checkout -q -b astro-media
cp ../kara-starry-songs/astro/out/<kind>_<date>.mp4 short.mp4
git add . && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "astro media <kind> <date>"
git push -f https://github.com/olimpiublajut/kara-starry-songs astro-media
curl -sI https://raw.githubusercontent.com/olimpiublajut/kara-starry-songs/astro-media/short.mp4 | head -5   # 200 + right length
```

## 4. Upload (Make)
`scenario_run` on scenario **9358336** with inputs
`{"video_url": "https://raw.githubusercontent.com/olimpiublajut/kara-starry-songs/astro-media/short.mp4",
  "title": <json title>, "description": <json description>, "privacy": "public"}`.
The scenario first checks that the connected channel is Real Sky Astrology; if not, it uploads nothing and returns
no video_id — then STOP and report "conexiunea Make nu mai e pe canalul Real Sky Astrology".
Success = outputs `video_id` and `channel_title` containing "Real Sky". If the run fails, look at the execution
(`scenario_execution_inspect`), fix and retry ONCE, but first make sure the video is not already on the channel
(no duplicates).

## 5. Bookkeeping
Append `{"kind": ..., "date": ..., "video_id": ..., "title": ...}` to `astro/published.json`, commit and push main
(do not commit the out/ folder).

## 6. Report (Romanian, 2-3 lines)
Title, link https://youtube.com/shorts/<video_id>, and anything odd.
