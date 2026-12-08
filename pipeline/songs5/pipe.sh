#!/bin/bash
# usage: pipe.sh <key> ; makes parts, grid, stems, full vocal stem, turbo word timings
S=/root/.claude/plugins/synced/9e63fd01-7bc0-4712-aae4-2ce99a251c40_9e698152-8fe6-426b-bc14-b220f557a4d6/d92346f7-5140-4ddb-b284-a3b42995e5b0/skills/motion-reel
K=$1; SRC=songs5/$K.wav
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $SRC | cut -d. -f1)
i=0; cuts=""
for st in 0 40 80 120; do i=$((i+1)); en=$((st+45)); [ $en -gt $DUR ] && en=$DUR; [ $st -ge $DUR ] && break
  d=p5-$K-$i; rm -rf $d; mkdir -p $d/audio $d/docs
  ffmpeg -v error -y -ss $st -to $en -i $SRC -ar 44100 $d/audio/part.wav; cp $d/audio/part.wav $d/audio/music.wav
  echo "{\"title\":\"p\",\"duration\":$((en-st)),\"formats\":[\"16x9\"]}" > $d/film.json
  if [ $i = 1 ] || [ $i = 3 ]; then echo "$K p$i $st $(uv run $S/scripts/beats.py $d --track $d/audio/part.wav --full 2>&1 | grep -E '^grid')"; fi
  uv run $S/scripts/lyrics.py $d > /dev/null 2>&1
  ls $d/audio/stems/vocals.wav >/dev/null 2>&1 || echo "$K p$i NO STEM"
done
python3 - <<PY
import subprocess, os
K="$K"; parts=sorted([d for d in os.listdir('.') if d.startswith(f'p5-{K}-')], key=lambda s:int(s.split('-')[-1]))
ins=[];fl=[]
for j,d in enumerate(parts):
    a = 0 if j==0 else 2.5
    b = 42.5 if j < len(parts)-1 else 999
    ins += ['-i', f'{d}/audio/stems/vocals.wav']; fl.append(f'[{j}]atrim={a}:{b},asetpts=N/SR/TB[a{j}]')
os.makedirs(f'songs5/{K}_stems', exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(fl)+';'+''.join(f'[a{j}]' for j in range(len(parts)))+f'concat=n={len(parts)}:v=0:a=1',f'songs5/{K}_stems/vocals.wav'],check=True)
PY
uv run --quiet --with faster-whisper python - <<PY > songs5/$K.words.txt 2>/dev/null
import numpy as np, subprocess
from faster_whisper import WhisperModel
m = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
a = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","songs5/$K"+"_stems/vocals.wav","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout, np.float32)
segs,_ = m.transcribe(a, language="en", word_timestamps=True, vad_filter=False)
for s in segs: print(f"{s.start:6.1f} {s.end:6.1f} |{s.text.strip()}")
PY
echo "$K done"
