"""Tanda 2: efectos con la biblioteca de sonidos reales de ElevenLabs (taller/sonidos/*.mp3).
uso: python3 sfx2.py events.json salida.wav [t_inicio t_fin]
Eventos de film.events: cam, in, out, hit, card, spin, slide, xray, ban."""
import json, os, subprocess, sys
import numpy as np

SR = 48000
LIB = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(11)
_cache = {}


def load(name, rate=1.0):
    key = (name, round(rate, 3))
    if key not in _cache:
        af = f'asetrate={int(SR * rate)},aresample={SR}' if rate != 1.0 else f'aresample={SR}'
        raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', os.path.join(LIB, name + '.mp3'), '-af', af,
                                       '-ac', '1', '-f', 'f32le', '-'])
        x = np.frombuffer(raw, dtype=np.float32).copy()
        # quita silencio inicial para que el golpe caiga en su cuadro
        nz = np.flatnonzero(np.abs(x) > 0.02 * (np.abs(x).max() + 1e-9))
        if len(nz): x = x[max(0, nz[0] - int(0.004 * SR)):]
        _cache[key] = x / (np.abs(x).max() + 1e-9)
    return _cache[key]


def var(name):
    return load(name, 1.0 + rng.uniform(-0.06, 0.06))


def fit(x, d, fade=0.08):
    n = int(d * SR)
    if len(x) < n:
        x = np.tile(x, n // len(x) + 1)
    x = x[:n].copy()
    k = min(n // 2, int(fade * SR))
    if k:
        x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    return x


def place(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    j0 = max(0, -i); i = max(0, i); k = min(len(buf) - i, len(x) - j0)
    buf[i:i + k] += g * x[j0:j0 + k]


def main():
    ev = json.load(open(sys.argv[1])); out = sys.argv[2]; total = ev['total']
    a = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    b = float(sys.argv[4]) if len(sys.argv) > 4 else total
    buf = np.zeros(int((total + 4) * SR))
    last = {}
    for e in ev['events']:
        k, t = e['k'], e['t']
        if k in last and t - last[k] < (0.09 if k == 'in' else 0.25): continue
        last[k] = t
        if k == 'cam':
            m = e.get('m', 0.5); d = min(max(e.get('d', 1), 0.5), 1.4)
            w = fit(var('whoosh'), max(d, 0.6), 0.12)
            place(buf, w, t - 0.08, 0.25 + 0.35 * m)
        elif k == 'in':
            place(buf, var('clank'), t, 0.75)
        elif k == 'out':
            place(buf, fit(var('ratchet'), 0.6, 0.05), t - 0.15, 0.45)
        elif k == 'hit':
            place(buf, var('ding'), t + 0.03, 0.38)
        elif k == 'card':
            place(buf, var('pop'), t, 0.45)
        elif k == 'slide':
            place(buf, fit(var('slide'), 0.7, 0.1), t, 0.5)
        elif k == 'xray':
            place(buf, var('zap'), t, 0.4)
        elif k == 'spin':
            place(buf, fit(load('gears'), e['d'], 0.35), t, 0.32)
        elif k == 'ban':
            r = load('riser'); place(buf, r, t - len(r) / SR, 0.5); place(buf, load('boom'), t, 0.8)
    y = buf[int(a * SR):int(b * SR)]
    y = np.tanh(y * 1.1) / 1.1
    y = y / (np.abs(y).max() + 1e-9) * 10 ** (-3 / 20)
    import soundfile as sf
    sf.write(out, np.stack([y, y], 1).astype(np.float32), SR)
    print('sfx2', out, f'{len(y) / SR:.1f}s', len(ev['events']), 'eventos')


if __name__ == '__main__':
    main()
