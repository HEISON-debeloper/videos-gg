cd /home/claude/ct100/filmaj; C=out/clips; mkdir -p $C
c(){ [ -f $C/$3 ] || { node tools/clip.mjs $1 $2 $C/p_$3 && mv $C/p_$3 $C/$3; }; }
( Q='¿Bujía *normal* o de iridio?' QT=2.2 c 1.95 4.35 A1.mp4; HK=1 c 22.1 24.3 H1.mp4; HK=1 c 44.4 46.6 H2.mp4 ) &
( Q='¿La de iridio *gasta menos*?' QT=2.6 c 83.05 101.0 B1.mp4; c 103.95 119.3 A2.mp4 ) &
wait; echo CLIPS
