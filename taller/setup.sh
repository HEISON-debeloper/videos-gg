#!/bin/bash
# Reconstruye el taller de videos de Heison en una sesión nueva (rutas /home/claude/...).
set -e
R=$(cd "$(dirname "$0")" && pwd)
mkdir -p /home/claude
cp -rn "$R/motor3d" /home/claude/ 2>/dev/null || cp -r "$R/motor3d" /home/claude/
cp -rn "$R/ct100" /home/claude/ 2>/dev/null || cp -r "$R/ct100" /home/claude/
mkdir -p /home/claude/canal /home/claude/manual
cp -rn "$R/canal/." /home/claude/canal/
cp -n "$R/modelo.json" /home/claude/manual/ 2>/dev/null || true
cp "$R"/tmp/* /tmp/ 2>/dev/null || true

cd /home/claude/motor3d && npm install --silent
ln -sfn /home/claude/ct100/site /home/claude/motor3d/ct100
ln -sfn /home/claude/ct100/film /home/claude/motor3d/ct100film
ln -sfn /home/claude/ct100/filmd /home/claude/motor3d/ct100filmd
ln -sfn /home/claude/ct100/filmf /home/claude/motor3d/ct100filmf
ln -sfn /home/claude/ct100/filme /home/claude/motor3d/ct100filme
for d in /home/claude/motor3d/film /home/claude/motor3d/filmc /home/claude/ct100/film /home/claude/ct100/filmd /home/claude/ct100/filmf /home/claude/ct100/filme; do
  mkdir -p $d/out/scenes $d/out/clips $d/audio/raw
done

pip install -q --break-system-packages sherpa-onnx soundfile numpy 2>/dev/null || true
if [ ! -d /home/claude/asr/model ]; then
  mkdir -p /home/claude/asr/model && cd /home/claude/asr
  curl -sL -o parakeet.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2
  tar -xjf parakeet.tar.bz2 -C model && rm parakeet.tar.bz2
fi
which ffmpeg >/dev/null && ls /opt/npm-tools/node_modules/playwright >/dev/null && echo "TALLER LISTO"
