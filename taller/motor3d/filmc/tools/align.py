"""Reconoce cada clip de narración y ubica en el tiempo las marcas del guion."""
import json, subprocess, sys, os, re, unicodedata, difflib
import numpy as np, soundfile as sf, sherpa_onnx

FILM = '/home/claude/motor3d/filmc'
MD = [d for d in (os.path.join('/home/claude/asr/model', x) for x in os.listdir('/home/claude/asr/model')) if os.path.isdir(d)][0]
scenes = json.loads(subprocess.check_output(['node', '-e', "const F=require('%s/script.js');console.log(JSON.stringify(F.scenes.map(s=>({id:s.id,text:s.text}))))" % FILM]))
only = set(sys.argv[1:])

rec = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=MD + '/encoder.int8.onnx', decoder=MD + '/decoder.int8.onnx', joiner=MD + '/joiner.int8.onnx',
    tokens=MD + '/tokens.txt', num_threads=2, model_type='nemo_transducer', decoding_method='greedy_search')

def norm_char(c):
    c = unicodedata.normalize('NFD', c.lower())
    c = ''.join(x for x in c if unicodedata.category(x) != 'Mn')
    return c if re.match(r'[a-z0-9ñ]', c) else ''

def norm_seq(text):
    """lista de (caracter normalizado, índice en el texto original)"""
    out = []
    for i, ch in enumerate(text):
        n = norm_char(ch)
        for x in n:
            out.append((x, i))
    return out

path = FILM + '/audio/timing.json'
res = json.load(open(path)) if os.path.exists(path) else {}
for sc in scenes:
    sid = sc['id']
    if only and sid not in only: continue
    mp3 = '%s/audio/raw/%s.mp3' % (FILM, sid)
    if not os.path.exists(mp3): print(sid, 'falta'); continue
    wav = '/tmp/%s_16k.wav' % sid
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '16000', wav])
    x, sr = sf.read(wav, dtype='float32')
    dur = len(x) / sr
    st = rec.create_stream(); st.accept_waveform(sr, x); rec.decode_stream(st)
    r = st.result
    toks, ts = list(r.tokens), list(r.timestamps)
    # texto reconocido con el tiempo de cada caracter
    rchars = []
    for tk, t in zip(toks, ts):
        for ch in tk:
            n = norm_char(ch)
            for c in n: rchars.append((c, t))
    # guion sin marcas, con la posición de cada marca
    plain, marks = '', {}
    for seg in re.split(r'(\{[a-z]\})', sc['text']):
        m = re.match(r'^\{([a-z])\}$', seg)
        if m: marks[m.group(1)] = len(plain)
        else: plain += seg
    sseq = norm_seq(plain)
    a = ''.join(c for c, _ in sseq); b = ''.join(c for c, _ in rchars)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    # mapa: índice en a -> tiempo
    tmap = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): tmap[blk.a + k] = rchars[blk.b + k][1]
    def time_of_plain_index(pi):
        # primer caracter normalizado del guion cuyo índice original >= pi
        j = next((k for k, (_, oi) in enumerate(sseq) if oi >= pi), None)
        if j is None: return dur
        k = j
        while k < len(sseq) and k not in tmap: k += 1
        if k < len(sseq): 
            if k == j: return tmap[k]
            # interpolar con el anterior conocido
            p = j - 1
            while p >= 0 and p not in tmap: p -= 1
            if p >= 0: return tmap[p] + (tmap[k] - tmap[p]) * (j - p) / (k - p)
            return tmap[k]
        return dur
    mt = {m: round(float(time_of_plain_index(pi)), 3) for m, pi in marks.items()}
    # inicio y fin de voz
    first = ts[0] if ts else 0.0
    res[sid] = {'dur': round(dur, 3), 'marks': mt, 'ratio': round(sm.ratio(), 3), 'asr': r.text.strip(), 'first': round(float(first), 3)}
    print('%s dur=%.2f ratio=%.3f marks=%s' % (sid, dur, sm.ratio(), mt))
    print('   ', r.text.strip())
json.dump(res, open(path, 'w'), ensure_ascii=False, indent=1)
