/* ct3.js: chasis y moto completa de la Boxer CT100 (etapa 2).
   Mismo sistema del motor: origen en el cigüeñal, Y arriba, Z al frente, X a la derecha. Medidas en mm.
   Distancia entre ejes 1235 mm, llantas 2.75-17 y 3.00-17, frenos de tambor de 110 mm (ficha técnica Bajaj). */
(function () {
  'use strict';
  const M = window.M3D, g = M.G, T = g.T, K = M.K, add = M.add, piv = M.piv;
  const { merge, mesh, cX, cY, rX, shp, pth, hole, arcPts, rrectPts, hullCircles, offsetClosed,
    eX, eY, gearX, sprocketShape, bolts, lathe, torus, spring, tubePath, tr, aX, aDir, cyl, ring, box, sphere, rotX } = g;
  const D = Math.PI / 180;
  const ca = Math.cos(K.ETILT * D), sa = Math.sin(K.ETILT * D);
  /* punto del motor (y,z) en coordenadas de la moto */
  const E = (M.E = (y, z) => ({ y: y * ca - z * sa, z: y * sa + z * ca }));

  const GROUND = -330, RW = 286; /* radio de la llanta 2.75-17 */
  const FA = { y: GROUND + RW, z: 560 }, RA = { y: GROUND + RW, z: 560 - 1235 };
  const RAKE = 26 * D, U = [Math.cos(RAKE), -Math.sin(RAKE)];
  const along = (p, d) => ({ y: p.y + U[0] * d, z: p.z + U[1] * d });
  const BC = along(FA, 500), TC = along(FA, 640);
  const SP = { y: 4, z: -178 };
  const CSB = E(K.CS.y, K.CS.z);
  Object.assign(K, { GROUND, RW, FA, RA, BC, TC, SP, CSB });

  /* utilidades */
  const P3 = (x, p) => [x, p.y, p.z];
  const rod = (a, b, r, seg) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v.length(); return tr(aDir(cyl(r, l, seg || 10), [v.x, v.y, v.z]), a[0], a[1], a[2]); };
  const tube = (pts, r, seg) => tubePath(pts, r, seg || Math.max(24, pts.length * 14));
  const both = (fn) => merge(fn(-1), fn(1));
  const B = (def) => add(Object.assign({ bike: true }, def));

  /* el ángulo de las ruedas sigue al cigüeñal en 1.ª, sólo para que se vean girar */
  const st = M.setTheta;
  M.setTheta = function (th) { M.ang.wr = -th * (21 / 75) * (12 / 36) * (14 / 47); M.ang.wf = M.ang.wr * 286 / 280; st(th); };

  /* ---------- chasis ---------- */
  B({ id: 'chasis', n: 'Chasis', ref: 'No se vende suelto', fig: 22, sys: 'chasis', ex: [0, 0, 0],
    note: 'Tubular, con el motor colgado de soportes adelante y atrás. Lleva grabado el número de chasis, por eso no aparece como repuesto.',
    build: () => {
      const head = merge(rod([0, BC.y - 20 * U[0], BC.z - 20 * U[1]], [0, TC.y + 20 * U[0], TC.z + 20 * U[1]], 22, 20));
      const spine = tube([[0, TC.y - 10, TC.z - 10], [0, 470, 120], [0, 420, -40], [0, 390, -150]], 19);
      const down = tube([[0, BC.y + 10, BC.z - 5], [0, 250, 230], [0, 110, 140], [0, 60, 95]], 17);
      const seatPost = tube([[0, 390, -150], [0, 200, -170], [0, 40, -178]], 17);
      const rails = both((s) => merge(tube([[0, 395, -150], [s * 95, 420, -260], [s * 105, 440, -560], [s * 95, 445, -760]], 12),
        tube([[s * 60, 60, -180], [s * 95, 260, -380], [s * 105, 420, -560]], 11)));
      const cross = merge(rod([-105, 440, -560], [105, 440, -560], 10), rod([-95, 445, -740], [95, 445, -740], 10));
      const pivotPlates = both((s) => tr(eX(shp(rrectPts(-215, -40, -140, 70, 12, 3)), -3, 3, 1), s * 78, 0, 0));
      const pivotTube = rod([-80, SP.y, SP.z], [80, SP.y, SP.z], 13);
      const shockMounts = both((s) => rod([s * 105, 425, -545], [s * 125, 425, -545], 9));
      return mesh(merge(head, spine, down, seatPost, rails, cross, pivotPlates, pivotTube, shockMounts), 'dark');
    } });
  B({ id: 'soportes_motor', n: 'Soportes del motor (delanteros y superiores)', ref: 'DD161052 / DU161093 / DU161094 / DD161203 / DD161204', fig: 22, sys: 'chasis', q: 6, ex: [0, -60, 160],
    note: 'Platinas que unen el motor al chasis: dos adelante, abajo del tubo, y dos arriba, detrás del cilindro.',
    build: () => {
      const fm = E(46, 42), rm = E(6, -150);
      return mesh(merge(both((s) => tr(eX(shp(hullCircles([[fm.z, fm.y, 14], [95, 60, 14]], 10)), -3, 3, 0.6), s * 40, 0, 0)),
        both((s) => tr(eX(shp(hullCircles([[rm.z, rm.y, 12], [-170, 150, 12]], 10)), -3, 3, 0.6), s * 40, 0, 0))), 'dark');
    } });
  B({ id: 'torn_soportes', n: 'Tornillos y tuercas de los soportes', ref: '39247304 / 39222204 / 39106804 / 39246904 / 39247915 / 39270004 / 39247004', fig: 22, sys: 'chasis', q: 14, ex: [0, -80, 220],
    build: () => { const fm = E(46, 42); return mesh(merge(rod([-50, fm.y, fm.z], [50, fm.y, fm.z], 5), rod([-50, 60, 95], [50, 60, 95], 5), rod([-50, 150, -170], [50, 150, -170], 5), cX(8, 44, 50, fm.y, fm.z, 6), cX(8, 44, 50, 60, 95, 6), cX(8, 44, 50, 150, -170, 6)), 'bolt'); } });
  B({ id: 'cunas_direccion', n: 'Kit cunas de dirección con canastillas', ref: '36314005 / DJ181115', fig: 22, sys: 'susd', q: 1, ex: [0, 80, 160],
    note: 'Dos canastillas de balines, arriba y abajo del tubo de dirección.',
    build: () => mesh(merge(rod([0, BC.y - 26 * U[0], BC.z - 26 * U[1]], [0, BC.y - 18 * U[0], BC.z - 18 * U[1]], 24, 20), rod([0, TC.y + 18 * U[0], TC.z + 18 * U[1]], [0, TC.y + 26 * U[0], TC.z + 26 * U[1]], 24, 20)), 'steel') });
  B({ id: 'tuerca_espiga', n: 'Tuerca espiga dirección con guardapolvo', ref: 'DF181090 / DF181052', fig: 22, sys: 'susd', q: 1, ex: [0, 160, 160],
    build: () => mesh(rod([0, TC.y + 26 * U[0], TC.z + 26 * U[1]], [0, TC.y + 34 * U[0], TC.z + 34 * U[1]], 16, 6), 'bolt') });
  B({ id: 'parrilla', n: 'Parrilla trasera', ref: 'DU221004', fig: 22, sys: 'carro', ex: [0, 160, -160],
    note: 'La de la Boxer es más larga que en otras motos de 100: aguanta carga.',
    build: () => mesh(merge(tube([[-100, 470, -560], [-110, 480, -820], [0, 485, -900], [110, 480, -820], [100, 470, -560]], 9), rod([-105, 478, -700], [105, 478, -700], 7), rod([0, 482, -560], [0, 485, -890], 7), both((s) => rod([s * 100, 470, -560], [s * 105, 445, -560], 8))), 'dark') });

  /* ---------- suspensión delantera ---------- */
  const forkAt = (s, d) => [s * 72, FA.y + U[0] * d, FA.z + U[1] * d];
  B({ id: 'tubos_telescopicos', n: 'Tubos telescópicos (izquierdo y derecho)', ref: 'DD181029 / DU181099 / DU181000', fig: 31, sys: 'susd', q: 2, ex: [0, 80, 240],
    note: 'Recorrido de 125 mm según la ficha de Bajaj.',
    build: () => mesh(both((s) => rod(forkAt(s, 200), forkAt(s, 660), 15, 18)), 'mach') });
  B({ id: 'camisas_telescopico', n: 'Camisas telescópico con tornillos y juntas', ref: 'DD181031 / DD181034 / 30181025 / 30181026', fig: 31, sys: 'susd', q: 2, ex: [0, -40, 260],
    build: () => mesh(both((s) => merge(rod(forkAt(s, -18), forkAt(s, 250), 20, 18), tr(aX(cyl(20, 20, 18)), s * 72 - (s > 0 ? 0 : 20), FA.y, FA.z))), 'cast') });
  B({ id: 'resortes_susp', n: 'Resortes suspensión con arandelas y cilindros', ref: 'DM181008 / DF181085 / 31181015', fig: 31, sys: 'susd', q: 2, ex: [0, 200, 280],
    build: () => mesh(both((s) => { const a = forkAt(s, 300); return tr(aDir(spring(10, 1.8, 18, 260), [0, U[0], U[1]]), a[0], a[1], a[2]); }), 'steel') });
  B({ id: 'retenes_telesc', n: 'Retenedores, guardapolvos y anillos del telescópico', ref: 'DL181080 / DD181011 / 30181029 / 30181023', fig: 31, sys: 'susd', q: 2, ex: [0, 40, 300],
    build: () => mesh(both((s) => rod(forkAt(s, 250), forkAt(s, 268), 18, 18)), 'rubber') });
  B({ id: 'espiga', n: 'Espiga central y cabeza espiga con tornillos', ref: 'DD181207 / DD181205 / 30181044 / FD181012 / 39181304', fig: 31, sys: 'susd', q: 1, ex: [0, 120, 200],
    note: 'La espiga (tijera inferior) gira dentro del tubo de dirección; la cabeza va arriba, bajo el manubrio.',
    build: () => {
      const tri = (d) => { const c = along(FA, d); return merge(rod([-90, c.y, c.z], [90, c.y, c.z], 12), rod([0, c.y, c.z], [0, c.y, c.z + 0.01], 1)); };
      return mesh(merge(tri(480), tri(645), rod([0, BC.y, BC.z], [0, TC.y, TC.z], 10)), 'cast');
    } });
  B({ id: 'tapones_telesc', n: 'Tapones tubo telescópico', ref: 'DU201046', fig: 30, sys: 'susd', q: 2, ex: [0, 260, 200],
    build: () => mesh(both((s) => rod(forkAt(s, 660), forkAt(s, 668), 16, 14)), 'bolt') });

  /* ---------- manubrio y mandos ---------- */
  const HB = { y: TC.y + 70, z: TC.z - 30 };
  const barPts = (s) => [[0, HB.y, HB.z], [s * 160, HB.y + 15, HB.z - 10], [s * 300, HB.y + 40, HB.z - 70], [s * 370, HB.y + 42, HB.z - 95]];
  B({ id: 'manubrio', n: 'Manubrio cromado con abrazaderas', ref: 'DF181117 / FD181030 / FD181031', fig: 30, sys: 'mandos', ex: [0, 260, 0],
    build: () => mesh(merge(tube(barPts(-1).reverse().concat(barPts(1).slice(1)), 11, 80), both((s) => rod([s * 40, HB.y - 8, HB.z], [s * 40, HB.y + 14, HB.z], 15))), 'mach') });
  B({ id: 'antivib_manubrio', n: 'Antivibrantes, arandelas y tuercas del manubrio', ref: 'DF181091 / DF181092 / FD181019 / FD181020 / 39224915', fig: 30, sys: 'mandos', q: 2, ex: [0, 200, 40],
    build: () => mesh(both((s) => rod([s * 40, HB.y - 30, HB.z], [s * 40, HB.y - 10, HB.z], 13)), 'rubber') });
  B({ id: 'manillar_izq', n: 'Manillar izquierdo, soporte y leva clutch', ref: 'DF191026 / DU191034 / DU191035 / DL191014', fig: 30, sys: 'mandos', ex: [-160, 220, 0],
    build: () => mesh(merge(rod([-300, HB.y + 40, HB.z - 70], [-375, HB.y + 42, HB.z - 96], 15), tube([[-235, HB.y + 36, HB.z - 50], [-300, HB.y + 46, HB.z - 10], [-350, HB.y + 46, HB.z - 25]], 5)), 'black') });
  B({ id: 'carretel', n: 'Carretel acelerador y leva freno delantero', ref: 'DF191027 / DF191066', fig: 30, sys: 'mandos', ex: [160, 220, 0],
    build: () => mesh(merge(rod([300, HB.y + 40, HB.z - 70], [375, HB.y + 42, HB.z - 96], 16), tube([[235, HB.y + 36, HB.z - 50], [300, HB.y + 46, HB.z - 10], [350, HB.y + 46, HB.z - 25]], 5)), 'black') });
  B({ id: 'comandos', n: 'Comandos izquierdo y derecho completos', ref: 'DU191033 / DU191031 / 39072504 / 39118415', fig: 30, sys: 'elec', q: 2, ex: [0, 240, -60],
    note: 'Izquierdo: luces, direccionales y pito. Derecho: arranque y apagado.',
    build: () => mesh(both((s) => tr(box(34, 34, 36), s * 270, HB.y + 34, HB.z - 52)), 'black') });
  B({ id: 'swiche_stop_del', n: 'Swiche stop delantero y guardapolvos', ref: 'DD201170 / DM191014 / DM191015', fig: 30, sys: 'elec', q: 1, ex: [120, 200, -40],
    build: () => mesh(tr(box(10, 10, 16), 250, HB.y + 26, HB.z - 40), 'black') });
  B({ id: 'espejos', n: 'Espejos retrovisores con tornillos', ref: 'DF221007 / DF221037 / 39194004', fig: 45, sys: 'carro', q: 2, ex: [0, 300, -60],
    build: () => mesh(both((s) => merge(rod([s * 250, HB.y + 40, HB.z - 50], [s * 300, HB.y + 230, HB.z - 70], 4), tr(aDir(cyl(48, 12, 24), [0, 0.2, -1]), s * 310, HB.y + 250, HB.z - 66))), 'black') });

  /* ---------- cables ---------- */
  const carb = E(150, -60);
  B({ id: 'cables', n: 'Cables de freno, clutch, acelerador, choke y velocímetro', ref: 'DM191011 / DM191017 / DM191005 / DM191002 / DZ191014', fig: 37, sys: 'mandos', q: 5, ex: [0, 120, 80],
    note: 'El de clutch baja al lado izquierdo del motor; el de acelerador, al carburador; el del freno delantero, a la campana.',
    build: () => mesh(merge(
      tube([[-300, HB.y + 46, HB.z - 10], [-180, HB.y - 20, HB.z + 40], [-60, 300, 200], [-70, 120, 20], [-50, E(30, -40).y, E(30, -40).z]], 3),
      tube([[300, HB.y + 40, HB.z - 70], [150, HB.y - 30, HB.z + 30], [40, 330, 120], [30, carb.y + 30, carb.z - 40], [0, carb.y + 26, carb.z - 46]], 3),
      tube([[300, HB.y + 46, HB.z - 10], [180, HB.y - 30, HB.z + 50], [95, 250, 380], [95, FA.y + 40, FA.z - 30]], 3),
      tube([[-95, FA.y + 20, FA.z - 10], [-90, 250, 400], [-20, HB.y + 20, HB.z + 60], [0, HB.y + 40, HB.z + 30]], 3)), 'black') });

  /* ---------- ruedas ---------- */
  function wheel(C, rimIn, tyreW, key, hubX0, hubX1) {
    const tyre = tr(aX(torus(RW - tyreW / 2, tyreW / 2, 14, 64)), 0, 0, 0);
    const rim = tr(aX(lathe([[214, -rimIn / 2 - 4], [222, -rimIn / 2 - 6], [218, -rimIn / 2], [212, 0], [218, rimIn / 2], [222, rimIn / 2 + 6], [214, rimIn / 2 + 4]].map((p) => [p[0], p[1]]), 64)), 0, 0, 0);
    const spokes = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2, s = i % 2 ? 1 : -1, hx = s > 0 ? hubX1 - 6 : hubX0 + 6, a2 = a + (i % 4 < 2 ? 0.35 : -0.35);
      spokes.push(rod([hx, 46 * Math.cos(a), 46 * Math.sin(a)], [s * 6, 209 * Math.cos(a2), 209 * Math.sin(a2)], 1.4, 5));
    }
    return { tyre, rim, spokes: merge(spokes) };
  }
  const wF = wheel(FA, 40, 70, 'wf', -50, 50), wR = wheel(RA, 47, 76, 'wr', -60, 60);
  B({ id: 'llanta_del', n: 'Llanta delantera 2.75-17', ref: 'IRC (tabla de llantas del catálogo)', fig: 26, sys: 'ruedas', ex: [0, 0, 420],
    build: () => piv(FA.y, FA.z, 'wf', mesh(wF.tyre, 'rubber')) });
  B({ id: 'rin_del', n: 'Rin delantero 1.60x17', ref: 'DM151029', fig: 26, sys: 'ruedas', ex: [0, 0, 360],
    build: () => piv(FA.y, FA.z, 'wf', mesh(wF.rim, 'mach')) });
  B({ id: 'radios', n: 'Radios internos y externos con tuercas', ref: 'DU151025 / DU151026 / 16151066', fig: 26, sys: 'ruedas', q: 72, ex: [0, 0, 300],
    note: '36 por rueda, la mitad internos y la mitad externos, cruzados.',
    build: () => [piv(FA.y, FA.z, 'wf', mesh(wF.spokes, 'steel')), piv(RA.y, RA.z, 'wr', mesh(wR.spokes, 'steel'))] });
  B({ id: 'llanta_tras', n: 'Llanta trasera 3.00-17', ref: 'IRC (tabla de llantas del catálogo)', fig: 26, sys: 'ruedas', ex: [0, 0, -420],
    build: () => piv(RA.y, RA.z, 'wr', mesh(wR.tyre, 'rubber')) });
  B({ id: 'rin_tras', n: 'Rin trasero 1.85x17', ref: 'DU151018', fig: 26, sys: 'ruedas', ex: [0, 0, -360],
    build: () => piv(RA.y, RA.z, 'wr', mesh(wR.rim, 'mach')) });

  /* campana delantera */
  B({ id: 'campana_del', n: 'Campana delantera con balineras y retenes', ref: 'DF151003 / 36DU1502 / 39268020 / 39268120 / 31151014', fig: 27, sys: 'frenos', ex: [0, 40, 470],
    note: 'Tambor de 110 mm. Lleva dos balineras y el retén del lado del piñón del velocímetro.',
    build: () => piv(FA.y, FA.z, 'wf', mesh(merge(tr(aX(lathe([[20, -50], [46, -50], [62, -36], [62, 14], [46, 30], [46, 50], [20, 50]], 40)), 0, 0, 0)), 'cast')) });
  B({ id: 'porta_bandas_del', n: 'Porta bandas delantero con bandas, resortes y leva', ref: '31151039 / 31151060 / 30151069 / 31151011 / DD151008', fig: 27, sys: 'frenos', q: 1, ex: [-120, 40, 470],
    build: () => mesh(merge(cX(64, -60, -50, FA.y, FA.z, 36), rX(56, 50, -50, -26, FA.y, FA.z, 36), tr(box(10, 60, 14), -64, FA.y + 40, FA.z + 30)), 'castDark') });
  B({ id: 'eje_rueda_del', n: 'Eje rueda delantera con buje, tuerca y pin', ref: '31151036 / DU151005 / 39098115 / 39099008', fig: 27, sys: 'ruedas', q: 1, ex: [160, 0, 470],
    build: () => mesh(merge(cX(6, -100, 100, FA.y, FA.z, 14), cX(10, 92, 100, FA.y, FA.z, 6)), 'steel') });
  B({ id: 'pin_velocimetro', n: 'Piñón velocímetro (21T) con buje y arandelas', ref: '31151064 / 36DU1504 / 30151041 / 30151042', fig: 27, sys: 'frenos', q: 1, ex: [120, -40, 470],
    build: () => mesh(merge(cX(28, 50, 66, FA.y, FA.z, 24), cX(8, 60, 70, FA.y + 10, FA.z - 26, 10)), 'castDark') });

  /* campana trasera */
  B({ id: 'campana_tras', n: 'Campana trasera con cauchos y balineras', ref: 'DU151009 / DX151024 / 36DU1506', fig: 28, sys: 'frenos', ex: [0, 40, -470],
    note: 'Los 4 cauchos amortiguan el golpe entre el porta sprocket y la rueda.',
    build: () => piv(RA.y, RA.z, 'wr', mesh(merge(tr(aX(lathe([[20, -60], [50, -60], [64, -46], [64, 20], [50, 34], [50, 56], [20, 56]], 40)), 0, 0, 0)), 'cast')) });
  B({ id: 'porta_bandas_tras', n: 'Plato porta bandas trasero con bandas, resortes y levas', ref: '31151024 / 31151060 / 30151069 / JB131223 / 31151037', fig: 28, sys: 'frenos', q: 1, ex: [140, 40, -470],
    build: () => mesh(merge(cX(66, 60, 70, RA.y, RA.z, 36), rX(58, 52, 40, 60, RA.y, RA.z, 36), tr(box(10, 60, 14), 74, RA.y + 40, RA.z + 30)), 'castDark') });
  B({ id: 'porta_sprocket', n: 'Porta sprocket con buje, balinera y tuerca', ref: 'DU151010 / 31151030 / 39224020 / 39098815', fig: 28, sys: 'trans', q: 1, ex: [-140, 0, -470],
    build: () => piv(RA.y, RA.z, 'wr', mesh(merge(cX(46, -64, -58, 0, 0, 30), cX(22, -70, -58, 0, 0, 20)), 'cast')) });
  B({ id: 'sprocket', n: 'Sprocket trasero 47 dientes con platinas, tornillos y tuercas', ref: 'DM151009 / 31151029 / 39097804 / 39079415', fig: 28, sys: 'trans', q: 1, ex: [-200, 0, -470],
    note: 'Sprocket de 47 dientes según el catálogo de Auteco (la ficha internacional de Bajaj trae 43).',
    build: () => piv(RA.y, RA.z, 'wr', mesh(eX(sprocketShape(47, 95.1, 4.2, 30, 3.8), -56, -50, 0.4), 'gear')) });
  B({ id: 'eje_rueda_tras', n: 'Eje rueda trasera con bujes, arandela, tuerca y pin', ref: 'DU151029 / 31151026 / 31151028 / 59150003 / 39078708', fig: 28, sys: 'ruedas', q: 1, ex: [200, 0, -470],
    build: () => mesh(merge(cX(7, -110, 110, RA.y, RA.z, 14), cX(11, 100, 110, RA.y, RA.z, 6)), 'steel') });
  B({ id: 'cadena', n: 'Cadena 114L con unión', ref: 'DM151005 / DX151081', fig: 28, sys: 'trans', q: 1, ex: [-260, -40, -100],
    note: 'Cadena 428 de 114 eslabones. Se tensiona con los tensores del brazo oscilante.',
    build: () => {
      const r1 = 28.5, r2 = 95.1, x = -53;
      const a = Math.atan2(RA.y - CSB.y, RA.z - CSB.z), L = Math.hypot(RA.y - CSB.y, RA.z - CSB.z), d = Math.asin((r2 - r1) / L);
      const pts = arcPts(CSB.z, CSB.y, r1, a + Math.PI / 2 + d, a + 1.5 * Math.PI - d, 12).concat(arcPts(RA.z, RA.y, r2, a - Math.PI / 2 - d + 2 * Math.PI, a + Math.PI / 2 + d, 30));
      const loop = pts.map((p) => [x, p[1], p[0]]); loop.push(loop[0]);
      return mesh(tube(loop, 3, 200), 'dark');
    } });

  /* ---------- suspensión trasera ---------- */
  B({ id: 'brazo_oscilante', n: 'Brazo oscilante con caucho', ref: 'DU171017 / 31171012', fig: 23, sys: 'sust', ex: [0, -120, -260],
    build: () => mesh(merge(both((s) => tube([[s * 72, SP.y, SP.z], [s * 80, SP.y - 10, SP.z - 120], [s * 82, RA.y + 6, RA.z + 40], [s * 82, RA.y, RA.z - 20]], 13)),
      rod([-80, SP.y, SP.z], [80, SP.y, SP.z], 16), rod([-80, SP.y - 12, SP.z - 110], [80, SP.y - 12, SP.z - 110], 9), both((s) => rod([s * 80, RA.y + 22, RA.z + 70], [s * 84, RA.y + 50, RA.z + 70], 8))), 'dark') });
  B({ id: 'pasador_brazo', n: 'Pasador brazo oscilante con bujes, arandelas y tuerca', ref: '31171006 / 30171018 / 39020111 / 39122515', fig: 23, sys: 'sust', q: 1, ex: [180, -60, -200],
    build: () => mesh(merge(cX(6, -96, 96, SP.y, SP.z, 14), cX(9, 88, 96, SP.y, SP.z, 6)), 'steel') });
  B({ id: 'tensores_cadena', n: 'Tensores cadena izquierdo y derecho con tuercas', ref: '15151061 / 15151062 / 39029215', fig: 23, sys: 'trans', q: 2, ex: [0, -60, -520],
    build: () => mesh(both((s) => merge(tr(box(6, 20, 26), s * 86, RA.y, RA.z - 26), rod([s * 86, RA.y, RA.z - 40], [s * 86, RA.y, RA.z - 70], 3))), 'steel') });
  const shock = (s) => ({ a: [s * 105, RA.y + 40, RA.z + 70], b: [s * 112, 425, -545] });
  B({ id: 'amortiguadores', n: 'Amortiguadores traseros SNS', ref: 'DM171025 / DU171005', fig: 23, sys: 'sust', q: 2, ex: [0, 80, -300],
    note: 'Recorrido de 100 mm en la rueda según la ficha de Bajaj. Se pueden ajustar en 5 posiciones.',
    build: () => mesh(both((s) => { const { a, b } = shock(s); return merge(rod(a, b, 9, 14), rod(a, [a[0] + (b[0] - a[0]) * 0.45, a[1] + (b[1] - a[1]) * 0.45, a[2] + (b[2] - a[2]) * 0.45], 16, 18)); }), 'mach') });
  B({ id: 'resortes_amort', n: 'Resortes amortiguador', ref: 'DU171010', fig: 23, sys: 'sust', q: 2, ex: [0, 140, -320],
    build: () => mesh(both((s) => { const { a, b } = shock(s); const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...v); return tr(aDir(spring(22, 3, 9, l * 0.62), v), a[0] + v[0] * 0.25, a[1] + v[1] * 0.25, a[2] + v[2] * 0.25); }), 'steel') });
  B({ id: 'tuercas_amort', n: 'Tuercas y arandelas 12 mm, bujes de amortiguador', ref: '39071215 / 39073712 / 39071411 / 36DF1701 / DM171022', fig: 23, sys: 'sust', q: 4, ex: [200, 60, -320],
    build: () => mesh(both((s) => { const { a, b } = shock(s); return merge(rX(10, 6, s > 0 ? a[0] + 8 : a[0] - 14, s > 0 ? a[0] + 14 : a[0] - 8, a[1], a[2], 6), rX(10, 6, s > 0 ? b[0] + 8 : b[0] - 14, s > 0 ? b[0] + 14 : b[0] - 8, b[1], b[2], 6)); }), 'bolt') });

  /* ---------- frenos ---------- */
  B({ id: 'pedal_freno', n: 'Pedal freno con pin y resorte', ref: 'DM191016 / 39079708 / 30191035', fig: 29, sys: 'frenos', q: 1, ex: [180, -80, 160],
    build: () => mesh(merge(rod([110, -70, -40], [118, -50, 120], 7), tr(box(16, 6, 40), 120, -46, 140), cX(10, 96, 112, -70, -40, 14)), 'dark') });
  B({ id: 'varilla_freno', n: 'Varilla freno trasero con resorte y tuerca de ajuste', ref: 'DU191030 / 30191031 / 30191036', fig: 29, sys: 'frenos', q: 1, ex: [200, -100, -260],
    build: () => mesh(merge(rod([104, -100, -40], [76, RA.y + 52, RA.z + 30], 3)), 'steel') });
  B({ id: 'varilla_torque', n: 'Varilla de torque con tornillos', ref: 'DF151016 / 30151095 / 39070815', fig: 29, sys: 'frenos', q: 1, ex: [220, -140, -300],
    build: () => mesh(merge(rod([86, RA.y - 30, RA.z + 40], [86, SP.y - 30, SP.z - 160], 6)), 'dark') });

  /* ---------- reposapiés y gatos ---------- */
  B({ id: 'reposapie', n: 'Reposapié conductor con cauchos', ref: 'DF161425 / DF161413 / 39194004', fig: 24, sys: 'chasis', q: 1, ex: [0, -200, 60],
    build: () => mesh(merge(rod([-230, -70, -40], [230, -70, -40], 9), both((s) => rod([s * 140, -70, -40], [s * 230, -70, -40], 15))), 'black') });
  B({ id: 'reposapie_pasajero', n: 'Reposapiés pasajero con cauchos', ref: 'DU161077 / DU161078 / DX161056 / 39129804', fig: 24, sys: 'chasis', q: 2, ex: [0, -100, -200],
    build: () => mesh(both((s) => merge(rod([s * 100, 60, -330], [s * 200, 40, -360], 7), rod([s * 150, 46, -350], [s * 210, 40, -362], 13))), 'black') });
  B({ id: 'gato_central', n: 'Gato central con pasador, resortes y pines', ref: 'DU161032 / 30161157 / 30161158 / 39078708', fig: 24, sys: 'chasis', q: 1, ex: [0, -260, -60],
    build: () => mesh(merge(rod([-90, -70, -170], [90, -70, -170], 10), both((s) => tube([[s * 80, -70, -170], [s * 110, -200, -160], [s * 120, GROUND + 6, -140]], 9)), rod([-130, GROUND + 6, -140], [130, GROUND + 6, -140], 9)), 'dark') });
  B({ id: 'gato_lateral', n: 'Gato lateral con tornillo y tuerca de seguridad', ref: 'DL161048 / DF161102 / 39042215', fig: 24, sys: 'chasis', q: 1, ex: [-220, -220, 0],
    note: 'El imán del swiche del gato lateral viene en la figura del carburador.',
    build: () => mesh(merge(tube([[-90, -60, -110], [-180, -200, -60], [-250, GROUND + 4, -20]], 9), tr(box(40, 6, 30), -250, GROUND + 3, -20)), 'dark') });

  /* ---------- admisión y escape ---------- */
  B({ id: 'carburador', n: 'Carburador PB-16 con insulador y anillo', ref: 'DU121009 / DU101057 / 39128321', fig: 16, sys: 'adm', ex: [0, 120, -300],
    note: 'Keihin PB 16. Su cortina sube con el acelerador y la aguja dosifica la gasolina.',
    build: () => mesh(merge(rod([0, carb.y + 4, carb.z - 10], [0, carb.y + 10, carb.z - 80], 19, 20), cY(14, carb.y + 10, carb.y + 44, 0, carb.z - 46, 18), tr(box(40, 30, 34), 0, carb.y - 22, carb.z - 46)), 'cast') });
  B({ id: 'kit_carburador', n: 'Kits del carburador: empaques, flota, aguja, cortina, boquerel y tornillos', ref: '36DU1206 / 36DU1204 / 36DU1205 / DU121017 / DU121018 / DU121013 / DD121168 / DU121015 / 36DU1202 / 36DU1203 / 39167504 / DD121171 / DU121028', fig: 16, sys: 'adm', q: 1, ex: [0, 60, -360],
    build: () => mesh(merge(tr(box(30, 8, 28), 0, carb.y - 44, carb.z - 46), cY(6, carb.y - 10, carb.y + 26, 0, carb.z - 46, 12)), 'bronze') });
  B({ id: 'tapa_carburador', n: 'Tapa carburador con resorte', ref: 'DU121022 / DU121021', fig: 16, sys: 'adm', q: 1, ex: [0, 200, -360],
    build: () => mesh(cY(16, carb.y + 44, carb.y + 54, 0, carb.z - 46, 18), 'castDark') });
  B({ id: 'tps', n: 'TPS completo e instalación del carburador', ref: 'DD111046 / DH121102 / 39106204', fig: 16, sys: 'elec', q: 1, ex: [120, 120, -360],
    note: 'Sensor de posición del acelerador: le dice al C.D.I. cuánto está abierto para ajustar la chispa (sistema TEC).',
    build: () => mesh(tr(box(14, 20, 20), 26, carb.y + 6, carb.z - 60), 'black') });
  B({ id: 'iman_gato', n: 'Imán swiche gato lateral', ref: 'DH121101', fig: 16, sys: 'elec', ex: [-200, -200, 60],
    build: () => mesh(tr(box(10, 10, 14), -96, -70, -96), 'dark') });
  const AB = { y: 300, z: -300 };
  B({ id: 'filtro_aire', n: 'Filtro aire completo con conductos y abrazaderas', ref: 'DF121023 / DU121008 / DH121103 / 31121022 / 31121041 / 31121014', fig: 17, sys: 'adm', ex: [0, 120, -420],
    note: 'Caja del filtro bajo el sillín, entre las tapas laterales.',
    build: () => mesh(merge(tr(eX(shp(rrectPts(AB.z - 80, AB.y - 70, AB.z + 70, AB.y + 70, 22, 4)), -70, 70, 4)), tube([[0, carb.y + 10, carb.z - 80], [0, carb.y + 30, carb.z - 120], [0, AB.y - 40, AB.z + 80]], 24)), 'black') });
  B({ id: 'elemento_filtro', n: 'Elemento filtro aire con tapa, junta y anillo', ref: '31121029 / 36DU1201 / 31121052 / DM121007', fig: 17, sys: 'adm', q: 1, ex: [180, 160, -420],
    note: 'Se limpia o cambia según el plan de mantenimiento; nunca se monta mojado.',
    build: () => mesh(merge(tr(eX(shp(rrectPts(AB.z - 60, AB.y - 50, AB.z + 50, AB.y + 50, 14, 4)), 70, 76, 2)), cX(40, 50, 70, AB.y, AB.z, 24)), 'fric') });
  B({ id: 'herrajes_filtro', n: 'Tornillos, arandelas, pin y bandas de la caja del filtro', ref: '39098608 / DM221001 / 39168004 / 39178924 / 39083001 / 39176511 / 39071111 / 39074701 / DM121014 / DM121026', fig: 17, sys: 'adm', q: 12, ex: [240, 200, -420],
    build: () => mesh(bolts([[78, AB.y + 50, AB.z - 50], [78, AB.y - 50, AB.z - 50], [78, AB.y + 50, AB.z + 40], [78, AB.y - 50, AB.z + 40]], [1, 0, 0], 5, 12, 'pan'), 'bolt') });
  const ex0 = E(158, 30);
  B({ id: 'silenciador', n: 'Silenciador con TEC y junta tubo escape', ref: 'DU101182 / 31101014', fig: 19, sys: 'esc', ex: [260, -120, -120],
    note: 'El sistema TEC de la Boxer está en el escape.',
    build: () => mesh(merge(tube([[0, ex0.y, ex0.z], [8, ex0.y - 20, ex0.z + 40], [30, -30, ex0.z + 70], [90, -150, 40], [130, -150, -180], [132, -140, -260]], 17, 140),
      rod([135, -142, -250], [140, -60, -800], 46, 28), rod([140, -60, -800], [141, -55, -840], 18, 18)), 'mach') });
  B({ id: 'cubierta_escape', n: 'Cubierta tubo escape con tornillos', ref: 'DU101180 / 39234501 / 39019711 / 39079012', fig: 19, sys: 'esc', q: 1, ex: [320, -40, -40],
    build: () => mesh(tr(aDir(eY(shp(rrectPts(-26, -60, 26, 60, 10, 3)), 0, 3), [1, 0.2, 0]), 150, -100, -300), 'black') });
  B({ id: 'tuercas_escape', n: 'Tuercas, arandelas y tornillo del escape', ref: '39214515 / 39019811 / 39073212 / DD101366', fig: 19, sys: 'esc', q: 5, ex: [300, 60, 160],
    build: () => mesh(merge(both((s) => tr(cyl(6, 6, 6), s * 16, ex0.y, ex0.z + 6))), 'bolt') });

  /* ---------- tanque y carrocería ---------- */
  const tankProf = [[330, 470], [300, 560], [180, 600], [20, 585], [-40, 520], [-30, 440], [80, 430], [260, 440]];
  B({ id: 'tanque', n: 'Tanque de gasolina', ref: '56DU0423', fig: 32, sys: 'carro', ex: [0, 220, 60],
    note: 'Viene sin pintar como repuesto. 9,3 L según la ficha de la Boxer 100.',
    build: () => mesh(eX(shp(tankProf.map((p) => [p[0], p[1]])), -105, 105, 30), 'castDark') });
  B({ id: 'tapa_tanque', n: 'Tapa tanque gasolina con empaque, seguro y tornillos', ref: 'DU141061 / 30141052 / DD141055 / 39076101', fig: 33, sys: 'carro', q: 1, ex: [0, 320, 60],
    build: () => mesh(cY(30, 590, 604, 0, 170, 28), 'mach') });
  B({ id: 'grifo', n: 'Grifo gasolina con empaques, manguera y abrazaderas', ref: 'DU141068 / 30141039 / DZ141075 / DU141041 / 33141008', fig: 33, sys: 'carro', q: 1, ex: [-160, 120, 40],
    build: () => mesh(merge(tr(box(30, 30, 24), -60, 425, 20), tube([[-60, 410, 20], [-50, 300, 0], [-20, carb.y + 30, carb.z - 30], [0, carb.y + 20, carb.z - 40]], 4)), 'black') });
  B({ id: 'medidor_gasolina', n: 'Medidor tanque gasolina con tornillos', ref: 'DD201168 / 30141032 / 30141031 / DD141227', fig: 33, sys: 'elec', q: 1, ex: [160, 160, 40],
    build: () => mesh(tr(box(6, 40, 40), 104, 500, 80), 'black') });
  B({ id: 'antivib_tanque', n: 'Antivibrantes y bujes del tanque y tapas laterales', ref: 'DG141019 / DU141027 / 39155304 / 30161169 / DL161017 / DD161107 / DG161121 / DD161022', fig: 35, sys: 'carro', q: 12, ex: [0, 160, 160],
    build: () => mesh(merge(both((s) => tr(box(16, 10, 16), s * 60, 450, 250)), both((s) => tr(box(16, 10, 16), s * 60, 440, -20))), 'rubber') });
  B({ id: 'sillin', n: 'Sillín con antivibrantes y tornillos', ref: 'DU211001 / DP211009 / 39121111 / 39129004', fig: 44, sys: 'carro', ex: [0, 260, -200],
    note: 'Sillín largo para dos.',
    build: () => mesh(eX(shp([[-20, 470], [-60, 500], [-300, 510], [-560, 505], [-600, 480], [-560, 450], [-60, 448]]), -125, 125, 25), 'black') });
  B({ id: 'tapas_laterales', n: 'Tapas laterales izquierda y derecha', ref: '52DU0016 / 52DU0017', fig: 32, sys: 'carro', q: 2, ex: [0, 40, -160],
    build: () => mesh(both((s) => tr(eX(shp(rrectPts(-370, 260, -170, 430, 30, 5)), -6, 6, 4), s * 118, 0, 0)), 'castDark') });
  B({ id: 'guardabarro_del', n: 'Guardabarro delantero con soporte y abrazadera', ref: '52DU0071 / DU161098 / DD161038', fig: 32, sys: 'carro', ex: [0, 120, 300],
    build: () => mesh(tr(aX(lathe([[305, -42], [312, -44], [312, 44], [305, 42]], 48, 0.4 + Math.PI, 2.0)), 0, FA.y, FA.z), 'castDark') });
  B({ id: 'guardabarro_tras', n: 'Guardabarro trasero con guardapolvo, antivibrante y tuercas', ref: 'DU161008 / DM161009 / DD161051 / DD161013 / 39081715 / 39222204', fig: 25, sys: 'carro', ex: [0, 200, -360],
    build: () => mesh(tr(aX(lathe([[318, -55], [326, -58], [326, 58], [318, 55]], 48, -0.15 + Math.PI, 2.0)), 0, RA.y, RA.z), 'black') });
  B({ id: 'cubierta_stop', n: 'Cubierta stop (colín)', ref: 'DU161011', fig: 32, sys: 'carro', ex: [0, 120, -320],
    build: () => mesh(eX(shp([[-560, 450], [-600, 480], [-880, 420], [-900, 380], [-860, 370], [-560, 420]]), -95, 95, 18), 'castDark') });
  B({ id: 'guardacadena', n: 'Kit guardacadena con caucho, platina y tornillos', ref: '36DU4004 / 30161271 / DF161415 / 15161069 / 39247504', fig: 34, sys: 'trans', q: 1, ex: [-220, 80, -300],
    build: () => mesh(tr(eX(shp(g.thickOpen([[SP.z - 30, CSB.y + 40], [RA.z + 110, RA.y + 112]], 10)), -70, -64, 1), 0, 0, 0), 'black') });
  B({ id: 'calcomanias', n: 'Kit calcomanías', ref: '36DU4018', fig: 32, sys: 'carro', q: 1, ex: [0, 280, 200],
    build: () => mesh(both((s) => tr(box(1, 30, 120), s * 107, 520, 200)), 'mark') });

  /* ---------- luces y parte eléctrica ---------- */
  const HL = { y: 440, z: TC.z + 150 };
  B({ id: 'farola', n: 'Farola completa con bombillo 12V 35/35W', ref: 'DU201101 / CL201023', fig: 38, sys: 'elec', ex: [0, 120, 300],
    build: () => mesh(merge(tr(rotX(lathe([[0, -50], [70, -40], [86, -10], [86, 0], [0, 0]], 36), Math.PI / 2), 0, HL.y, HL.z)), 'mach') });
  B({ id: 'carenaje', n: 'Carenaje farola con visera, soportes y tornillos', ref: 'DU181030 / DU181031 / DD181183 / DD181184 / DD181185 / 39258701 / DF181098', fig: 38, sys: 'carro', q: 1, ex: [0, 200, 340],
    build: () => mesh(merge(tr(rotX(lathe([[88, 0], [98, -6], [104, -60], [70, -110]], 36, 0, Math.PI * 2), Math.PI / 2), 0, HL.y, HL.z), tr(eX(shp([[HL.z - 10, HL.y + 90], [HL.z + 20, HL.y + 150], [HL.z - 30, HL.y + 160], [HL.z - 60, HL.y + 100]]), -70, 70, 4), 0, 0, 0)), 'castDark') });
  B({ id: 'velocimetro', n: 'Velocímetro completo con cubiertas y bombillos', ref: 'DM191009 / DU191022 / DU191023 / DU191028 / DL191020', fig: 36, sys: 'elec', ex: [0, 300, 120],
    build: () => mesh(merge(tr(rotX(cyl(58, 40, 36), 25 * D), 0, HB.y + 20, HB.z + 50)), 'black') });
  B({ id: 'swiche_encendido', n: 'Swiche de encendido completo', ref: 'DU201067', fig: 36, sys: 'elec', ex: [80, 320, 120],
    build: () => mesh(cY(14, HB.y - 10, HB.y + 10, 70, HB.z + 30, 16), 'mach') });
  B({ id: 'direccionales', n: 'Direccionales con bombillos 12V 10W y soporte trasero', ref: 'DZ201025 / DZ201026 / 06201083 / DU201016 / DD181192', fig: 40, sys: 'elec', q: 4, ex: [0, 160, 0],
    build: () => mesh(merge(both((s) => merge(rod([s * 70, HL.y + 20, HL.z - 60], [s * 170, HL.y + 20, HL.z - 60], 6), tr(aDir(cyl(24, 50, 16, 14), [0, 0, 1]), s * 180, HL.y + 20, HL.z - 60))),
      both((s) => merge(rod([s * 60, 340, -860], [s * 150, 340, -860], 6), tr(aDir(cyl(24, 50, 16, 14), [0, 0, -1]), s * 160, 340, -860)))), 'mark') });
  B({ id: 'stop', n: 'Stop con vidrio, bombillo 12V 10/5W, bujes y antivibrantes', ref: 'DU201023 / DU201066 / 31201060 / 31201001 / DD201011', fig: 42, sys: 'elec', ex: [0, 100, -260],
    build: () => mesh(tr(eX(shp(rrectPts(-920, 340, -880, 400, 14, 4)), -70, 70, 6), 0, 0, 0), 'mark') });
  B({ id: 'porta_placa', n: 'Porta placa con soportes y reflectivo', ref: 'DP161145 / DP161101 / DP161100 / DD201002', fig: 41, sys: 'carro', q: 1, ex: [0, -60, -260],
    build: () => mesh(merge(tr(box(200, 130, 4), 0, 250, -930), rod([0, 330, -900], [0, 310, -928], 8)), 'black') });
  B({ id: 'pito', n: 'Pito', ref: 'DF201252', fig: 43, sys: 'elec', ex: [0, -60, 260],
    build: () => mesh(tr(aDir(cyl(36, 22, 24), [0, 0, 1]), 0, 260, 250), 'black') });
  B({ id: 'electricos', n: 'Flasher, condensador, fusible 15A y swiche stop trasero', ref: '31201003 / DU201063 / 30201085 / 31201079 / 30201074', fig: 43, sys: 'elec', q: 5, ex: [-160, 60, -260],
    build: () => mesh(merge(tr(box(24, 30, 18), -60, 380, -200), tr(box(20, 20, 14), -60, 380, -240), tr(box(10, 16, 24), 70, -60, -80)), 'black') });
  B({ id: 'cdi', n: 'C.D.I. (con punto azul)', ref: 'DZ111002', fig: 21, sys: 'elec', ex: [160, 160, -260],
    note: 'Decide el momento de la chispa. En la Boxer TEC cambia el avance según el TPS del carburador.',
    build: () => mesh(tr(box(30, 46, 20), 60, 370, -220), 'black') });
  B({ id: 'bobina_alta', n: 'Bobina de alta con capuchón de bujía', ref: 'DF111033 / DD111012 / DD111011 / DD111048', fig: 21, sys: 'elec', q: 1, ex: [120, 220, 160],
    build: () => { const pl = E(K.CYLTOP + 18, 18); return mesh(merge(tr(box(30, 40, 26), 0, 360, 60), tube([[0, 345, 70], [20, 300, 80], [26, pl.y + 10, pl.z]], 3.5)), 'black'); } });
  B({ id: 'regulador', n: 'Regulador / rectificador', ref: 'DU201062', fig: 21, sys: 'elec', ex: [-160, 160, -260],
    build: () => mesh(tr(box(36, 44, 14), -60, 300, -400), 'castDark') });
  B({ id: 'estuche', n: 'Estuche de herramientas', ref: 'PA231002', fig: 44, sys: 'carro', ex: [-200, 120, -300],
    build: () => mesh(tr(box(30, 60, 140), -90, 330, -460), 'black') });
})();
