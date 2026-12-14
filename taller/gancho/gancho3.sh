#!/bin/bash
# Tanda 3 — gancho cinematográfico: gancho3.sh toma_ia.mp4 seg_inicio dur "¿Pregunta gancho?" video_largo.mp4 salida.mp4
# Abre el video largo con una toma generada en ElevenLabs (moto genérica, sin marcas) + pregunta grande + golpe de sonido.
D=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d); DUR=${3:-4.5}
mkdir -p /home/claude/motor3d/gancho; cp "$D/g.html" /home/claude/motor3d/gancho/g.html 2>/dev/null; node "$D/shot.mjs" "$4" $T/ov.png
python3 - "$T" "$DUR" <<'PY'
import sys; sys.path.insert(0,'/home/claude/videos-gg/taller/sonidos'); import sfx2, numpy as np, soundfile as sf
T=sys.argv[1]; L=float(sys.argv[2]); SR=48000; b=np.zeros(int(SR*L))
sfx2.place(b,sfx2.load('boom'),0.0,0.9); sfx2.place(b,sfx2.load('pop'),0.25,0.5); r=sfx2.load('riser'); sfx2.place(b,r,L-len(r)/SR,0.5); sfx2.place(b,sfx2.fit(sfx2.load('whoosh'),0.7),L-0.4,0.45)
b=np.tanh(b); b=b/np.abs(b).max()*10**(-3/20); sf.write(T+'/g.wav',np.stack([b,b],1).astype(np.float32),SR)
PY
ffmpeg -v error -y -ss "$2" -t $DUR -i "$1" -loop 1 -t $DUR -framerate 30 -i $T/ov.png -i $T/g.wav -filter_complex "[0:v]scale=1920:1080:flags=lanczos,fps=30,eq=contrast=1.05:saturation=1.08,fade=out:st=$(python3 -c "print($DUR-0.25)"):d=0.25[z];[1:v]format=rgba,fade=in:st=0.15:d=0.25:alpha=1[o];[z][o]overlay=0:0,format=yuv420p[v];[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.3[va];[va][2:a]amix=inputs=2:normalize=0,atrim=0:$DUR[a]" -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 30 -video_track_timescale 30000 -c:a aac -b:a 192k -ar 48000 -ac 2 $T/g.mp4
ffmpeg -v error -y -i "$5" -c copy -map 0 $T/m.mp4
ffmpeg -v error -y -i $T/g.mp4 -i $T/m.mp4 -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1[a]" -map "[a]" -c:a aac -b:a 192k $T/a.m4a
ffmpeg -v error -y -i $T/g.mp4 -an -c copy $T/gv.mp4; ffmpeg -v error -y -i $T/m.mp4 -an -c copy $T/mv.mp4
printf "file '%s'\nfile '%s'\n" $T/gv.mp4 $T/mv.mp4 > $T/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -c copy $T/v.mp4
ffmpeg -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart "$6" && echo ok "$6"
