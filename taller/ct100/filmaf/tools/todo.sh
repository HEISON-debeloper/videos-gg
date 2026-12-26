cd /home/claude/ct100/filmaf; C=out/clips; mkdir -p $C
c(){ [ -f $C/$3 ] || { node tools/clip.mjs $1 $2 $C/p_$3 && mv $C/p_$3 $C/$3; }; }
( Q='¿Cadena *con* o sin retenes?' QT=2.6 c 0 4.6 A1.mp4; HK=1 c 51.8 54.0 H1.mp4; HK=1 c 34.8 37.0 H2.mp4 ) &
( Q='¿Dónde se gasta *tu cadena*?' QT=2.4 c 10.6 26.95 B1.mp4; c 32.25 41.35 B2.mp4; c 86.95 99.6 A2.mp4 ) &
wait; echo CLIPS
