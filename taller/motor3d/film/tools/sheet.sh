#!/bin/bash
# hoja de contactos 2x2 a mitad de tamaño: sheet.sh salida.jpg a.jpg b.jpg c.jpg d.jpg
out=$1; shift
n=$#
if [ $n -eq 4 ]; then lay="0_0|w0_0|0_h0|w0_h0"; elif [ $n -eq 2 ]; then lay="0_0|w0_0"; else lay="0_0|w0_0|0_h0"; fi
args=(); f=""; i=0
for x in "$@"; do args+=(-i "$x"); f="$f[$i:v]scale=960:540[v$i];"; i=$((i+1)); done
s=""; for j in $(seq 0 $((n-1))); do s="$s[v$j]"; done
ffmpeg -v error -y "${args[@]}" -filter_complex "${f}${s}xstack=inputs=$n:layout=$lay" -q:v 3 "$out"
