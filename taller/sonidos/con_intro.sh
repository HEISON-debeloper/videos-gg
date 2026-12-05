#!/bin/bash
# con_intro.sh video.mp4 salida.mp4 — pone la intro de marca de 3 s (logo + sonido) al inicio de un video LARGO horizontal.
# Los capítulos de la descripción se corren +3 s (0:00 queda en la intro).
L=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d)
ffmpeg -v error -y -i "$1" -map 0:v -c copy $T/v.mp4 && ffmpeg -v error -y -i "$1" -map 0:a -c:a pcm_s16le -ar 48000 $T/a.wav
printf "file '%s'\nfile '%s'\n" "$L/intro_h.mp4" "$T/v.mp4" > $T/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -c copy $T/vv.mp4
ffmpeg -v error -y -i "$L/intro.wav" -i $T/a.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=stereo[x];[1:a]aformat=channel_layouts=stereo[y];[x][y]concat=n=2:v=0:a=1[o]" -map "[o]" -c:a aac -b:a 192k $T/aa.m4a
ffmpeg -v error -y -i $T/vv.mp4 -i $T/aa.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart "$2" && echo ok "$2"
