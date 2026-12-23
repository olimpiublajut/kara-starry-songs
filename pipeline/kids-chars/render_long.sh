#!/bin/bash
# render_long.sh <key> : full 16:9 song video only (no Short, owner decision 22 Dec 2026), then the < 4.9 MB upload file + hq
S=${MR:-$(ls -d /root/.claude/plugins/*/*/*/skills/motion-reel /root/.claude/plugins/*/*/skills/motion-reel 2>/dev/null | head -1)}
K=$1; F=kids-$K; cd /home/claude
node $S/scripts/sfx.mjs $F >/dev/null 2>&1; node $S/scripts/mix.mjs $F --no-mux >/dev/null 2>&1
node $S/scripts/render.mjs --film $F --format 16x9 --video-only --fps 30 >/dev/null 2>&1
node $S/scripts/mix.mjs $F >/dev/null 2>&1
cp out/$F/final.mp4 Kara_${K}_FullSong.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$F/final.mp4)
VB=$(python3 -c "print(int((4.5e6*8/$DUR - 64000)/1000))")
ffmpeg -v error -y -i out/$F/final.mp4 -vf scale=1280:720 -c:v libx264 -b:v ${VB}k -pass 1 -passlogfile /tmp/pass_$K -preset slow -tune animation -an -f mp4 /dev/null && ffmpeg -v error -y -i out/$F/final.mp4 -vf scale=1280:720 -c:v libx264 -b:v ${VB}k -pass 2 -passlogfile /tmp/pass_$K -preset slow -tune animation -c:a aac -b:a 64k -movflags +faststart Kara_${K}_FullSong_up.mp4
ffmpeg -v error -y -i out/$F/final.mp4 -c:v libx264 -crf 22 -preset slow -tune animation -c:a aac -b:a 160k -movflags +faststart Kara_${K}_FullSong_hq.mp4
ls -la Kara_${K}_*
chk(){ python3 -c "import subprocess,sys;f=sys.argv[1];g=lambda s:float(subprocess.run(['ffprobe','-v','error','-select_streams',s,'-show_entries','stream=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout.split()[0]);d=abs(g('v:0')-g('a:0'));d>0.5 and print(f,'video and audio differ by',round(d,2),'s');sys.exit(d>0.5)" "$1"; }
chk Kara_${K}_FullSong_up.mp4 || { echo "BROKEN $K: the render stopped early; re-run without >/dev/null to see the error"; exit 1; }
echo "RENDERED $K"
