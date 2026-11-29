import json, re, subprocess, os, soundfile as sf, sherpa_onnx
MD=[d for d in (os.path.join('/home/claude/asr/model',x) for x in os.listdir('/home/claude/asr/model')) if os.path.isdir(d)][0]
rec=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=MD+'/encoder.int8.onnx',decoder=MD+'/decoder.int8.onnx',joiner=MD+'/joiner.int8.onnx',tokens=MD+'/tokens.txt',num_threads=2,model_type='nemo_transducer',decoding_method='greedy_search')
src=open('script.js',encoding='utf-8').read()
scenes=re.findall(r"\{ id: '(s\d\d)', text: '((?:[^'\\]|\\.)*)'",src)
tl={s['id']:s for s in json.load(open('out/timeline.json'))['scenes']}
out=[]
for sid,text in scenes:
    plain=re.sub(r'\{[a-z]\}','',text).replace("\\'","'")
    sents=[s.strip() for s in re.split(r'(?<=[.!?:])\s+(?=[A-ZÁÉÍÓÚÑ¿¡0-9])',plain) if s.strip()]
    wav='/tmp/_t.wav'; subprocess.check_call(['ffmpeg','-v','error','-y','-i',f'audio/raw/{sid}.mp3','-ac','1','-ar','16000',wav])
    x,sr=sf.read(wav,dtype='float32'); st=rec.create_stream(); st.accept_waveform(sr,x); rec.decode_stream(st); r=st.result
    # palabras con tiempo de inicio y fin
    words=[]; 
    for tk,t in zip(r.tokens,r.timestamps):
        if tk.startswith(('▁',' ')) or not words: words.append([tk.strip('▁ '),t,t+0.08])
        else: words[-1][0]+=tk; words[-1][2]=t+0.08
    words=[w for w in words if w[0]]
    dur=len(x)/sr
    A=sum(len(w[0]) for w in words); cum=[];c=0
    for w in words: c+=len(w[0]); cum.append(c/A)
    tot=sum(len(s) for s in sents); acc=0; prev_end=0
    a0=tl[sid]['a0']
    for i,s in enumerate(sents):
        f0=acc/tot; acc+=len(s); f1=acc/tot
        i0=next(k for k,v in enumerate(cum) if v>f0+1e-6) if i>0 else 0
        i1=next((k for k,v in enumerate(cum) if v>=f1-1e-3),len(words)-1)
        t0=words[i0][1]; t1=words[i1][2]
        out.append({'scene':sid,'es':s,'start':round(a0+t0,2),'end':round(a0+min(t1+0.3,dur),2)})
json.dump(out,open('/tmp/sents.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
for o in out: print(o['scene'],o['start'],o['end'],o['es'])
