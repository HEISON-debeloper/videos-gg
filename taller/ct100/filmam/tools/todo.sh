cd /home/claude/ct100/filmam; C=out/clips; mkdir -p $C
c(){ [ -f $C/$3 ] || { node tools/clip.mjs $1 $2 $C/p_$3 && mv $C/p_$3 $C/$3; }; }
( Q='¿Llanta original o *más ancha*?' QT=2.2 c 1.6 4.4 A1.mp4; HK=1 c 44.6 46.8 H1.mp4; HK=1 c 62.2 64.4 H2.mp4 ) &
( Q='¿Llanta ancha = *más agarre*?' QT=2.6 c 34.7 53.3 B1.mp4; c 94.65 111.2 A2.mp4 ) &
wait; echo CLIPS
