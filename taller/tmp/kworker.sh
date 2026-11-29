cd /home/claude/motor3d/filmc
while read id a b; do
  [ -f out/clips/$id.v.mp4 ] && continue
  mkdir out/clips/$id.lock 2>/dev/null || continue
  node tools/clip.mjs $a $b out/clips/$id.part.mp4 >> /tmp/kcw.log 2>&1 && mv out/clips/$id.part.mp4 out/clips/$id.v.mp4
done < /tmp/kclips.txt
