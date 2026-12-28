cd /home/claude/ct100/filmah; C=out/clips; mkdir -p $C
c(){ [ -f $C/$3 ] || { node tools/clip.mjs $1 $2 $C/p_$3 && mv $C/p_$3 $C/$3; }; }
( Q='¿Freno de *tambor* o de disco?' QT=2.4 c 1.6 4.05 A1.mp4; HK=1 c 41.6 43.8 H1.mp4; HK=1 c 50.2 52.4 H2.mp4 ) &
( Q='¿Por qué el tambor *frena menos* en bajada?' QT=2.6 c 45.2 64.15 B1.mp4; c 89.1 101.95 A2.mp4 ) &
wait; echo CLIPS
