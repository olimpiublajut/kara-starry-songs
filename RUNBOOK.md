# Kara's Starry Songs — daily episode runbook

Goal of every daily run: take the next song from `queue/`, make one **long 16:9 video** (NO Short — see rule
below) in the established Kara style, and publish it to the YouTube channel **Kara's Starry Songs**
(channel id `UCA6nn8aOKeBSs-iCZX7f61A`) through the **Make** connector (make.com, account olimpiu.blajut, free plan). Do NOT use the Zapier connector for this channel: Zapier is the owner's Hera account and has no YouTube. Work fully in the cloud; the
owner's computer is off. The owner reads Romanian; write the final report in Romanian.

## 0. Hard rules
- **NO SHORTS (owner decision, 22 Dec 2026):** the Shorts got almost no views (0-4 each), so do not render or upload
  any 9:16 Short any more. Only the long 16:9 video is published. Skip every Short step below (render only the long
  video, upload only long.mp4, `"short": null` in links.json). Do not delete Shorts already on the channel.
- Kids channel: every upload `made_for_kids: true` (the channel is also set as made for kids).
- Description always contains: story summary, chapters (long only), lyrics, a fun fact about the topic, `Music: Made with ElevenMusic.`
- Themes: every episode is a gentle bedtime dialogue between Kara and an animal friend that explains a bit of the
  world (sky topics AND everyday world: rain, seasons, bees and honey, seeds, sleep, snow, the sea...). Visual arc is
  always the same: bright, lively colours at the start -> the topic shown in a simple, friendly visual -> the story
  ends under a calm starry night sky (the channel's signature).
- No subscribe-for-reward or spam, no links to other sites, never cross-post to personal social accounts.
- Use "lullaby" in a title only when `meta.mood == "lullaby"`.
- Kara (white bichon, purple wizard hat, sits on a lavender cloud) never moves her paws/legs.
- If anything fails (no song, render broken, upload error), do NOT publish half-made videos. Stop and report.
- Publish public only after you have looked at key frames of BOTH encoded files.

## 1. Setup (fresh session)
```bash
cd /home/claude
git clone --depth 1 https://github.com/olimpiublajut/kara-starry-songs   # if not already present (add_repo with push first)
cp -r kara-starry-songs/pipeline/kids-chars kara-starry-songs/pipeline/kids3 kara-starry-songs/pipeline/thumbs /home/claude/
mkdir -p /home/claude/songs5 && cp kara-starry-songs/pipeline/songs5/pipe.sh /home/claude/songs5/
# Playwright must match the preinstalled Chromium in /opt/pw-browsers (a newer version can't find it):
PWV=$(node -p "require('/opt/npm-tools/node_modules/playwright/package.json').version" 2>/dev/null || echo 1.63.0)
[ -f package.json ] || npm init -y >/dev/null; npm i -D playwright@$PWV opentype.js >/dev/null 2>&1
export MR=$(ls -d /root/.claude/plugins/*/*/*/skills/motion-reel /root/.claude/plugins/*/*/skills/motion-reel 2>/dev/null | head -1)
```
Read `$MR/SKILL.md` once (motion-reel). Tools: ffmpeg, uv, node. Chromium for playwright is preinstalled under /opt/pw-browsers.

## 2. Pick the song
- **One episode per day.** First check `published/*/links.json`: if one has `"date"` equal to today's date
  (Europe/Bucharest), today's episode was already published (e.g. made earlier by hand). Then do nothing, and report in
  one line that today's episode is already up (with its links).
- Next folder in `queue/` by name (e.g. `queue/01-fox`). It holds `song.flac` and `meta.json`
  (key, animal, topic, tag, titles, mood, playlists, fact, sky_idea, lyrics by section).
- If `queue/` has no folder with a `song.flac`: publish nothing that day (no Shorts fallback any more) and report in one
  line "nu mai sunt cântece noi în rezervă – deschide laptopul ca să descarc cântece noi de pe ElevenMusic".
- `ffmpeg -i queue/NN-key/song.flac -ar 44100 songs5/<key>.wav`

## 3. Timing: stems, beat grid, words
```bash
bash songs5/pipe.sh <key>         # ~7 min; prints the beat grid (bpm, offset) and writes songs5/<key>.words.txt
```
From `songs5/<key>.words.txt` find the time windows of each section (kara1, animal1, kara2, animal2, all, all2, outro).
Check the vocal stem RMS per second (songs5/<key>_stems/vocals.wav) to find where the last vocal ends; ignore
whisper text in silent stretches (hallucinations). If the transcript clearly misses or garbles a whole verse,
the song is unusable: move its folder to `published/rejected-<key>` with a note, take the next song.

## 4. Film
```bash
python3 kids-chars/mkfilm.py <key> <bpm> <offset> <duration>     # duration: song length (~140-160 s)
```
Write `kids-<key>/docs/lyrics.txt` (format: `@ t0 t1 section` line, then the lines; see `pipeline/examples/lyrics_penguin.txt`), sections named exactly kara1, animal1, kara2, animal2, all, all2, outro.
Singers sometimes repeat or reorder lines: write lyrics.txt from what is actually sung (the transcript),
using meta.lyrics only as the correct spelling. Then `uv run $MR/scripts/align.py kids-<key>` and print lyrics.json lines to verify every line landed.
If uv fails building llvmlite/numba 0.53 (python 3.12), run the patched copy instead: `cp -r kara-starry-songs/pipeline/aligntool /home/claude/ && uv run aligntool/align.py kids-<key>` (same script, numba>=0.60 added).

### New character + sky (the creative part)
- Add the animal draw function to `kids-chars/animals.js` in the same style as owl/bunny/firefly/bear/frog/kitten/penguin
  (helpers aShape, aEyes, aCheeks, aMouth, aMix; `draw(ctx,x,y,s,st)` with st.t, open, blink, look, wave, hop, night, roll);
  register it in `const ANIMALS = {...}`. Size: about 250 px tall at s=1 (feet at y, head around y-180).
- Add a config to `const CFGS` in `kids-chars/cfgs.js` (copy the `kitten` or `penguin` entry as a template):
  animal, tag, color, title, pos16/pos9, s16/s9, bye, animate(), lookAt(), sky(). Optional ground/ground2/groundExtra/noFlowers.
- Use `meta.sky_idea` (or `meta.scene_idea`) for the topic visual. For non-sky topics the visual can live in the
  daytime scene (rain cloud, bee and flower, seed growing...) and fade before night; the ending is always the starry sky.
  If the topic needs a different setting (pond, snow, garden), use ground/ground2/groundExtra/noFlowers. Lessons learned:
  - Only T.kara1..T.outro exist; for all2 use `LINES.find(L => L.section === 'all2')`.
  - Fade informational labels out before all2 (they otherwise overlap the end card); `PAN0` is the end-pan start.
  - Never use ctx.filter per small draw call (renders 10x slower); draw to an offscreen canvas and blur once.
  - Keep labels clear of lyrics (top) and of Kara's hat (left, ~x 250-450, y 450-560 in 16:9).
  - Never pass a negative radius to arc/ellipse (e.g. `r - 3` while a spring grows from 0): Chromium throws
    IndexSizeError on that sub-frame and render.mjs stops early with no error in the log (the scripts now check
    that video and audio lengths match and print BROKEN). `--at` stills can miss it because of motion-blur sub-samples.
- Rebuild with mkfilm.py after every cfgs/animals change, then render key frames and LOOK at them:
```bash
node $MR/scripts/render.mjs --film kids-<key> --at 12,25,40,60,75,100,131,146
node $MR/scripts/render.mjs --film kids-<key> --format 9x16 --at 25,62,100
```
Fix overlaps/ugliness, repeat until it looks as good as the earlier episodes.

## 5. Render (~30 min)
Only `Kara_<key>_FullSong_up.mp4` (and `_hq`) is needed now: if render_song.sh also makes a Short, ignore that file
(do not upload it). The Short ranges below are kept only for reference.
Short = two 9:16 ranges: A = kara2..animal2 (the science dialogue, ~25-30 s), B = all2 start .. end of film (~40 s).
```bash
nohup ./kids-chars/render_song.sh <key> <A0> <A1> <B0> <B1> > /tmp/r_<key>.log 2>&1 &
```
Run ONE render at a time (duplicates corrupt files). Wait for `RENDERED <key>` in the log.
If the two dialogue verses are far apart (long instrumental between them), use `kids-chars/render_song3.sh <key> <A0> <A1> <C0> <C1> <B0> <B1>`
instead: Short = Kara's answer (A) + the animal's reply (C) + all2..end (B), about the usual length.
Outputs in /home/claude: `Kara_<key>_FullSong_up.mp4` (long, 1280x720) and `Kara_<key>_Short_up2.mp4` (Short, 720x1280).
These are the upload files: Make's free plan only handles files up to 5 MB, so each must be < 4.9 MB (`ls -l`).
If one is bigger, re-encode it two-pass at a lower bitrate. (`_hq` files are kept for the weekly branch only.)
Pull 4 frames from each encoded file with ffmpeg and look at them.

Thumbnail (1280x720 jpg, < 2 MB): render a night frame in an instrumental gap (`--at` ~131), then
`node thumbs/shot.mjs '[{"f":"<still.png>","t":[["Line one","#FFFFFF"],["Line two","#FFD54F"]],"x":640,"y":120,"s":78,"out":"thumbs/thumb_<key>.jpg"}]'`
Place the text where it does not cover Kara, the animal or the sky object.

## 6. Publish (Make)
1. Put today's files on the `media` branch (single commit, force-pushed, so old videos don't pile up):
```bash
cd /home/claude && rm -rf media && mkdir media && cd media && git init -q && git checkout -q -b media
cp ../Kara_<key>_FullSong_up.mp4 long.mp4 && cp ../Kara_<key>_Short_up2.mp4 short.mp4 && cp ../thumbs/thumb_<key>.jpg thumb.jpg
git add . && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "media <key>"
git push -f https://github.com/olimpiublajut/kara-starry-songs media
```
   Public URLs: `https://raw.githubusercontent.com/olimpiublajut/kara-starry-songs/media/long.mp4` (and short.mp4, thumb.jpg).
   Check with `curl -sI` that each returns 200 and the right content-length (each video < 5,000,000 bytes).
