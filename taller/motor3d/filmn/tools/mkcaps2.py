"""Subtítulos palabra por palabra (karaoke) con los tiempos exactos de ElevenLabs."""
import json, re
F = '/home/claude/motor3d/filmn'
W = json.load(open(F + '/audio/words.json')); TL = json.load(open(F + '/out/timeline.json'))
out = []
for s in TL['scenes']:
    if s['id'] not in W: continue
    ws = W[s['id']]; a0 = s['a0']; chunk = []
    def flush():
        global chunk
        if not chunk: return
        out.append([round(a0 + chunk[0][1], 2), round(a0 + chunk[-1][2] + 0.25, 2), ' '.join(w[0] for w in chunk), [round(a0 + w[1], 2) for w in chunk]])
        chunk = []
    P = lambda w: re.search(r'[.,:;?]$', w[0])
    for i, w in enumerate(ws):
        chunk.append(w)
        nx = ws[i + 1] if i + 1 < len(ws) else None
        if P(w) and len(chunk) >= 2: flush()
        elif len(chunk) >= 4 and not (len(chunk) == 4 and nx and P(nx)): flush()
    flush()
for i in range(len(out) - 1):
    if out[i][1] > out[i + 1][0]: out[i][1] = out[i + 1][0]
open(F + '/caps.js', 'w').write('window.FILM_CAPS=' + json.dumps(out, ensure_ascii=False) + ';\n')
for o in out: print(o[0], o[1], o[2])
