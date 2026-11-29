/* ct2.js: caja de 4 cambios, selector, clutch, pedal crank, lubricación, cubiertas y magneto de la Boxer CT100 */
(function () {
  'use strict';
  const M = window.M3D, g = M.G, T = g.T, K = M.K, add = M.add, piv = M.piv, kfn = M.kfn;
  const { merge, mesh, cX, cY, rX, shp, pth, hole, circle, arcPts, rrectPts, hullCircles, offsetClosed,
    eX, eY, gearX, sprocketShape, bolts, bearingX, lathe, torus, spring, tubePath, tr, aX, aDir, cyl, ring, box, rotX } = g;
  const D = Math.PI / 180;
  const { MS, CS, PU, DR, SH, KS } = K;
  const { washerX } = M.L;

  /* ---------- caja de cambios ---------- */
  /* posición axial de cada pareja [x0, x1] */
  const GX = { 1: [18, 26], 3: [6, 13], 4: [-6, 1], 2: [-20, -12] };
  const gm = (k, side, bore, extra) => gearX(K.PAIRS[k][side], K['mod' + k], GX[k][0], GX[k][1], bore, extra);
  const mPiv = (key, geo, mat) => piv(MS.y, MS.z, key, mesh(geo, mat || 'gear'));
  const cPiv = (key, geo, mat) => piv(CS.y, CS.z, key, mesh(geo, mat || 'gear'));

  add({ id: 'eje_caja', n: 'Eje caja (primario) con piñón de 1.ª', ref: 'DU101011', fig: 6, sys: 'caja', ex: [0, 120, -200],
    note: 'El piñón de 1.ª viene tallado en el eje. A la derecha recibe el clutch.',
    build: () => mPiv('main', merge(cX(8, -42, 86, 0, 0, 16), gearX(12, K.mod1, GX[1][0], GX[1][1], 0), cX(7, 86, 96, 0, 0, 14)), 'steel') });
  add({ id: 'pin2_ec', n: 'Piñón de 2.ª (19T)', ref: 'DX101045', fig: 6, sys: 'caja', ex: [0, 160, -200],
    note: 'El catálogo trae dos versiones intercambiables: con ranura (DX101045) y sin ranura (DU101279).',
    build: () => mPiv('main', gm(2, 0, 8.2)) });
  add({ id: 'pin3_ec', n: 'Piñón de 3.ª (25T)', ref: 'DX101048', fig: 6, sys: 'caja', ex: [0, 200, -200],
    build: () => mPiv('main', merge(gm(3, 0, 8.2), rX(13, 8.2, 13, 16, 0, 0, 20))) });
  add({ id: 'pin4_ec', n: 'Piñón de 4.ª (28T)', ref: 'DX101049', fig: 6, sys: 'caja', ex: [0, 240, -200],
    note: 'Deslizante: lo mueve una horquilla.',
    build: () => mPiv('main', merge(gm(4, 0, 8.2), rX(14, 8.2, 1, 4, 0, 0, 20))) });
  add({ id: 'buje_pin_caja', n: 'Buje piñón caja', ref: 'DD101309', fig: 6, sys: 'caja', ex: [0, 280, -200],
    build: () => mPiv('main', rX(8.2, 8, -20, -12, 0, 0, 16), 'bronze') });
  add({ id: 'pines_eje_caja', n: 'Pines eje caja', ref: '39098717', fig: 6, sys: 'caja', q: 2, ex: [0, 300, -230],
    build: () => mPiv('main', merge(rX(10, 8, -22, -21, 0, 0, 16), rX(10, 8, 27, 28, 0, 0, 16)), 'steel') });

  add({ id: 'eje_salida', n: 'Eje piñón salida con piñón de 2.ª', ref: 'DX101046', fig: 6, sys: 'caja', ex: [0, -140, -220],
    note: 'El piñón de 2.ª del eje de salida viene con el eje. En la punta izquierda va el piñón de la cadena.',
    build: () => cPiv('c2', merge(cX(8.5, -58, 40, 0, 0, 16), gearX(34, K.mod2, GX[2][0], GX[2][1], 0)), 'steel') });
  add({ id: 'pin1_es', n: 'Piñón de 1.ª (36T)', ref: 'DU101080', fig: 6, sys: 'caja', ex: [0, -180, -220],
    build: () => cPiv('c1', gm(1, 1, 8.7)) });
  add({ id: 'pin3_es', n: 'Piñón de 3.ª (32T)', ref: 'DX101050', fig: 6, sys: 'caja', ex: [0, -220, -220],
    note: 'Deslizante: lo mueve una horquilla.',
    build: () => cPiv('c3', merge(gm(3, 1, 8.7), rX(15, 8.7, 13, 16, 0, 0, 20))) });
  add({ id: 'pin4_es', n: 'Piñón de 4.ª (27T)', ref: 'DX101051', fig: 6, sys: 'caja', ex: [0, -260, -220],
    build: () => cPiv('c4', gm(4, 1, 8.7)) });
  add({ id: 'buje_eje_salida', n: 'Buje eje piñón salida', ref: 'DP101155', fig: 6, sys: 'caja', ex: [0, -300, -220],
    build: () => cPiv('c1', rX(11, 8.7, 26, 30, 0, 0, 18), 'bronze') });
  add({ id: 'anillo_eje_salida', n: 'Anillo retén eje salida', ref: 'DP101168', fig: 6, sys: 'caja', ex: [0, -320, -240],
    build: () => mesh(rX(11, 8.6, 30, 31, CS.y, CS.z, 18), 'steel') });
  add({ id: 'pin_salida', n: 'Piñón salida 14T (con tornillo)', ref: 'DX101052', fig: 6, sys: 'caja', ex: [-260, -40, -60],
    note: 'Cadena 428. Relación final 43/14 según la ficha de Bajaj.',
    build: () => cPiv('c2', eX(sprocketShape(14, 28.5, 4.2, 8.6, 3.8), -56, -49, 0.4)) });
  add({ id: 'platina_pin_salida', n: 'Platina piñón salida con tornillos', ref: 'DU101213 / 39198104', fig: 6, sys: 'caja', q: 1, ex: [-300, -40, -60],
    build: () => cPiv('c2', merge(eX(shp(rrectPts(-14, -5, 14, 5, 3, 3)), -58, -56, 0.3), bolts([[-58, 0, 10], [-58, 0, -10]], [-1, 0, 0], 6, 10, 'hex')), 'steel') });
  /* ---------- selector ---------- */
  add({ id: 'eje_selector', n: 'Eje selector de cambios (tambor)', ref: 'DU101081', fig: 7, sys: 'sel', ex: [0, -220, 60],
    note: 'Sus ranuras mueven las horquillas: cada posición es un cambio. En el extremo izquierdo toca el switch de neutro.',
    build: () => {
      const parts = [cX(12, -34, 30, DR.y, DR.z, 28), cX(5, -42, -34, DR.y, DR.z, 12), cX(5, 30, 40, DR.y, DR.z, 12)];
      [-14, 10].forEach((x) => parts.push(tr(box(3.5, 4, 26), x, DR.y + 11, DR.z)));
      return mesh(merge(parts), 'mach');
    } });
  add({ id: 'estrella_sel', n: 'Estrella selector de cambios con pines', ref: 'DU101083 / 39099206', fig: 7, sys: 'sel', ex: [140, -220, 60],
    build: () => mesh(merge(eX(shp(arcPts(0, 0, 18, 0, Math.PI * 2, 10).map((p, i) => (i % 2 ? [p[0] * 0.7, p[1] * 0.7] : p)).map((p) => [p[0] + DR.z, p[1] + DR.y])), 40, 45, 0.4),
      merge([0, 72, 144, 216, 288].map((a) => cX(2, 45, 50, DR.y + 12 * Math.sin(a * D), DR.z + 12 * Math.cos(a * D), 8)))), 'steel') });
  add({ id: 'torn_estrella', n: 'Tornillo y arandelas del selector', ref: 'DP101340 / DM101098 / DM101099', fig: 7, sys: 'sel', q: 3, ex: [180, -220, 60],
    build: () => mesh(merge(tr(aDir(g.boltG(6, 12, 'hex'), [1, 0, 0]), 50, DR.y, DR.z), washerX(10, 5, 1, -36, DR.y, DR.z)), 'bolt') });
  function fork(shaft, x) {
    const b = Math.atan2(DR.y - shaft.y, DR.z - shaft.z), d = [Math.cos(b), Math.sin(b)];
    const arc = shp(arcPts(shaft.z, shaft.y, 21, b - 1.2, b + 1.2, 14).concat(arcPts(shaft.z, shaft.y, 16, b + 1.2, b - 1.2, 14)));
    const a0 = [shaft.z + d[0] * 18, shaft.y + d[1] * 18], a1 = [DR.z - d[0] * 8, DR.y - d[1] * 8];
    const arm = shp(g.thickOpen([a0, a1], 4).map((p, i) => [p[0] - (i < 2 ? 0 : 0), p[1]]));
    return mesh(merge(eX(arc, x - 2, x + 2, 0.3), eX(arm, x - 3, x + 3, 0.3), cX(6, x - 5, x + 5, DR.y, DR.z, 14)), 'steel');
  }
  add({ id: 'horquilla_a', n: 'Horquilla cambios (eje primario)', ref: '31101191', fig: 7, sys: 'sel', ex: [0, -180, 140],
    build: () => fork(MS, 2.5) });
  add({ id: 'horquilla_b', n: 'Horquilla cambios (eje de salida)', ref: '31101192', fig: 7, sys: 'sel', ex: [0, -260, 140],
    build: () => fork(CS, 14.5) });
  add({ id: 'pasador_horq', n: 'Pasadores horquilla cambios', ref: '31101051', fig: 7, sys: 'sel', q: 2, ex: [0, -300, 160],
    build: () => mesh(merge(cY(2.5, DR.y + 8, DR.y + 16, 2.5, DR.z, 8), cY(2.5, DR.y + 8, DR.y + 16, 14.5, DR.z, 8)), 'steel') });

  add({ id: 'eje_cambios', n: 'Eje cambios', ref: 'DD101336', fig: 8, sys: 'sel', ex: [-200, -160, 160],
    note: 'Atraviesa el motor: el pedal va a la izquierda y la leva que mueve la estrella, a la derecha.',
    build: () => mesh(merge(cX(6.5, -96, 46, SH.y, SH.z, 16), tr(eX(shp(rrectPts(-6, -4, 46, 4, 3, 3)), 40, 44, 0.3), 0, SH.y, SH.z)), 'mach') });
  add({ id: 'leva_eje_cambios', n: 'Leva platina eje cambios con platina y tornillos', ref: 'DU101073 / DU101074 / 39199404 / 39074601', fig: 8, sys: 'sel', q: 1, ex: [200, -200, 120],
    build: () => mesh(merge(tr(eX(shp(rrectPts(-10, -10, 10, 10, 4, 3)), 44, 48, 0.3), 0, DR.y - 4, (DR.z + SH.z) / 2), bolts([[48, DR.y - 4, (DR.z + SH.z) / 2]], [1, 0, 0], 6, 10, 'pan')), 'steel') });
  add({ id: 'resortes_eje_cambios', n: 'Kit resortes eje cambios', ref: '36DU1004', fig: 8, sys: 'sel', ex: [200, -260, 160],
    build: () => mesh(merge(tr(aX(torus(9, 1.2, 6, 24)), 38, SH.y, SH.z), tr(aDir(spring(3, 0.6, 6, 14), [0, 0, 1]), 42, DR.y - 14, DR.z + 20)), 'steel') });
  add({ id: 'buje_eje_cambios', n: 'Buje, arandela y espaciador eje cambios', ref: '31101109 / 39270411 / DU101092', fig: 8, sys: 'sel', q: 3, ex: [-240, -160, 160],
    build: () => mesh(merge(rX(9, 6.6, -60, -52, SH.y, SH.z, 18), washerX(11, 6.6, 1, -51, SH.y, SH.z), rX(9, 6.6, 34, 37, SH.y, SH.z, 18)), 'bronze') });
  add({ id: 'pedal_cambios', n: 'Pedal cambios con caucho y tornillo', ref: 'DD101495 / 31101108 / DD101106', fig: 8, sys: 'sel', q: 1, ex: [-300, -160, 160],
    note: 'Pedal de cambios de un solo brazo, adelante del eje.',
    build: () => mesh(merge(tr(box(8, 14, 120), -98, SH.y - 8, SH.z + 52), tr(aX(cyl(7, 30, 14)), -128, SH.y - 14, SH.z + 112), cX(10, -104, -92, SH.y, SH.z, 16)), 'dark') });
  add({ id: 'torn_eje_cambios', n: 'Tornillo eje cambios', ref: '39247404', fig: 8, sys: 'sel', ex: [-330, -120, 160],
    build: () => mesh(tr(aDir(g.boltG(6, 16, 'hex'), [0, 1, 0]), -98, SH.y + 12, SH.z), 'bolt') });

  /* ---------- clutch (en el eje primario, lado derecho) ---------- */
  const mp = (geo, mat) => piv(MS.y, MS.z, 'basket', mesh(geo, mat));
  add({ id: 'corona_clutch', n: 'Corona clutch (75T)', ref: 'DX101054', fig: 14, sys: 'clu', ex: [260, 40, -150],
    note: 'Engrana con el piñón de 21 dientes del cigüeñal: relación primaria 75/21 = 3,571 (ficha técnica Bajaj CT100).',
    build: () => mp(merge(gearX(75, 1.5, 44, 52, 12), rX(48, 45, 52, 80, 0, 0, 40), rX(48, 12, 52, 55, 0, 0, 40)), 'gear') });
  add({ id: 'soporte_bal_clutch', n: 'Soporte balinera clutch con buje y arandelas', ref: '28101195 / DU101109 / 39260011', fig: 14, sys: 'clu', q: 1, ex: [300, 40, -150],
    build: () => mesh(merge(rX(12, 8.2, 42, 56, MS.y, MS.z, 20), washerX(16, 8.2, 1, 42, MS.y, MS.z)), 'bronze') });
  add({ id: 'manzana_clutch', n: 'Manzana clutch', ref: 'DD101493', fig: 14, sys: 'clu', ex: [340, 60, -150],
    note: 'Va estriada al eje primario: es la que mueve la caja cuando el clutch pega.',
    build: () => piv(MS.y, MS.z, 'main', mesh(merge(rX(34, 10, 56, 80, 0, 0, 30)), 'castDark')) });
  add({ id: 'discos_clutch', n: 'Kit discos clutch', ref: '36DD4008', fig: 14, sys: 'clu', ex: [380, 60, -150],
    note: 'Discos de fricción alternados con los 4 metálicos.',
    build: () => mesh(merge([0, 1, 2, 3, 4].map((i) => rX(44.5, 34, 58 + i * 4.6, 61 + i * 4.6, MS.y, MS.z, 36))), 'fric') });
  add({ id: 'discos_metal', n: 'Discos metálicos clutch', ref: '30101096', fig: 14, sys: 'clu', q: 4, ex: [400, 60, -150],
    build: () => mesh(merge([0, 1, 2, 3].map((i) => rX(41, 31, 61.2 + i * 4.6, 62.6 + i * 4.6, MS.y, MS.z, 36))), 'steel') });
  add({ id: 'porta_resorte', n: 'Porta resorte clutch con arandela', ref: 'DD101492 / 31101137', fig: 14, sys: 'clu', ex: [440, 60, -150],
    build: () => mesh(merge(rX(38, 9, 81, 85, MS.y, MS.z, 34)), 'cast') });
  add({ id: 'resortes_clutch', n: 'Resortes clutch', ref: '28101214', fig: 14, sys: 'clu', q: 6, ex: [480, 60, -150],
    build: () => mesh(merge([0, 60, 120, 180, 240, 300].map((a) => tr(aX(spring(4.5, 0.9, 6, 16)), 70, MS.y + 22 * Math.cos(a * D), MS.z + 22 * Math.sin(a * D)))), 'steel') });
  add({ id: 'torn_resorte_clutch', n: 'Tornillos resorte clutch', ref: '39098004', fig: 14, sys: 'clu', q: 6, ex: [520, 60, -150],
    build: () => mesh(bolts([0, 60, 120, 180, 240, 300].map((a) => [85, MS.y + 22 * Math.cos(a * D), MS.z + 22 * Math.sin(a * D)]), [1, 0, 0], 5, 18, 'hex'), 'bolt') });
  add({ id: 'tuerca_clutch', n: 'Tuerca (eje primario)', ref: '39105315', fig: 14, sys: 'clu', ex: [540, 60, -120],
    build: () => mesh(cX(9, 85, 91, MS.y, MS.z, 6), 'bolt') });
  add({ id: 'balinera_eje_clutch', n: 'Balinera eje clutch con impulsor', ref: '39240320 / 31101148', fig: 14, sys: 'clu', q: 1, ex: [560, 80, -120],
    build: () => mesh(merge(bearingX(24, 10, 85, 91, MS.y, MS.z), cX(4, 91, 100, MS.y, MS.z, 10)), 'steel') });
  add({ id: 'leva_clutch', n: 'Leva interna clutch', ref: 'DX101035', fig: 14, sys: 'clu', ex: [580, 120, -120],
    note: 'La mueve el cable: empuja el porta resorte y separa los discos.',
    build: () => mesh(merge(cY(4, MS.y + 0, MS.y + 46, 100, MS.z + 8, 10), tr(box(6, 4, 22), 100, MS.y + 46, MS.z)), 'steel') });

  /* ---------- pedal crank (arranque) ---------- */
  add({ id: 'eje_crank', n: 'Eje crank con piñón y resortes', ref: 'DU101045 / DU101038 / 31101038 / 31101041 / 31101039', fig: 15, sys: 'crank', q: 1, ex: [200, -160, -200],
    note: 'Al bajar el pedal, el piñón del eje engrana y gira el motor; el resorte lo devuelve.',
    build: () => mesh(merge(cX(8, -36, 104, KS.y, KS.z, 16), tr(gearX(26, 1.6, 6, 14, 8), 0, KS.y, KS.z), tr(aX(spring(13, 1.6, 4, 14)), 16, KS.y, KS.z)), 'gear') });
  add({ id: 'arandelas_crank', n: 'Kit arandelas y resortes crank', ref: '36311020 / 39099311 / 39085517', fig: 15, sys: 'crank', q: 1, ex: [230, -200, -200],
    build: () => mesh(merge(washerX(13, 8, 1.2, 30, KS.y, KS.z), washerX(13, 8, 1.2, -32, KS.y, KS.z)), 'steel') });
  add({ id: 'guia_resorte_crank', n: 'Guía resorte crank y platina guía', ref: '31101040 / DD101254 / DD101264', fig: 15, sys: 'crank', q: 1, ex: [260, -200, -240],
    build: () => mesh(merge(rX(16, 8, 32, 36, KS.y, KS.z, 22), tr(box(3, 26, 30), 40, KS.y + 10, KS.z + 6)), 'steel') });
  add({ id: 'pedal_crank', n: 'Pedal crank con caucho, moñón y tornillo', ref: 'DU101050 / 30101154 / 36DU1007 / DP151018', fig: 15, sys: 'crank', q: 1, ex: [330, -100, -200],
    note: 'Del lado derecho. Se dobla hacia atrás cuando no se usa.',
    build: () => mesh(merge(cX(12, 96, 108, KS.y, KS.z, 16), tr(box(10, 16, 130), 110, KS.y - 6, KS.z - 60), tr(aX(cyl(8, 40, 14)), 112, KS.y - 10, KS.z - 124)), 'dark') });
  add({ id: 'wasa_crank', n: 'Wasa crank y balines', ref: '22150241 / 30101236 / DD101330', fig: 15, sys: 'crank', q: 1, ex: [360, -130, -200],
    build: () => mesh(merge(rX(9, 8, 94, 96, KS.y, KS.z, 18)), 'steel') });
  add({ id: 'pin_eje_primario', n: 'Pin eje primario (crank)', ref: '39073817', fig: 15, sys: 'crank', q: 4, ex: [240, -60, -240],
    build: () => mesh(merge([0, 90, 180, 270].map((a) => cX(1.6, 0, 4, KS.y + 9 * Math.cos(a * D), KS.z + 9 * Math.sin(a * D), 6))), 'steel') });

  /* ---------- lubricación ---------- */
  add({ id: 'bomba_aceite', n: 'Bomba aceite con pin y anillos', ref: 'DF121003 / 39099906 / 39101321', fig: 20, sys: 'lub', q: 1, ex: [180, -200, 120],
    note: 'Bomba de rotor, del lado derecho. El número de dientes de su piñón es aproximado.',
    build: () => [mesh(merge(cX(20, 28, 36, PU.y, PU.z, 26), cX(7, 10, 28, PU.y, PU.z, 14)), 'castDark'), piv(PU.y, PU.z, 'pump', mesh(gearX(45, 1.5, 37, 42, 4), 'plastic'))] });
  add({ id: 'torn_bomba', n: 'Tornillos estrella de la bomba (6x18 y 6x30)', ref: '39107801 / 39075301', fig: 20, sys: 'lub', q: 3, ex: [220, -220, 140],
    build: () => mesh(bolts([0, 120, 240].map((a) => [36, PU.y + 15 * Math.cos(a * D), PU.z + 15 * Math.sin(a * D)]), [1, 0, 0], 6, 18, 'pan'), 'bolt') });
  add({ id: 'conducto_aceite', n: 'Conducto aceite con pernos y arandelas', ref: 'DU121005 / 39102304 / 31121006 / 39106204', fig: 11, sys: 'lub', q: 1, ex: [120, 160, 160],
    note: 'Tubo exterior que sube aceite de la carcasa a la culata.',
    build: () => mesh(merge(tubePath([[44, -20, 50], [48, 40, 52], [46, 110, 46], [40, K.CAMY, 32]], 3.5, 12), cX(6, 42, 50, -20, 50, 6), cX(6, 34, 42, K.CAMY, 32, 6)), 'steel') });

  /* ---------- cubierta del clutch ---------- */
  const RC = (K.rcOut = hullCircles([[0, 0, 40], [MS.z, MS.y, 54], [KS.z, KS.y, 22], [PU.z, PU.y, 24], [DR.z, DR.y, 18]], 18));
  add({ id: 'cub_clutch', n: 'Cubierta clutch con calcomanía', ref: 'DU101210 / DU101232', fig: 13, sys: 'cubd', ex: [440, 0, 0],
    note: 'Lleva el visor del nivel de aceite y el paso del eje crank.',
    build: () => {
      const s = shp(RC); s.holes.push(pth(offsetClosed(RC, -4).slice().reverse()));
      const plate = shp(RC); hole(plate, KS.z, KS.y, 9);
      return mesh(merge(eX(s, 42, 92, 0.6), eX(plate, 92, 96, 1.2), tr(aX(lathe([[0, 0], [26, 0], [26, 4], [0, 8]], 32)), 96, MS.y, MS.z)), 'cast');
    } });
  add({ id: 'junta_cub_clutch', n: 'Junta carcasa clutch', ref: 'DM101140', fig: 13, sys: 'cubd', ex: [400, 0, 0],
    build: () => { const s = shp(RC); s.holes.push(pth(offsetClosed(RC, -4).slice().reverse())); return mesh(eX(s, 42, 42.6, 0), 'gasket'); } });
  add({ id: 'torn_cub_clutch', n: 'Tornillos carcasa (cubierta clutch)', ref: '39107504', fig: 13, sys: 'cubd', q: 10, ex: [520, 0, 0],
    build: () => { const P = offsetClosed(RC, -3); const n = 10; return mesh(bolts(Array.from({ length: n }, (_, i) => P[Math.floor((i * P.length) / n)]).map((p) => [96, p[1], p[0]]), [1, 0, 0], 6, 30, 'hex'), 'bolt'); } });
  add({ id: 'visor_aceite', n: 'Visor nivel aceite', ref: '31101067', fig: 13, sys: 'cubd', ex: [480, -60, 60],
    build: () => mesh(cX(10, 95, 97.5, -60, -6, 24), 'glass') });
  add({ id: 'tapa_filtro_aceite', n: 'Tapa filtro aceite con anillo', ref: 'DD101325 / 39213421', fig: 13, sys: 'cubd', ex: [500, 0, 40],
    note: 'Da acceso al filtro centrífugo del cigüeñal.',
    build: () => mesh(merge(cX(26, 92, 98, 0, 0, 36), bolts([0, 120, 240].map((a) => [98, 22 * Math.cos(a * D), 22 * Math.sin(a * D)]), [1, 0, 0], 5, 10, 'pan')), 'cast') });
  add({ id: 'retenes_cub_clutch', n: 'Retenes eje leva clutch y eje crank', ref: '39104119 / 30101142', fig: 13, sys: 'cubd', q: 2, ex: [470, -100, -120],
    build: () => mesh(merge(rX(13, 8, 92, 96, KS.y, KS.z, 20), rX(7, 4, 92, 96, MS.y, MS.z + 8, 16)), 'rubber') });
  add({ id: 'pin_guia_cub_clutch', n: 'Pin guía carcasa (cubierta clutch)', ref: '39099906', fig: 13, sys: 'cubd', q: 2, ex: [420, 40, 0],
    build: () => mesh(merge(cX(4, 38, 48, 40, 30, 10), cX(4, 38, 48, KS.y - 10, KS.z + 16, 10)), 'steel') });
  add({ id: 'guia_cable_cub', n: 'Guía cable clutch (cubierta)', ref: 'DX101030', fig: 13, sys: 'cubd', ex: [480, 140, -120],
    build: () => mesh(tr(box(10, 30, 8), 100, MS.y + 46, MS.z - 12), 'dark') });

  /* ---------- volante y cubierta izquierda ---------- */
  add({ id: 'plato_bobinas', n: 'Plato bobinas completo con retén y balinera', ref: 'DF111020 / 39104219 / 39100320', fig: 21, sys: 'enc', ex: [-330, 0, 0],
    note: 'Las bobinas generan la corriente para la chispa y para cargar la batería.',
    build: () => {
      const parts = [cX(44, -76, -72, 0, 0, 40)];
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; parts.push(tr(box(12, 12, 9), -84, 30 * Math.cos(a), 30 * Math.sin(a))); }
      return [mesh(merge(parts.slice(0, 1)), 'cast'), mesh(merge(parts.slice(1)), 'copper')];
    } });
  add({ id: 'volante', n: 'Plato bobinas con volante (rotor)', ref: 'DF111015', fig: 21, sys: 'enc', ex: [-420, 0, 0],
    note: 'Va en el cono del cigüeñal con su cuña. Su marca «T» indica el punto muerto superior.',
    build: () => piv(0, 0, 'crank', mesh(merge(tr(aX(lathe([[12, 0], [52, 0], [52, 26], [48, 26], [48, 3], [12, 3]], 48)), -116, 0, 0)), 'castDark')) });
  add({ id: 'bobina_pickup', n: 'Bobina pick-up y tornillos del stator', ref: '31111058 / DD101318', fig: 21, sys: 'enc', q: 1, ex: [-360, 80, 40],
    build: () => mesh(merge(tr(box(10, 14, 14), -86, 0, 56), bolts([[-76, 22, 34], [-76, -22, 34], [-76, 0, -40]], [-1, 0, 0], 5, 8, 'pan')), 'dark') });
  add({ id: 'junta_plato', n: 'Junta base plato bobinas', ref: '39165911', fig: 21, sys: 'enc', q: 3, ex: [-300, 40, 0],
    build: () => mesh(rX(46, 40, -72, -71.5, 0, 0, 40), 'gasket') });
  add({ id: 'cub_volante', n: 'Cubierta volante con junta', ref: '31101295 / DM101139', fig: 12, sys: 'cubd', ex: [-520, 0, 0],
    build: () => {
      const O = hullCircles([[0, 0, 60], [SH.z, SH.y, 16], [-40, 40, 14]], 18);
      const s = shp(O); s.holes.push(pth(offsetClosed(O, -4).slice().reverse()));
      return mesh(merge(eX(s, -122, -42, 0.6), eX(shp(O), -126, -122, 1.2)), 'cast');
    } });
  add({ id: 'tapon_aceite', n: 'Tapón aceite con arandela y anillo', ref: '31101061 / 31101113 / 39101921', fig: 12, sys: 'cubd', q: 1, ex: [-460, 120, 0],
    note: 'Por aquí se echa el aceite. Su varilla marca el nivel.',
    build: () => mesh(merge(cY(9, 52, 62, -60, 12, 16), cY(4, 30, 52, -60, 12, 10)), 'black') });
  add({ id: 'torn_cub_volante', n: 'Tornillos conducto gasolina y tornillo tapa volante', ref: '39107404 / 31101062', fig: 12, sys: 'cubd', q: 6, ex: [-580, 0, 0],
    build: () => { const P = offsetClosed(hullCircles([[0, 0, 60], [SH.z, SH.y, 16], [-40, 40, 14]], 18), -3); return mesh(bolts(Array.from({ length: 6 }, (_, i) => P[Math.floor((i * P.length) / 6)]).map((p) => [-126, p[1], p[0]]), [-1, 0, 0], 6, 30, 'hex'), 'bolt'); } });
  add({ id: 'pin_guia_cub_vol', n: 'Pin guía carcasa (cubierta volante)', ref: '39099906', fig: 12, sys: 'cubd', q: 2, ex: [-460, -40, 0],
    build: () => mesh(merge(cX(4, -48, -38, 40, -30, 10), cX(4, -48, -38, -50, 20, 10)), 'steel') });
  add({ id: 'cub_cadena', n: 'Cubierta cadena con tornillos', ref: '52DM0086 / 39214704', fig: 12, sys: 'cubd', q: 1, ex: [-460, -80, -160],
    note: 'Tapa el piñón de salida. Se monta con el motor ya en el chasis.',
    build: () => mesh(merge(eX(shp(hullCircles([[CS.z, CS.y, 36], [CS.z + 40, CS.y + 10, 20]], 16)), -64, -60, 0.6), tr(eX(shp(hullCircles([[CS.z, CS.y, 36]], 16)), -60, -48, 0.4), 0, 0, 0)), 'black') });

  /* ---------- encendido ---------- */
})();
