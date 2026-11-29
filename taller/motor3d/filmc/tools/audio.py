"""Arma la pista de narración: cada clip a su segundo exacto, todos al mismo volumen."""
import json, subprocess, re, os
F = '/home/claude/motor3d/filmc'
tl = json.load(open(F + '/out/timeline.json'))
TARGET = -17.0
ins, parts, mix = [], [], []
for i, s in enumerate(tl['scenes']):
    mp3 = '%s/audio/raw/%s.mp3' % (F, s['id'])
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', mp3, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = out[out.rindex('Summary:'):]
    I = float(re.search(r'I:\s+(-?[\d.]+) LUFS', tail).group(1)); pk = float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail).group(1))
    g = TARGET - I
    print('%s  I=%.1f LUFS  pico=%.1f dBTP  ganancia=%+.1f dB  inicio=%.3f s' % (s['id'], I, pk, g, s['a0']))
    ins += ['-i', mp3]
    parts.append('[%d:a]aresample=48000,volume=%.2fdB,adelay=%d:all=1[a%d]' % (i, g, round(s['a0'] * 1000), i))
    mix.append('[a%d]' % i)
fc = ';'.join(parts) + ';' + ''.join(mix) + 'amix=inputs=%d:normalize=0,alimiter=limit=0.84:level=false:attack=3:release=60,apad,atrim=0:%.4f,pan=stereo|c0=c0|c1=c0[o]' % (len(mix), tl['total'])
dst = F + '/out/narracion.m4a'
subprocess.check_call(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', fc, '-map', '[o]', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', dst])
out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', dst, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
tail = out[out.rindex('Summary:'):]
print('pista final:', re.search(r'I:\s+(-?[\d.]+) LUFS', tail).group(0), '|', re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail).group(0), '|', subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst], text=True).strip(), 's')
