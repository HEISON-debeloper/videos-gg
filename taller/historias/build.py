import json, subprocess, os
L = json.load(open('lista.json'))
os.makedirs('out', exist_ok=True)
for s in L:
    out = f"out/historia-{s['id']}.mp4"
    if os.path.exists(out): continue
    dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',s['src']]))
    st = round(min(dur*0.35, max(0, dur-13)), 2)
    fc = ("[0:v]split=2[a][b];[a]scale=1080:1920,boxblur=28:2,eq=brightness=-0.18[bg];[b]scale=778:1382[fg];"
          "[bg][fg]overlay=151:446[v1];[1:v]format=rgba,fade=in:st=0.15:d=0.35:alpha=1[ov];[v1][ov]overlay=0:0,fade=out:st=11.5:d=0.5,format=yuv420p[v];"
          "[0:a]volume=0.75[ca];[2:a]volume=1.0[sx];[ca][sx]amix=inputs=2:duration=first:normalize=0,afade=t=in:d=0.2,afade=t=out:st=11.3:d=0.7,alimiter=limit=0.95[a2]")
    subprocess.check_call(['ffmpeg','-v','error','-y','-ss',str(st),'-t','12','-i',s['src'],'-loop','1','-t','12','-framerate','30','-i',f"ov_{s['id']}.png",'-i','sfx.wav',
        '-filter_complex',fc,'-map','[v]','-map','[a2]','-c:v','libx264','-preset','veryfast','-crf','18','-r','30','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t','12','-movflags','+faststart',out+'.part.mp4'])
    os.rename(out+'.part.mp4', out); print('ok', out)
