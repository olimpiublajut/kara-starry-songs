# Kara's Starry Songs — daily episode runbook

Goal of every daily run: take the next song from `queue/`, make one **long 16:9 video** and one **9:16 Short**
in the established Kara style, and publish both to the YouTube channel **Kara's Starry Songs**
(channel id `UCA6nn8aOKeBSs-iCZX7f61A`) through the **Zapier** connector. Work fully in the cloud; the
owner's computer is off. The owner reads Romanian; write the final report in Romanian.

## 0. Hard rules
- Kids channel: every upload `made_for_kids: true` (the channel is also set as made for kids).
- Description always contains: story summary, chapters (long only), lyrics, a sky fact, `Music: Made with ElevenMusic.`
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
[ -f package.json ] || npm init -y >/dev/null; npm i -D playwright@1.65.2 opentype.js >/dev/null 2>&1
export MR=$(ls -d /root/.claude/plugins/*/*/*/skills/motion-reel /root/.claude/plugins/*/*/skills/motion-reel 2>/dev/null | head -1)
```
Read `$MR/SKILL.md` once (motion-reel). Tools: ffmpeg, uv, node. Chromium for playwright is preinstalled under /opt/pw-browsers.

## 2. Pick the song
- Next folder in `queue/` by name (e.g. `queue/01-fox`). It holds `song.flac` and `meta.json`
  (key, animal, topic, tag, titles, mood, playlists, fact, sky_idea, lyrics by section).
- If `queue/` has no folder with a `song.flac`: stop, publish nothing, report "nu mai sunt cântece în rezervă".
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

### New character + sky (the creative part)
- Add the animal draw function to `kids-chars/animals.js` in the same style as owl/bunny/firefly/bear/frog/kitten/penguin
  (helpers aShape, aEyes, aCheeks, aMouth, aMix; `draw(ctx,x,y,s,st)` with st.t, open, blink, look, wave, hop, night, roll);
  register it in `const ANIMALS = {...}`. Size: about 250 px tall at s=1 (feet at y, head around y-180).
- Add a config to `const CFGS` in `kids-chars/cfgs.js` (copy the `kitten` or `penguin` entry as a template):
  animal, tag, color, title, pos16/pos9, s16/s9, bye, animate(), lookAt(), sky(). Optional ground/ground2/groundExtra/noFlowers.
- Use `meta.sky_idea` for the science visual. Lessons learned:
  - Only T.kara1..T.outro exist; for all2 use `LINES.find(L => L.section === 'all2')`.
  - Fade informational labels out before all2 (they otherwise overlap the end card); `PAN0` is the end-pan start.
  - Never use ctx.filter per small draw call (renders 10x slower); draw to an offscreen canvas and blur once.
  - Keep labels clear of lyrics (top) and of Kara's hat (left, ~x 250-450, y 450-560 in 16:9).
- Rebuild with mkfilm.py after every cfgs/animals change, then render key frames and LOOK at them:
```bash
node $MR/scripts/render.mjs --film kids-<key> --at 12,25,40,60,75,100,131,146
node $MR/scripts/render.mjs --film kids-<key> --format 9x16 --at 25,62,100
```
Fix overlaps/ugliness, repeat until it looks as good as the earlier episodes.

## 5. Render (~30 min)
Short = two 9:16 ranges: A = kara2..animal2 (the science dialogue, ~25-30 s), B = all2 start .. end of film (~40 s).
```bash
nohup ./kids-chars/render_song.sh <key> <A0> <A1> <B0> <B1> > /tmp/r_<key>.log 2>&1 &
```
Run ONE render at a time (duplicates corrupt files). Wait for `RENDERED <key>` in the log.
Outputs in /home/claude: `Kara_<key>_FullSong_hq.mp4` (long) and `Kara_<key>_Short_hq.mp4` (Short).
Pull 4 frames from each encoded file with ffmpeg and look at them.

Thumbnail (1280x720 jpg, < 2 MB): render a night frame in an instrumental gap (`--at` ~131), then
`node thumbs/shot.mjs '[{"f":"<still.png>","t":[["Line one","#FFFFFF"],["Line two","#FFD54F"]],"x":640,"y":120,"s":78,"out":"thumbs/thumb_<key>.jpg"}]'`
Place the text where it does not cover Kara, the animal or the sky object.

## 6. Publish (Zapier)
1. Put today's files on the `media` branch (single commit, force-pushed, so old videos don't pile up):
```bash
cd /home/claude && rm -rf media && mkdir media && cd media && git init -q && git checkout -q -b media
cp ../Kara_<key>_FullSong_hq.mp4 long.mp4 && cp ../Kara_<key>_Short_hq.mp4 short.mp4 && cp ../thumbs/thumb_<key>.jpg thumb.jpg
git add . && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "media <key>"
git push -f https://github.com/olimpiublajut/kara-starry-songs media
```
   Public URLs: `https://raw.githubusercontent.com/olimpiublajut/kara-starry-songs/media/long.mp4` (and short.mp4, thumb.jpg).
   Check with `curl -sI` that each returns 200 and the right content-length.
2. Zapier YouTube `upload_video` (tool_name `youtube_upload_video`) for the long video:
   title = meta.long_title, description (story, chapters from the section times, lyrics, fact, credit, hashtags),
   video = long.mp4 URL, privacy_status `public`, made_for_kids `true`, notify_subscribers `true`, default_language `en`.
3. `youtube_update_video_thumbnail` with the new video id and thumb.jpg URL.
4. Short: `upload_video` with title = meta.short_title (contains #shorts), short description (summary, chorus,
   "Full song on the channel: Kara's Starry Songs", credit, hashtags), video = short.mp4 URL, public, made_for_kids true.
5. `youtube_add_video_to_playlist` for each playlist in meta.playlists (both videos):
   Learn the Sky = `PLAFv7V4tOlX4`, Bedtime = `PLMYzYLcWSKF4`, All Songs = `PLdAX4DkClzfc`
   (if an id is rejected, list the choices again with inspect_zapier_actions enum_property `playlist_id`).

## 7. Bookkeeping
```bash
cd /home/claude/kara-starry-songs && git mv queue/NN-key published/NN-key
echo '{"long":"https://youtu.be/<id>","short":"https://youtube.com/shorts/<id>","date":"YYYY-MM-DD"}' > published/NN-key/links.json
git add -A && git commit -qm "Published <key>" && git -c push.negotiate=true push origin HEAD
```
Also commit the new animal + config back into `pipeline/kids-chars/` (animals.js, cfgs.js) so the next run has them.

## 8. Report (Romanian, short)
Song title, the two links, the new animal + sky idea, how many songs are left in `queue/`. If fewer than 2 remain,
say the owner should open the computer once so new songs can be made on ElevenMusic.
