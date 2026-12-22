"""Efectos de sonido sintetizados (sin créditos de voz) para cada acción de la película.
uso: python3 sfx.py events.json salida.wav [t_inicio t_fin]
events.json lo da film.events: cam (movimiento de cámara), in (pieza llega), out (pieza sale), hit (resaltado),
card (rótulo nuevo), spin (giro del motor), slide (pieza se corre), xray, ban (título / cierre)."""
import json, sys
import numpy as np
import soundfile as sf

SR = 48000
rng = np.random.default_rng(7)


def env(n, a, d):
    """ataque lineal a muestras, caída exponencial con constante d (s)"""
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    if a > 0:
        k = min(n, int(a * SR))
        e[:k] *= np.linspace(0, 1, k)
    return e


def bandnoise(n, lo, hi):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def sweepnoise(n, f0, f1, q=0.35):
    """ruido filtrado con un pasabanda que barre de f0 a f1 (whoosh)"""
    x = rng.standard_normal(n)
    out = np.zeros(n)
    fc = np.geomspace(f0, f1, n)
    # filtro de estado variable
    lp = bp = 0.0
    for i in range(n):
        f = 2 * np.sin(np.pi * fc[i] / SR)
        hp = x[i] - lp - q * bp
        bp += f * hp
        lp += f * bp
        out[i] = bp
    return out / (np.abs(out).max() + 1e-9)


def whoosh(d, m):
    n = int(SR * d)
    y = sweepnoise(n, 250, 2200 + 2500 * m) * 0.8 + sweepnoise(n, 120, 900) * 0.4
    t = np.linspace(0, 1, n)
    e = np.sin(np.pi * np.clip(t, 0, 1)) ** 1.6
    return y * e * (0.35 + 0.45 * m)


def clank():
    n = int(SR * 0.6)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f, a, d in [(612, 0.5, 0.16), (1384, 0.35, 0.11), (2290, 0.25, 0.08), (3710, 0.15, 0.05)]:
        y += a * np.sin(2 * np.pi * f * (1 + 0.01 * rng.standard_normal()) * t) * np.exp(-t / d)
    y += 0.9 * np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.09)  # golpe grave
    y += 0.5 * bandnoise(n, 2000, 9000) * np.exp(-t / 0.012)  # clic de contacto
    return y * 0.55


def outsnd():
    y = whoosh(0.45, 0.4)[::-1] * 0.7
    n = len(y)
    t = np.arange(n) / SR
    y[-int(0.08 * SR):] += 0.2 * np.sin(2 * np.pi * 900 * t[:int(0.08 * SR)]) * np.exp(-t[:int(0.08 * SR)] / 0.02)
    return y


def ding():
    n = int(SR * 1.1)
    t = np.arange(n) / SR
    y = 0.5 * np.sin(2 * np.pi * 1318.5 * t) + 0.3 * np.sin(2 * np.pi * 1975.5 * t) + 0.15 * np.sin(2 * np.pi * 2637 * t)
    y *= env(n, 0.004, 0.32)
    y += 0.25 * bandnoise(n, 4000, 12000) * env(n, 0.001, 0.05)  # brillo
    return y * 0.32


def pop():
    n = int(SR * 0.16)
    t = np.arange(n) / SR
    f = 520 + 520 * (t / t[-1])
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.04)
    y += 0.3 * bandnoise(n, 3000, 10000) * env(n, 0.0005, 0.006)
    return y * 0.34


def slide():
    n = int(SR * 0.5)
    y = bandnoise(n, 1500, 6000) * 0.25 + bandnoise(n, 300, 1200) * 0.2
    t = np.linspace(0, 1, n)
    return y * np.sin(np.pi * t) ** 2 * 0.5


def zap(on):
    n = int(SR * 0.7)
    t = np.arange(n) / SR
    f = np.geomspace(180, 1600, n) if on else np.geomspace(1600, 180, n)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 + 0.3 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    y *= np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    y += 0.2 * bandnoise(n, 3000, 9000) * np.sin(np.pi * np.linspace(0, 1, n))
    return y * 0.22


def boom():
    n = int(SR * 2.2)
    t = np.arange(n) / SR
    f = 70 * np.exp(-t / 0.6) + 38
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.005, 0.7)
    y += 0.35 * bandnoise(n, 60, 500) * env(n, 0.002, 0.25)
    rise = sweepnoise(int(SR * 0.6), 300, 5000) * np.linspace(0, 1, int(SR * 0.6)) ** 2 * 0.35
    return y * 0.6, rise


def spinsnd(d, deg):
    """zumbido mecánico: tono y tic de engranes que siguen la velocidad del giro (rampa suave)"""
    n = int(SR * d)
    u = np.linspace(0, 1, n)
    v = np.where(u < 0.5, 4 * u ** 2, 4 * (1 - u) ** 2)  # derivada de la curva io
    v = v / (v.mean() + 1e-9)
    rps = (deg / 360) / d * v  # vueltas por segundo
    ph = np.cumsum(rps) / SR
    teeth = np.sin(2 * np.pi * ph * 22) ** 16  # tic por diente
    hum = np.sin(2 * np.pi * np.cumsum(60 + 25 * rps) / SR)
    y = 0.25 * teeth * bandnoise(n, 1500, 7000) + 0.25 * hum * np.clip(rps / (rps.max() + 1e-9), 0, 1)
    fade = np.minimum(1, np.minimum(u, 1 - u) * 12)
    return y * fade * 0.6


def place(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    j0 = max(0, -i)
    i = max(0, i)
    k = min(len(buf) - i, len(x) - j0)
    buf[i:i + k] += g * x[j0:j0 + k]


def main():
    ev = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    total = ev['total']
    a = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    b = float(sys.argv[4]) if len(sys.argv) > 4 else total
    buf = np.zeros(int((total + 3) * SR))
    CL, DG, PO, SL = clank(), ding(), pop(), slide()
    last = {}
    for e in ev['events']:
        k, t = e['k'], e['t']
        if k in last and t - last[k] < (0.09 if k == 'in' else 0.25):
            continue  # evita amontonar el mismo sonido
        last[k] = t
        if k == 'cam':
            d = min(max(e.get('d', 1), 0.45), 1.4)
            place(buf, whoosh(d, e.get('m', 0.5)), t - 0.05)
        elif k == 'in':
            place(buf, CL, t, 0.9 + 0.2 * rng.random())
        elif k == 'out':
            place(buf, outsnd(), t - 0.2)
        elif k == 'hit':
            place(buf, DG, t + 0.05)
        elif k == 'card':
            place(buf, PO, t)
        elif k == 'slide':
            place(buf, SL, t)
        elif k == 'xray':
            place(buf, zap(e.get('on', True)), t)
        elif k == 'spin':
            place(buf, spinsnd(e['d'], e['deg']), t)
        elif k == 'ban':
            bm, rise = boom()
            place(buf, rise, t - 0.6)
            place(buf, bm, t)
    y = buf[int(a * SR):int(b * SR)]
    y = np.tanh(y * 1.2) / 1.2  # limita picos sin cortar
    pk = np.abs(y).max() + 1e-9
    y = y / pk * 10 ** (-6 / 20)
    sf.write(out, np.stack([y, y], 1).astype(np.float32), SR)
    print('sfx', out, f'{len(y) / SR:.1f}s', len(ev['events']), 'eventos')


if __name__ == '__main__':
    main()