2. Long video: Make tool `scenarios_run` on scenario **9120035** ("Kara - upload YouTube video", team 3962892,
   already active) with `responsive: true` and data:
   `{"video_url": <long.mp4 URL>, "title": meta.long_title, "description": <story, chapters from the section times,
   lyrics, fun fact, "Music: Made with ElevenMusic.", hashtags>, "thumb_url": <thumb.jpg URL>, "privacy": "public",
   "playlist1": "PLdAX4DkClzfc", "playlist2": <second playlist id or omit>}`.
   playlist1 is always All Songs (PLdAX4DkClzfc). playlist2 = Bedtime (PLMYzYLcWSKF4) if mood is lullaby, else
   Learn the Sky (PLAFv7V4tOlX4) if the topic is about the sky, else omit. Since 22 Dec 2026 the scenario adds the
   video to playlist1 itself (module 6). Make free plan = max 2 ACTIVE scenarios: 9120035 (Kara upload) and
   9358336 (Real Sky Astrology upload). Scenario 9120065 (Kara playlist) is OFF.
   The scenario downloads the file, uploads it (category Music, made for kids = yes, notify subscribers) and sets
   the thumbnail. Titles/descriptions must not contain `<` or `>`; title max 100 characters.
3. (DISABLED since 22 Dec 2026 — no Shorts.) Short: same scenario, data `{"video_url": <short.mp4 URL>, "title": meta.short_title (contains #shorts),
   "description": <summary, chorus, "Full song on the channel: Kara's Starry Songs", credit, hashtags>, "privacy": "public"}`
   (no thumb_url).
