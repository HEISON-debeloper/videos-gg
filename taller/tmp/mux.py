import json, subprocess, os
C=json.load(open('/home/claude/canal/clips.json',encoding='utf-8'))
rng={l.split()[0]:(float(l.split()[1]),float(l.split()[2])) for l in open('/tmp/clips.txt')}
d='/home/claude/motor3d/film/out/clips'
for c in C:
    v=f"{d}/{c['id']}.v.mp4"; out=f"{d}/{c['file']}"
    if not os.path.exists(v) or os.path.exists(out): continue
    a,b=rng[c['id']]; dur=b-a
    subprocess.check_call(['ffmpeg','-v','error','-y','-i',v,'-ss',str(a),'-t',str(dur),'-i','/home/claude/motor3d/film/out/narracion.m4a','-map','0:v','-map','1:a','-c:v','copy','-af',f'afade=t=in:d=0.1,afade=t=out:st={dur-0.7:.2f}:d=0.7','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out])
    print('ok',out)
