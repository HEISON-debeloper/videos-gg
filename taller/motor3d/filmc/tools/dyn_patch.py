"""Agrega a un film.js: registro de eventos (film.events) para los efectos de sonido y cámara dinámica
(deriva suave, golpe de zoom en resaltados y títulos, sacudida cuando una pieza llega). ?dyn=0 la apaga.
uso: python3 dyn_patch.py ruta/film.js   (no hace nada si ya está aplicado)"""
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if "const EV = [];" in s:
    print('ya aplicado', p); sys.exit(0)
def rep(a, b):
    global s
    assert s.count(a) == 1, (p, a, s.count(a)); s = s.replace(a, b)
rep("  const V = Q.get('v') === '1';", "  const DYN = Q.get('dyn') !== '0';\n  const V = Q.get('v') === '1';")
rep("  const camSeg = [];\n", "  const camSeg = [];\n  const EV = [];\n")
rep("    camSeg.push({ t0: t, t1: t + d, from, to, ease: o.ease || E.io });",
    "    camSeg.push({ t0: t, t1: t + d, from, to, ease: o.ease || E.io });\n    EV.push({ k: 'cam', t, d, m: Math.min(1, ang / 1.2 + mv * 0.6) });")
rep("        installed.delete(id);\n", "        installed.delete(id);\n        EV.push({ k: 'out', t: a + 0.24 });\n")
rep("        p.alpha.add(a, a + 0.2, 1, E.lin);\n", "        p.alpha.add(a, a + 0.2, 1, E.lin);\n        EV.push({ k: 'in', t: a + 0.62 });\n")
rep("  function flash(t, ids, hold) { ids", "  function flash(t, ids, hold) { EV.push({ k: 'hit', t }); ids")
rep("  function xray(t, on, d) { ", "  function xray(t, on, d) { EV.push({ k: 'xray', t, on: !!on }); ")
rep("    bans.push({ t0, small, big, sub });", "    bans.push({ t0, small, big, sub });\n    EV.push({ k: 'ban', t: t0 + 0.25 });")
rep("  camSeg.sort((a, b) => a.t0 - b.t0);\n", """  camSeg.sort((a, b) => a.t0 - b.t0);
  th.s.forEach((g) => { if (Math.abs(g.to - g.from) > 1) EV.push({ k: 'spin', t: g.t0, d: g.t1 - g.t0, deg: Math.abs(g.to - g.from) }); });
  endc.s.forEach((g) => { if (g.to > g.from) EV.push({ k: 'ban', t: g.t0 }); });
""")
rep("  cards.forEach((c, i) => { if (c.same) { c.body = cards[i - 1].body; } });\n",
    "  cards.forEach((c, i) => { if (c.same) { c.body = cards[i - 1].body; } });\n  cards.forEach((c) => { if (!c.same) EV.push({ k: 'card', t: c.t0 }); });\n  EV.sort((a, b) => a.t - b.t);\n  const PUNCH = EV.filter((e) => e.k === 'hit' || e.k === 'ban').map((e) => e.t), SHAKE = EV.filter((e) => e.k === 'in').map((e) => e.t);\n")
rep("    const P = poseAt(t);\n    applyCam(P);", """    const P0 = poseAt(t);
    const P = Object.assign({}, P0);
    if (DYN) {
      P.az += 0.035 * Math.sin(t * 2 * Math.PI / 13); P.el += 0.014 * Math.sin(t * 2 * Math.PI / 9.5);
      let k = 0;
      for (const tp of PUNCH) { const u = t - tp; if (u < 0) break; if (u < 2.2) k = Math.max(k, u < 0.3 ? E.out(u / 0.3) : 1 - E.io((u - 0.3) / 1.9)); }
      P.dist *= 1 - 0.075 * k;
      let sh = 0;
      for (const ts of SHAKE) { const u = t - ts; if (u < 0) break; if (u < 0.28) sh += Math.exp(-u / 0.07); }
      if (sh) { sh = Math.min(sh, 1.6) * 0.0045; P.az += sh * Math.sin(t * 97); P.el += sh * 0.7 * Math.sin(t * 131 + 1); }
    }
    applyCam(P);""")
rep("    camSeg, renderer,", "    events: EV.map((e) => Object.assign({}, e, { t: r3(e.t) })), camSeg, renderer,")
open(p, 'w', encoding='utf-8').write(s); print('ok', p)
