import sys, os, subprocess, soundfile as sf, sherpa_onnx
MD = [d for d in (os.path.join('/home/claude/asr/model', x) for x in os.listdir('/home/claude/asr/model')) if os.path.isdir(d)][0]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=MD+'/encoder.int8.onnx', decoder=MD+'/decoder.int8.onnx', joiner=MD+'/joiner.int8.onnx', tokens=MD+'/tokens.txt', num_threads=2, model_type='nemo_transducer', decoding_method='greedy_search')
f, t0, t1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
wav='/tmp/_t.wav'; subprocess.check_call(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar','16000',wav])
x, sr = sf.read(wav, dtype='float32'); st = rec.create_stream(); st.accept_waveform(sr, x); rec.decode_stream(st); r = st.result
print(' '.join('%s@%.2f' % (a, b) for a, b in zip(r.tokens, r.timestamps) if t0 <= b <= t1))
