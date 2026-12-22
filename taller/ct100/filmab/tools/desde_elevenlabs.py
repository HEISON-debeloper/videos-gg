"""Lee la respuesta de creative_get_flow_run_status guardada en la sesión: baja audios/toma y arma words.json + timing.json con tiempos exactos."""
import json, sys, re, subprocess, os
F = '/home/claude/ct100/filmab'
IDS = {'7tWdJbOfhScbjApGaLU3':'s00','sM2AoHBqDNnayh4Tkavp':'s01','8PDfLsxPbDDfXH978u7T':'s02','q4Dm0OwaOR5mcIhBekR5':'s03','R0GJQC1EDQdKYqdWvHYw':'s04','Ak8BxedsP3AR8EE0dJYs':'s05','3BbFfMPhkDHD9BiLjfGq':'s06','i5Jr46cpSKkdsbyjS0RN':'s07','Cb7mcvc59tGjAwNsCeif':'toma'}
med = {}
def walk(o):
    if isinstance(o, str):
        if '"media"' in o and o.lstrip().startswith('{'):
            try: walk(json.loads(o))
            except ValueError: pass
    elif isinstance(o, list): [walk(x) for x in o]
    elif isinstance(o, dict):
        if o.get('generation_id') in IDS and 'url' in o: med[IDS[o['generation_id']]] = o
        [walk(v) for v in o.values()]
for l in open(sys.argv[1]):
    if 'generation_id' in l: walk(json.loads(l))
print(sorted(med))
for k, o in med.items():
    dst = F + ('/apertura_ia.mp4' if k == 'toma' else '/audio/raw/%s.mp3' % k)
    if not os.path.exists(dst): subprocess.check_call(['curl', '-sSfL', '-o', dst, o.get('master_url') or o['url']])
NUM = {'doce':'12','trece':'13','catorce':'14','quince':'15'}
W = {}
for k, o in sorted(med.items()):
    if 'words' not in o: continue
    ws = []; tag = False
    for w in o['words']:
        if w['type'] != 'word': continue
        t = w['text']
        if t.startswith('['): tag = True
        if not tag: ws.append([t, w['start'], w['end']])
        if tag and t.endswith(']'): tag = False
    r = []; i = 0

    while i < len(ws):
        t = ws[i][0]
        if t == 'doce' and ws[i+1][0] == 'coma': r.append(['12,6', ws[i][1], ws[i+2][2]]); i += 3; continue
        r.append([NUM.get(t.lower(), t), ws[i][1], ws[i][2]]); i += 1
    W[k] = r
json.dump(W, open(F + '/audio/words.json', 'w'), ensure_ascii=False); json.dump(W, open(F + '/words.json', 'w'), ensure_ascii=False)
sc = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('%s/script.js').scenes))" % F])); T = {}
for s in sc:
    ws = W[s['id']]; txt = re.sub(r'\{[a-z]\}', '', s['text']).split()
    assert txt == [w[0] for w in ws], (s['id'], txt, [w[0] for w in ws])
    mk = {}; n = 0
    for seg in re.split(r'(\{[a-z]\})', s['text']):
        m = re.match(r'\{([a-z])\}$', seg)
        if m: mk[m.group(1)] = round(ws[n][1], 3)
        else: n += len(seg.split())
    d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','%s/audio/raw/%s.mp3' % (F, s['id'])]))
    T[s['id']] = {'dur': round(d, 3), 'marks': mk}; print(s['id'], d, mk)
json.dump(T, open(F + '/audio/timing.json', 'w'))
