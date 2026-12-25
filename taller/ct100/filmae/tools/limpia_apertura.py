import cv2, numpy as np, subprocess
src='/home/claude/ct100/filmae/apertura_ia.mp4'; c=cv2.VideoCapture(src); fps=c.get(5); W,H=int(c.get(3)),int(c.get(4)); print(fps,W,H)
m=np.zeros((H,W),np.float32)
for x0,y0,x1,y1 in [(365,455,545,525),(440,355,530,402)]: m[y0:y1,x0:x1]=1
m=cv2.GaussianBlur(m,(0,0),9)[...,None]
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-vf','setpts=1.2*PTS,minterpolate=fps=30:mi_mode=blend','-c:v','libx264','-crf','12','-pix_fmt','yuv420p','/home/claude/ct100/filmae/apertura_limpia.mp4'],stdin=subprocess.PIPE)
n=0; rng=np.random.default_rng(1)
while n<int(3.9*fps):
    ok,f=c.read()
    if not ok: break
    b=cv2.medianBlur(cv2.medianBlur(f,31),21).astype(np.float32)+rng.normal(0,1.6,(H,W,1))
    o=f*(1-m)+b*m; p.stdin.write(np.clip(o,0,255).astype(np.uint8).tobytes()); n+=1
p.stdin.close(); p.wait()
