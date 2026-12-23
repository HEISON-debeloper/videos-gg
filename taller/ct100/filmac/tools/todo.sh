cd /home/claude/ct100/filmac; C=out/clips
c(){ [ -f $C/$3 ] || { node tools/clip.mjs $1 $2 $C/p_$3 && mv $C/p_$3 $C/$3; }; }
( Q='¿Aceite *mineral* o sintético?' c 0 8.7 A1.mp4; HK=1 c 35.2 37.4 H1.mp4; HK=1 c 49.3 51.5 H2.mp4 ) &
( Q='¿Le echas *aceite de carro* a tu moto?' QT=2.4 c 41.9 57.3 B.v.mp4; c 79.0 92.6 A2.mp4 ) &
wait; echo CLIPS
