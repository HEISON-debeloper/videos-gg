cd /home/claude/ct100/filmaa; C=out/clips
c(){ [ -f $C/$3 ] || { node tools/clip.mjs $1 $2 $C/p_$3 && mv $C/p_$3 $C/$3; }; }
( Q='¿*Carburador* o inyección?' c 0 8.6 A1.mp4; HK=1 c 14.5 16.7 H1.mp4; HK=1 c 35.5 37.8 H2.mp4 ) &
( Q='¿Se ahoga al *subir a Bogotá*?' QT=1.45 c 54.5 70.1667 B.v.mp4; c 90.3 109.1 A2.mp4 ) &
wait; echo CLIPS
