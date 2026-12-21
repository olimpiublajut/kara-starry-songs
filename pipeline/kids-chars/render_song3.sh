#!/bin/bash
# render_song3.sh <key> <a0> <a1> <c0> <c1> <b0> <b1> : like render_song.sh, but the Short has three parts (A = Kara's answer,
# C = the animal's reply, B = last chorus to the end), for songs with a long instrumental between the two dialogue verses
S=${MR:-$(ls -d /root/.claude/plugins/*/*/*/skills/motion-reel /root/.claude/plugins/*/*/skills/motion-reel 2>/dev/null | head -1)}
K=$1; F=kids-$K; cd /home/claude
node $S/scripts/sfx.mjs $F >/dev/null 2>&1; node $S/scripts/mix.mjs $F --no-mux >/dev/null 2>&1
rm -f out/$F/range_9x16_*.mp4
node $S/scripts/render.mjs --film $F --format 9x16 --range $2:$3 --fps 30 >/dev/null 2>&1
node $S/scripts/render.mjs --film $F --format 9x16 --range $4:$5 --fps 30 >/dev/null 2>&1
node $S/scripts/render.mjs --film $F --format 9x16 --range $6:$7 --fps 30 >/dev/null 2>&1
g(){ python3 -c "import sys; print(f'{float(sys.argv[1]):g}')" "$1"; }   # render.mjs names ranges like JS numbers: 83.0 -> 83
A=out/$F/range_9x16_$(g $2)-$(g $3).mp4; C=out/$F/range_9x16_$(g $4)-$(g $5).mp4; B=out/$F/range_9x16_$(g $6)-$(g $7).mp4
LA=$(python3 -c "print($3-$2)"); LC=$(python3 -c "print($5-$4)"); LB=$(python3 -c "print($7-$6)")
ffmpeg -v error -y -i $A -i $C -i $B -ss $2 -t $LA -i $F/audio/mix.wav -ss $4 -t $LC -i $F/audio/mix.wav -ss $6 -t $LB -i $F/audio/mix.wav -filter_complex "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v];[3:a]afade=t=in:d=0.3,apad=pad_dur=0.25[a1];[4:a]apad=pad_dur=0.25[a3];[5:a]afade=t=out:st=$(python3 -c "print($LB-1.5)"):d=1.5[a2];[a1][a3]acrossfade=d=0.25[a13];[a13][a2]acrossfade=d=0.25[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 30 -preset slow -tune animation -c:a aac -b:a 96k Kara_${K}_Short_up.mp4
[ -n "$SHORT_ONLY" ] && { echo "SHORT $K"; exit 0; }
node $S/scripts/render.mjs --film $F --format 16x9 --video-only --fps 30 >/dev/null 2>&1
node $S/scripts/mix.mjs $F >/dev/null 2>&1
cp out/$F/final.mp4 Kara_${K}_FullSong.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$F/final.mp4)
VB=$(python3 -c "print(int((4.5e6*8/$DUR - 64000)/1000))")
ffmpeg -v error -y -i out/$F/final.mp4 -vf scale=1280:720 -c:v libx264 -b:v ${VB}k -pass 1 -passlogfile /tmp/pass_$K -preset slow -tune animation -an -f mp4 /dev/null && ffmpeg -v error -y -i out/$F/final.mp4 -vf scale=1280:720 -c:v libx264 -b:v ${VB}k -pass 2 -passlogfile /tmp/pass_$K -preset slow -tune animation -c:a aac -b:a 64k -movflags +faststart Kara_${K}_FullSong_up.mp4
# higher-quality uploads (no browser size limit when uploading through Zapier)
ffmpeg -v error -y -i out/$F/final.mp4 -c:v libx264 -crf 22 -preset slow -tune animation -c:a aac -b:a 160k -movflags +faststart Kara_${K}_FullSong_hq.mp4
ffmpeg -v error -y -i Kara_${K}_Short_up.mp4 -c copy -movflags +faststart Kara_${K}_Short_hq.mp4
# Make free plan uploads files up to 5 MB: two-pass 720x1280 Short aimed at ~4.5 MB
SD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 Kara_${K}_Short_up.mp4)
SV=$(python3 -c "print(int((4.5e6*8/$SD - 64000)/1000))")
ffmpeg -v error -y -i Kara_${K}_Short_up.mp4 -vf scale=720:1280 -c:v libx264 -b:v ${SV}k -pass 1 -passlogfile /tmp/ps_$K -preset slow -tune animation -an -f mp4 /dev/null && ffmpeg -v error -y -i Kara_${K}_Short_up.mp4 -vf scale=720:1280 -c:v libx264 -b:v ${SV}k -pass 2 -passlogfile /tmp/ps_$K -preset slow -tune animation -c:a aac -b:a 64k -movflags +faststart Kara_${K}_Short_up2.mp4
ls -la Kara_${K}_*
# a render that throws mid-film stops early without an error here: compare video and audio lengths
chk(){ python3 -c "import subprocess,sys;f=sys.argv[1];g=lambda s:float(subprocess.run(['ffprobe','-v','error','-select_streams',s,'-show_entries','stream=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout.split()[0]);d=abs(g('v:0')-g('a:0'));d>0.5 and print(f,'video and audio differ by',round(d,2),'s');sys.exit(d>0.5)" "$1"; }
chk Kara_${K}_FullSong_up.mp4 && chk Kara_${K}_Short_up2.mp4 || { echo "BROKEN $K: a render stopped early; re-run that range without >/dev/null to see the error"; exit 1; }
echo "RENDERED $K"
