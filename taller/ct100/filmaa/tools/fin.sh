set -e
cd /home/claude/ct100/filmaa/out
for i in 00 01 02 03 04 05 06; do echo "file 'scenes/s$i.mp4'"; done > l.txt
ffmpeg -v error -y -f concat -safe 0 -i l.txt -i mezcla.m4a -map 0:v -map 1:a -c copy -movflags +faststart largo0.mp4
printf "file 'clips/H1.mp4'\nfile 'clips/H2.mp4'\n" > h.txt
ffmpeg -v error -y -f concat -safe 0 -i h.txt -f lavfi -i anullsrc=r=48000:cl=stereo -c:v copy -c:a aac -shortest toma.mp4
D=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 toma.mp4); echo toma $D
bash /home/claude/videos-gg/taller/gancho/gancho3.sh /home/claude/ct100/filmaa/out/toma.mp4 0 4.5 "¿Carburador o inyección? ¿Cuál es mejor?" /home/claude/ct100/filmaa/out/largo0.mp4 /home/claude/ct100/filmaa/out/largo.mp4
printf "file 'clips/A1.mp4'\nfile 'clips/A2.mp4'\n" > a.txt
ffmpeg -v error -y -f concat -safe 0 -i a.txt -c copy av.mp4
ffmpeg -v error -y -i av.mp4 -i mezcla.m4a -filter_complex "[1:a]asplit[x][y];[x]atrim=0:8.6,asetpts=PTS-STARTPTS,afade=t=out:st=8.52:d=0.08[p];[y]atrim=90.3:109.1,asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=18.2:d=0.6[q];[p][q]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart clipA.mp4
ffmpeg -v error -y -i clips/B.v.mp4 -ss 54.5 -t 15.6667 -i mezcla.m4a -map 0:v -map 1:a -af "afade=t=in:d=0.08,afade=t=out:st=15.1:d=0.55,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:v copy -c:a aac -b:a 192k -movflags +faststart clipB.mp4
for f in largo clipA clipB; do echo $f $(ffprobe -v error -show_entries stream=width,height,duration -of csv=p=0 $f.mp4) $(ffmpeg -hide_banner -nostats -i $f.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak"); done
