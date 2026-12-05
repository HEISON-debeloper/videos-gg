#!/bin/bash
# gancho.sh video.mp4 seg_inicio "¿Pregunta gancho?" salida.mp4
# Abre el video LARGO con 4 s del momento más llamativo del mismo video + pregunta grande en pantalla + golpe de sonido.
# (Retención medida con vidIQ: los largos pierden 76 % de la gente en el primer 10 %; nada de intros lentas.)
D=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d); S=/home/claude/videos-gg/taller/sonidos
mkdir -p /home/claude/motor3d/gancho; cp "$D/g.html" /home/claude/motor3d/gancho/g.html 2>/dev/null; node "$D/shot.mjs" "$3" $T/ov.png
python3 - "$T" <<'PY'
import sys; sys.path.insert(0,'/home/claude/videos-gg/taller/sonidos'); import sfx2, numpy as np, soundfile as sf
T=sys.argv[1]; SR=48000; b=np.zeros(SR*4)
sfx2.place(b,sfx2.load('boom'),0.0,0.9); sfx2.place(b,sfx2.load('pop'),0.25,0.5); r=sfx2.load('riser'); sfx2.place(b,r,4.0-len(r)/SR,0.5); sfx2.place(b,sfx2.fit(sfx2.load('whoosh'),0.7),3.6,0.45)
b=np.tanh(b); b=b/np.abs(b).max()*10**(-3/20); sf.write(T+'/g.wav',np.stack([b,b],1).astype(np.float32),SR)
PY
ffmpeg -v error -y -ss "$2" -t 4 -i "$1" -loop 1 -t 4 -framerate 30 -i $T/ov.png -i $T/g.wav -i "$1" -filter_complex "[0:v]crop=1152:648:720:200,scale=1920:1080:flags=lanczos,zoompan=z='1.0+0.0025*on':d=1:s=1920x1080:fps=30[z];[1:v]format=rgba,fade=in:st=0.15:d=0.25:alpha=1[o];[z][o]overlay=0:0,format=yuv420p[v];[0:a]volume=0.35[va];[va][2:a]amix=inputs=2:normalize=0[a]" -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 30 -video_track_timescale 30000 -c:a aac -b:a 192k -ar 48000 -ac 2 $T/g.mp4
ffmpeg -v error -y -i "$1" -c copy -map 0 $T/m.mp4
ffmpeg -v error -y -i $T/g.mp4 -i $T/m.mp4 -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1[a]" -map "[a]" -c:a aac -b:a 192k $T/a.m4a
ffmpeg -v error -y -i $T/g.mp4 -an -c copy $T/gv.mp4; ffmpeg -v error -y -i $T/m.mp4 -an -c copy $T/mv.mp4
printf "file '%s'\nfile '%s'\n" $T/gv.mp4 $T/mv.mp4 > $T/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -c copy $T/v.mp4
ffmpeg -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart "$4" && echo ok "$4"
