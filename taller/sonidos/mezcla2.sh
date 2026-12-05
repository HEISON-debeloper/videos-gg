#!/bin/bash
# Tanda 2 — mezcla profesional: voz al frente, efectos reales, música de fondo que baja cuando hablas,
# y volumen final estándar de YouTube (-14 LUFS).
# uso: mezcla2.sh narracion.m4a sfx.wav salida.m4a [musica_tech|musica_taller] [segundo_de_inicio_de_la_musica]
L=$(cd "$(dirname "$0")" && pwd)
M=${4:-musica_tech}; MS=${5:-0}
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")
ffmpeg -v error -y -i "$1" -i "$2" -stream_loop -1 -ss "$MS" -i "$L/$M.mp3" -filter_complex "
[0:a]aformat=channel_layouts=stereo,aresample=48000,asplit=3[v][vk1][vk2];
[1:a]aformat=channel_layouts=stereo,aresample=48000,volume=-5dB[s];
[2:a]aformat=channel_layouts=stereo,aresample=48000,atrim=0:$DUR,volume=-17dB,afade=t=in:d=1.5,afade=t=out:st=$(python3 -c "print(max(0,$DUR-3))"):d=3[m];
[s][vk1]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=300[sd];
[m][vk2]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[md];
[v][sd][md]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[o]" -map "[o]" -c:a aac -b:a 192k -ar 48000 "$3"
