import sys, os, subprocess, soundfile as sf, sherpa_onnx
D = [d for d in (os.path.join('/home/claude/asr/wmodel', x) for x in os.listdir('/home/claude/asr/wmodel')) if os.path.isdir(d)][0]
enc = [f for f in os.listdir(D) if 'encoder' in f and 'int8' in f][0]; dec = [f for f in os.listdir(D) if 'decoder' in f and 'int8' in f][0]; tok = [f for f in os.listdir(D) if f.endswith('tokens.txt')][0]
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'/'+enc, decoder=D+'/'+dec, tokens=D+'/'+tok, language='es', task='transcribe', num_threads=2)
for sid in sys.argv[1:]:
    wav = '/tmp/w_%s.wav' % sid
    subprocess.check_call(['ffmpeg','-v','error','-y','-i','/home/claude/motor3d/filmc/audio/raw/%s.mp3' % sid,'-ac','1','-ar','16000',wav])
    x, sr = sf.read(wav, dtype='float32'); st = rec.create_stream(); st.accept_waveform(sr, x); rec.decode_stream(st)
    print(sid, '|', st.result.text.strip(), flush=True)
