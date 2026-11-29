#!/bin/bash
# une las escenas (sin recodificar) y les pone la narración
set -e
cd /home/claude/motor3d/film/out
: > scenes/list.txt
for i in $(seq -w 0 18); do f="scenes/s$i.mp4"; [ -f "$f" ] || { echo "falta $f"; exit 1; }; echo "file 's$i.mp4'" >> scenes/list.txt; done
ffmpeg -v error -y -f concat -safe 0 -i scenes/list.txt -c copy video.part.mp4 && mv video.part.mp4 video.mp4
ffmpeg -v error -y -i video.mp4 -i narracion.m4a -map 0:v -map 1:a -c:v copy -c:a copy -movflags +faststart final.part.mp4 && mv final.part.mp4 "Motor-Nitro-151R-desarme-y-armado.mp4"
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels -of default=nw=1 "Motor-Nitro-151R-desarme-y-armado.mp4" | tr '\n' ' '
