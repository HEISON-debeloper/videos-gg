#!/bin/bash
# mezcla.sh narracion.m4a sfx.wav salida.m4a  — voz al frente, efectos bajo la voz (se agachan cuando habla)
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "[1:a]volume=-6dB,aformat=channel_layouts=stereo,aresample=48000[s];[0:a]aformat=channel_layouts=stereo,aresample=48000,asplit=2[v][vk];[s][vk]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=300[sd];[v][sd]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[o]" -map "[o]" -c:a aac -b:a 192k "$3"
