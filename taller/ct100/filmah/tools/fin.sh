set -e
cd /home/claude/ct100/filmah/out
for i in 00 01 02 03 04 05; do echo "file 'scenes/s$i.mp4'"; done > l.txt
ffmpeg -v error -y -f concat -safe 0 -i l.txt -i mezcla.m4a -map 0:v -map 1:a -c copy -movflags +faststart largo0.mp4
printf "file 'clips/H1.mp4'\nfile 'clips/H2.mp4'\n" > h.txt
ffmpeg -v error -y -f concat -safe 0 -i h.txt -f lavfi -i anullsrc=r=48000:cl=stereo -c:v copy -c:a aac -shortest toma.mp4
bash /home/claude/videos-gg/taller/gancho/gancho3.sh /home/claude/ct100/filmah/out/toma.mp4 0 4.4 "¿Freno de tambor o de disco? ¿Cuál es mejor?" /home/claude/ct100/filmah/out/largo0.mp4 /home/claude/ct100/filmah/out/largo.mp4
mk(){ # $1 salida, $2 clip1, $3 a0, $4 a1, $5 clip2, $6 b0, $7 b1
  printf "file 'clips/$2'\nfile 'clips/$5'\n" > c.txt
  ffmpeg -v error -y -f concat -safe 0 -i c.txt -c copy cv.mp4
  d1=$(python3 -c "print(round($4-$3,3))"); d2=$(python3 -c "print(round($7-$6,3))"); f1=$(python3 -c "print(round($4-$3-0.08,3))"); f2=$(python3 -c "print(round($7-$6-0.6,3))")
  ffmpeg -v error -y -i cv.mp4 -i mezcla.m4a -filter_complex "[1:a]asplit[x][y];[x]atrim=$3:$4,asetpts=PTS-STARTPTS,afade=t=out:st=$f1:d=0.08[p];[y]atrim=$6:$7,asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=$f2:d=0.6[q];[p][q]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart $1
}
mk clipA.mp4 A1.mp4 1.6 4.05 A2.mp4 89.1 101.95
ffmpeg -v error -y -i clips/B1.mp4 -i mezcla.m4a -filter_complex "[1:a]atrim=45.2:64.15,asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=18.35:d=0.6,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart clipB.mp4
for f in largo clipA clipB; do echo $f $(ffprobe -v error -show_entries stream=width,height,duration -of csv=p=0 $f.mp4) $(ffmpeg -hide_banner -nostats -i $f.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak"); done