4. Get the video ids: Make tool `rpc_execute` app `youtube` version 4, rpcName `searchVideos`,
   data `{"__IMTCONN__": 13871701, "channelId": "me", "q": "<the exact title>"}` -> `value` is the video id.
   If a run fails, call `executions_get-detail` with its executionId, fix and retry ONCE; check with searchVideos
   first that the video was not uploaded already (no duplicates).
5. Playlists: playlist1 is added by the upload scenario. If playlist2 is needed, it is added by the weekly run
   (scenario 9120065 is off; see section 9). In links.json set "playlists_done": false only when a playlist2 is still
   missing or the add of playlist1 failed (check: the run's output / execution of module 6).
6. Keep the long video for the weekly compilation: add it to the `week` branch (it accumulates the week's videos):
```bash
cd /home/claude && rm -rf week && (git clone -q --depth 1 -b week https://github.com/olimpiublajut/kara-starry-songs week || (mkdir week && cd week && git init -q && git checkout -q -b week))
cd week && cp ../Kara_<key>_FullSong_hq.mp4 NN-<key>.mp4 && cp ../kara-starry-songs/queue/NN-<key>/meta.json NN-<key>.json
git add . && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "week: add <key>"
git push https://github.com/olimpiublajut/kara-starry-songs week
```

## 7. Bookkeeping
```bash
cd /home/claude/kara-starry-songs && git mv queue/NN-key published/NN-key
echo '{"long":"<long video id>","short":"<short video id>","date":"YYYY-MM-DD","playlists_done":false}' > published/NN-key/links.json
git add -A && git commit -qm "Published <key>" && git -c push.negotiate=true push origin HEAD
```
Also commit the new animal + config back into `pipeline/kids-chars/` (animals.js, cfgs.js) so the next run has them.

## 8. Report (Romanian, short)
Song title, the YouTube link, the new animal + topic idea, how many songs are left in `queue/`. If fewer than 3 remain,
say the owner should leave the computer on one evening so the song top-up task can make new songs on ElevenMusic.

## 9. Weekly run (Sunday): compilation + playlists
1. Setup as in section 1. Clone the `week` branch (`git clone -q --depth 1 -b week ... week`). If it has fewer than
   3 videos, skip the compilation (report it) but still do the playlists.
2. Compilation (long 16:9 video, made from the week's episodes, no re-render):
   - Make a 4 s title card (1920x1080, 30 fps, same look as the end card: starry night, "Kara's Starry Songs" +
     "Bedtime Songs of the Week") with the motion-reel tools or a still + gentle zoom in ffmpeg, silent audio.
   - Re-encode every episode to the same size/fps/codec, then join title card + episodes with the concat demuxer;
     audio crossfades are not needed (each episode starts and ends quietly). Encode crf 22, aac 160k, +faststart.
   - Chapters: one per episode (start times from the clip durations).
   - Thumbnail: a 2x2 or 3-up mosaic of the week's thumbnails/frames with the text "Bedtime Songs" + "Kara & Friends".
   - Make's free plan limits files to 5 MB, too small for a good compilation. So: SKIP the compilation upload for now
     (note it in the report) unless the owner has upgraded Make. If upgraded, put compilation.mp4 + thumb.jpg on the
     `media` branch and upload with Make scenario 9120035 as in section 6:
     title like "Bedtime Songs with Kara & Friends 🌙 <N> Lullabies for Kids (<minutes> min) | Kara's Starry Songs",
     description = intro line, chapters, list of the songs with their facts, credit `Music: Made with ElevenMusic.`,
     public, made_for_kids true. Then set the thumbnail.
   - Delete the `week` branch afterwards (`git push https://github.com/olimpiublajut/kara-starry-songs --delete week`).
3. Playlists (since 22 Dec 2026): All Songs is added at upload time by scenario 9120035. Scenario 9120065 is OFF
   (Make free plan allows only 2 active scenarios) — do NOT switch scenarios on or off. For every
   `published/*/links.json` with `"playlists_done": false`, list in the report which second playlist (Bedtime
   `PLMYzYLcWSKF4` / Learn the Sky `PLAFv7V4tOlX4`) the video still needs, so the owner can approve adding it.
4. Report in Romanian: compilation link, how many videos were added to playlists, songs left in queue.
